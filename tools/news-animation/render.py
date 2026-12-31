"""블로그 인물 장면과 GIF를 같은 시각의 원화에서 만든다."""
import argparse
import base64
import io
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

SOURCE = Path(__file__).resolve().parent
FONT = SOURCE.parents[1] / "assets/fonts/Pretendard-Bold.ttf"

# 장면 길이와 동작이 바뀌는 시각이다. 검지와 물건이 만나는 장면은 가운데 원화로 보존한다.
CUES = {
    "plan-press": (10900, [1800, 3250, 4100, 4650, 4800, 5100, 5600, 7950, 10800]),
    "shadow-reef": (11350, [1820, 2520, 3250, 3990, 4570, 5270, 6000, 6690, 6940, 11250]),
    "hive-harbor": (11400, [3600, 3750, 3900, 11300]),
}


def timeline(name):
    end, cues = CUES[name]
    # 대화는 120ms, 손잡이와 포인터는 100ms 안팎으로 그린다. GIF의 최소 단위는 10ms다.
    interval = 120 if name == "plan-press" else 100
    boundaries = [0, *cues, end]
    for start, stop in zip(boundaries, boundaries[1:]):
        span = stop - start
        count = max(1, round(span / interval))
        while count > 1 and span / count < 80:
            count -= 1
        ticks = [start + 10 * round(i * span / count / 10) for i in range(count + 1)]
        for t, u in zip(ticks, ticks[1:]):
            yield t, u - t


def load(page, name):
    page.evaluate("""async data => {
        const face = new FontFace('P','url(data:font/ttf;base64,'+data+')')
        document.fonts.add(await face.load())
    }""", base64.b64encode(FONT.read_bytes()).decode())
    for module in ("canvas", "actors", name):
        page.add_script_tag(path=str(SOURCE / f"{module}.js"))


def render(page, name, folder, gif):
    load(page, name)
    frames, durations = [], []
    for ms, delay in timeline(name):
        data = page.evaluate("t => draw(t)", ms / 1000)
        with Image.open(io.BytesIO(base64.b64decode(data))) as image:
            frames.append(image.convert("RGB"))
        durations.append(delay)
    options = dict(save_all=True, append_images=frames[1:], duration=durations, loop=0)
    dest = folder / f"{name}.webp"
    frames[0].save(dest, lossless=True, method=4, quality=85, **options)
    if gif:
        frames[0].save(dest.with_suffix(".gif"), **options)
    print(f"{dest.name}  {sum(durations)}ms  {dest.stat().st_size:,}바이트", flush=True)


def cutouts(page, folder):
    """네 명의 예시 동작을 투명 배경의 WebP와 GIF로 내보낸다."""
    page.add_script_tag(path=str(SOURCE / "actors.js"))
    for actor in page.evaluate("Object.keys(NewsActors.cast)"):
        frames, indexed = [], []
        for i in range(32):
            data = page.evaluate("""([id,t]) => {
                const canvas = document.createElement('canvas')
                canvas.width = canvas.height = 512
                NewsActors.sample(canvas.getContext('2d'), id, t)
                return canvas.toDataURL().split(',')[1]
            }""", [actor, i / 10])
            frame = Image.open(io.BytesIO(base64.b64decode(data))).convert("RGBA")
            frames.append(frame)
            # GIF의 투명도는 한 비트다. 마지막 색상 번호를 배경에 비워 둔다.
            cell = frame.convert("RGB").quantize(colors=255, dither=Image.Dither.NONE)
            cell.paste(255, mask=frame.getchannel("A").point(lambda a: 255 if a < 128 else 0))
            indexed.append(cell)
        options = dict(save_all=True, duration=100, loop=0)
        frames[0].save(folder / f"{actor}.webp", append_images=frames[1:], lossless=True, **options)
        indexed[0].save(folder / f"{actor}.gif", append_images=indexed[1:], transparency=255,
                        disposal=2, optimize=False, **options)
        print(actor, flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path, help="완성된 장면을 저장할 폴더")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--cast", action="store_true", help="인물 네 명의 동작만 투명 GIF와 WebP로 만든다")
    mode.add_argument("--scene", choices=CUES, help="선택한 한 장면만 만든다")
    parser.add_argument("--gif", action="store_true", help="배포용 WebP와 같은 장면을 GIF로도 저장한다")
    args = parser.parse_args()
    args.folder.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--disable-gpu"])
        if args.cast:
            cutouts(browser.new_page(), args.folder)
        else:
            for name in ([args.scene] if args.scene else CUES):
                page = browser.new_page()
                render(page, name, args.folder, args.gif)
                page.close()
        browser.close()


if __name__ == "__main__":
    main()
