"""본문 애니메이션 WebP 옆에 먼저 보낼 AVIF를 만들고, 예비로 쓸 WebP를 픽셀 그대로 더 작게 다시 저장한다. pillow 12 이상이 필요하다.

    python -X utf8 tools/animation_avif.py [파일.webp ...]

파일을 적지 않으면 content/에서 짝이 없거나 그림이 달라진 애니메이션만 변환한다.
WebP는 일정 간격으로 끼는 전체 화면 저장을 끄고 다시 저장한다. 더 작고 모든 프레임의 픽셀과 재생 시간이 같을 때만 바꾼다.
"""
import io
import os
import pathlib
import sys
import tempfile
from concurrent.futures import ProcessPoolExecutor

from PIL import Image, ImageChops

CONTENT = pathlib.Path(__file__).resolve().parent.parent / "content"
QUALITY = 60  # 21편에서 SSIM 0.995 이상이고 합계가 무손실의 14%였다.
GAP = 16  # 같은 그림으로 볼 밝기 차이(0~255). 21편의 손실 압축 차이는 최대 10이었다.


def durations(image):
    """프레임마다 보이는 시간(ms)."""
    times = []
    for number in range(image.n_frames):
        image.seek(number)
        image.load()
        times.append(image.info["duration"])
    image.seek(0)
    return times


def metadata(image):
    """다시 저장할 때 넘겨줄 색 프로필과 촬영·편집 정보. 넘기지 않으면 저장하면서 사라진다."""
    return {key: image.info[key] for key in ("icc_profile", "exif", "xmp") if image.info.get(key)}


def same_pixels(one, two):
    """시간 순서로 견줘 모든 순간의 픽셀이 같은지 본다. 같은 화면이 이어진 프레임은 저장할 때 합쳐질 수 있다."""
    def scenes(image):
        last, time = None, 0
        for number in range(image.n_frames):
            image.seek(number)
            pixels = image.convert("RGBA").tobytes()
            if last is not None and pixels != last:
                yield last, time
                time = 0
            last, time = pixels, time + image.info["duration"]
        yield last, time
    return one.size == two.size and all(a == b for a, b in zip(scenes(one), scenes(two), strict=True))


def animated(file):
    with Image.open(file) as image:
        return getattr(image, "n_frames", 1) > 1


def gap(one, two):
    """두 프레임을 8px 칸마다 평균 낸 밝기의 가장 큰 차이. AVIF는 색 해상도를 줄여 저장하므로 밝기만 본다."""
    return ImageChops.difference(one.convert("L").reduce(8), two.convert("L").reduce(8)).getextrema()[1]


def replace(file, data):
    """이름이 겹치지 않는 임시 파일에 다 쓴 뒤 바꿔치기해, 쓰다가 실패해도 기존 파일이 남게 한다."""
    handle, name = tempfile.mkstemp(dir=file.parent, prefix=file.name + ".", suffix=".tmp")
    os.close(handle)
    temp = pathlib.Path(name)
    try:
        temp.write_bytes(data)
        temp.replace(file)
    finally:
        temp.unlink(missing_ok=True)


def problem(file):
    """짝인 AVIF가 없거나 다른 그림이면 이유를, 맞으면 빈 문자열을 돌려준다."""
    pair = file.with_suffix(".avif")
    if not pair.exists():
        return "AVIF 짝이 없다"
    try:
        return mismatch(file, pair)
    except (OSError, ValueError) as error:  # 잘리거나 깨진 파일
        return f"AVIF 짝을 열 수 없다({error})"


def mismatch(file, pair):
    with Image.open(file) as one, Image.open(pair) as two:
        if one.size != two.size or one.n_frames != two.n_frames:
            return "AVIF 짝의 크기나 프레임 수가 다르다"
        for number in range(one.n_frames):
            one.seek(number)
            two.seek(number)
            one.load()
            two.load()
            if one.info["duration"] != two.info["duration"] or gap(one, two) > GAP:
                return f"AVIF 짝의 {number + 1}번째 프레임이 그림이나 재생 시간이 다르다"
    return ""


def resave(file):
    """전체 화면 반복 저장을 끈 무손실 WebP. 더 작고 픽셀이 같을 때만 파일을 바꾼다."""
    before = file.read_bytes()
    out = io.BytesIO()
    with Image.open(io.BytesIO(before)) as image:
        image.save(out, "WEBP", save_all=True, duration=durations(image), loop=image.info["loop"],
                   lossless=True, quality=100, method=6, kmin=0, kmax=0, **metadata(image))
    if out.tell() >= len(before):
        return
    with Image.open(io.BytesIO(before)) as one, Image.open(out) as two:
        try:
            same = same_pixels(one, two)
        except ValueError:  # 장면 수가 다르다
            same = False
    if not same:
        sys.exit(f"{file}: 다시 저장한 WebP의 픽셀이나 재생 시간이 다르다")
    replace(file, out.getvalue())


def convert(file):
    before = file.stat().st_size
    resave(file)
    out = io.BytesIO()
    with Image.open(file) as image:
        times = durations(image)
        # 불투명한 그림도 RGBA로 열리므로 투명도 층 없이 저장한다.
        frames = (image.seek(number) or image.convert("RGB") for number in range(image.n_frames))
        first = next(frames)
        first.save(out, "AVIF", save_all=True, append_images=frames, duration=times,
                   quality=QUALITY, max_threads=2, **metadata(image))
    if why := mismatch(file, out):
        sys.exit(f"{file}: {why}")
    replace(file.with_suffix(".avif"), out.getvalue())
    return f"{file.name} WebP {before:,} → {file.stat().st_size:,}, AVIF {file.with_suffix('.avif').stat().st_size:,}"


def main():
    files = [pathlib.Path(name) for name in sys.argv[1:]]
    with ProcessPoolExecutor(8) as pool:
        if not files:
            found = [file for file in sorted(CONTENT.rglob("*.webp")) if animated(file)]
            files = [file for file, why in zip(found, pool.map(problem, found)) if why]
        # 큰 파일부터 맡겨 마지막에 하나만 남아 기다리는 시간을 줄인다.
        for line in pool.map(convert, sorted(files, key=lambda file: -file.stat().st_size)):
            print(line, flush=True)
    print(f"{len(files)}편 변환")


if __name__ == "__main__":
    main()
