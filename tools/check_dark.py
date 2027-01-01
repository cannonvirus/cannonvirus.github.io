"""발행 전에 휴대폰 강제 다크에서 삽화가 뒤집히지 않는지 확인한다. playwright, pillow가 필요하다.

    hugo -b http://127.0.0.1/ -d <폴더>
    python -X utf8 tools/check_dark.py <폴더>

갤럭시처럼 터치 화면이면서 hover:hover로 답하는 브라우저를 밝은 화면과 강제 다크로 열고, 삽화가 두 화면에서 같은 색인지 본다.
SVG를 canvas에 그릴 때 색이 바뀌는 삼성 인터넷의 동작도 함께 흉내 낸다.
삽화가 viewBox 밖으로 나가 잘리는지, 비트맵이 SVG와 같은 그림인지, 글 폴더에 투명하거나 SVG인 그림이 있는지, 본문 애니메이션마다 같은 그림의 AVIF가 있는지도 본다. 문제가 있으면 목록을 찍고 1로 끝난다.
크로미움의 강제 다크로 흉내 낸 결과라 삼성 인터넷의 색과 똑같지는 않다.
"""
import functools
import http.server
import io
import pathlib
import sys
import threading
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor

from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

from animation_avif import animated, problem
from render_prints import FOLDER, render

ROOT = pathlib.Path(__file__).resolve().parent.parent
LIMIT = 24  # 채널 차이 허용치(0~255). 원래 색을 지킨 삽화는 0에 가깝고 뒤집힌 삽화는 200을 넘는다.
# 삼성 인터넷은 SVG를 canvas에 그려도 색을 바꾸지만 크로미움은 그대로 둔다. 폰 캡처에서 먹색이 회색(133,134,129)이 된 것을 필터로 흉내 낸다.
SVG_ON_CANVAS = """(() => {
  const draw = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (image, ...rest) {
    const svg = /^data:image\\/svg|\\.svg([?#]|$)/.test(image.currentSrc || "");
    this.save();
    if (svg) this.filter = "contrast(.21) brightness(1.25)";
    draw.call(this, image, ...rest);
    this.restore();
  };
})()"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def shots(play, base, pages, dark):
    """페이지마다 보이는 삽화를 찍는다."""
    browser = play.chromium.launch(args=["--blink-settings=forceDarkModeEnabled=true"] if dark else [])
    context = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, reduced_motion="reduce")
    context.add_init_script("Object.defineProperty(Navigator.prototype, 'maxTouchPoints', { get: () => 5 })")
    if dark:
        context.add_init_script(SVG_ON_CANVAS)
    page = context.new_page()
    # 조건이 재현되지 않으면 검사가 늘 통과하므로 먼저 확인한다.
    page.set_content('<body style="margin:0;background:#fff">')
    seen = Image.open(io.BytesIO(page.screenshot())).convert("RGB").getpixel((5, 5))
    if not page.evaluate("matchMedia('(hover: hover)').matches") or (max(seen) < 128) != dark:
        sys.exit("강제 다크와 갤럭시 조건을 흉내 내지 못했다")
    found = {}
    for path in pages:
        page.goto(base + path, wait_until="load")
        found[path] = []
        for item in page.locator(".print").all():
            if item.is_visible():
                # 삽화는 화면 가까이 와야 받으므로 옮겨 놓고, 비트맵이 canvas에 그려질 때까지 기다린다.
                item.scroll_into_view_if_needed()
                if item.locator("img").count():
                    item.locator("canvas").wait_for()
                found[path].append(Image.open(io.BytesIO(item.screenshot())).convert("RGB"))
    browser.close()
    return found


def clipped(play):
    """viewBox 밖으로 나간 삽화. canvas로 옮기면 그만큼 잘린다."""
    browser = play.chromium.launch()
    page = browser.new_page(viewport={"width": 900, "height": 900})
    for file in sorted((ROOT / "assets/prints").glob("*.svg")):
        # viewBox 한 단위를 2px로 그리고, 사방 60단위 여백에 찍힌 것을 찾는다.
        page.set_content('<body style="margin:120px;background:#fff">' + file.read_text(encoding="utf-8"))
        width, height = page.evaluate("""() => {
          const svg = document.querySelector("svg"), view = svg.viewBox.baseVal;
          svg.style.cssText = `display:block;overflow:visible;width:${view.width * 2}px;height:${view.height * 2}px`;
          return [view.width * 2, view.height * 2];
        }""")
        image = Image.open(io.BytesIO(page.screenshot())).convert("RGB")
        left, top, right, bottom = ImageChops.difference(image, Image.new("RGB", image.size, "white")).getbbox()
        over = max(120 - left, 120 - top, right - 120 - width, bottom - 120 - height) / 2
        if over > 1:
            yield f"assets/prints/{file.name}: 그림이 viewBox 밖으로 {over:.1f}만큼 나가 휴대폰에서 잘린다"
    browser.close()


def stale(play):
    """SVG를 고치고 비트맵을 다시 만들지 않은 삽화."""
    for name, image in render(play):
        file = FOLDER / f"{name}.webp"
        if file.exists():
            with Image.open(file) as saved:
                same = saved.size == image.size and max(
                    high for _, high in ImageChops.difference(saved.convert("RGB"), image).getextrema()) <= LIMIT
            if same:
                continue
        yield f"assets/prints/{name}.webp: SVG와 다르다. tools/render_prints.py를 실행한다"


def run(job, *args):
    """검사마다 브라우저를 따로 띄워 함께 돌린다."""
    with sync_playwright() as play:
        result = job(play, *args)
        return result if isinstance(result, dict) else list(result)


def unsafe_images():
    for file in sorted((ROOT / "content").rglob("*")):
        name = file.relative_to(ROOT).as_posix()
        if file.suffix.lower() == ".svg":
            yield f"{name}: 본문 SVG는 강제 다크에서 도형마다 색이 바뀐다. 바탕이 불투명한 webp로 바꾼다"
        elif file.suffix.lower() in (".png", ".webp", ".gif"):
            with Image.open(file) as image:
                if image.has_transparency_data and image.convert("RGBA").getchannel("A").getextrema()[0] < 255:
                    yield f"{name}: 투명한 곳이 있어 어두운 바탕에서 선이 묻힌다. 바탕색을 채운다"


def unpaired():
    """AVIF를 만들지 않았거나, WebP를 고치고 AVIF를 다시 만들지 않은 본문 애니메이션."""
    files = [file for file in sorted((ROOT / "content").rglob("*.webp")) if animated(file)]
    with ProcessPoolExecutor(4) as pool:
        for file, why in zip(files, pool.map(problem, files)):
            if why:
                yield f"{file.relative_to(ROOT).as_posix()}: {why}. tools/animation_avif.py를 실행한다"


def main():
    site = pathlib.Path(sys.argv[1]).resolve()
    pages = sorted("/" + file.parent.relative_to(site).as_posix().strip(".") + "/" for file in site.rglob("index.html")
                   if 'class="print' in (text := file.read_text(encoding="utf-8")) or "class=print" in text)
    pages = [path.replace("//", "/") for path in pages]
    if not pages:
        sys.exit(f"{site}: 삽화가 있는 페이지가 없다")
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(site)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}"
    problems, count = list(unsafe_images()), 0
    with ThreadPoolExecutor(5) as pool:
        light, dark = (pool.submit(run, shots, base, pages, mode) for mode in (False, True))
        checks = [pool.submit(run, job) for job in (clipped, stale)] + [pool.submit(lambda: list(unpaired()))]
        for check in checks:
            problems += check.result()
        light, dark = light.result(), dark.result()
    for path in pages:
        if len(light[path]) != len(dark[path]) or not light[path]:
            problems.append(f"{path}: 보이는 삽화 수가 밝은 화면 {len(light[path])}개, 강제 다크 {len(dark[path])}개다")
        for number, (one, two) in enumerate(zip(light[path], dark[path]), 1):
            count += 1
            # 가장자리에는 페이지 바탕이 섞이므로 2px를 뺀다.
            area = (2, 2, min(one.width, two.width) - 2, min(one.height, two.height) - 2)
            gap = max(high for _, high in ImageChops.difference(one.crop(area), two.crop(area)).getextrema())
            if gap > LIMIT:
                problems.append(f"{path}: {number}번째 삽화의 색이 강제 다크에서 바뀐다(차이 {gap})")
    print("\n".join(problems) or "문제 없음")
    print(f"페이지 {len(pages)}개, 삽화 {count}개, 문제 {len(problems)}개")
    sys.exit(bool(problems))


if __name__ == "__main__":
    main()
