"""삽화 SVG를 휴대폰이 받을 비트맵으로 그린다. playwright, pillow가 필요하다.

    python -X utf8 tools/render_prints.py

assets/prints/<이름>.svg마다 종이색 바탕의 무손실 <이름>.webp를 같은 폴더에 만든다. SVG를 고치면 다시 실행한다.
"""
import io
import pathlib

from PIL import Image
from playwright.sync_api import sync_playwright

FOLDER = pathlib.Path(__file__).resolve().parent.parent / "assets/prints"
WIDTH = 1280  # 삽화는 휴대폰에서 최대 430px로 보인다. 화소 밀도 3배를 채우는 폭이다.


def render(play):
    """삽화 이름과 그린 그림을 차례로 낸다."""
    browser = play.chromium.launch()
    page = browser.new_page(viewport={"width": WIDTH, "height": 1400})
    for file in sorted(FOLDER.glob("*.svg")):
        page.set_content('<body style="margin:0;background:#fbf8ee">' + file.read_text(encoding="utf-8"))
        height = page.evaluate("""width => {
          const svg = document.querySelector("svg"), view = svg.viewBox.baseVal;
          const height = Math.round(width * view.height / view.width);
          svg.style.cssText = `display:block;width:${width}px;height:${height}px`;
          return height;
        }""", WIDTH)
        shot = page.screenshot(clip={"x": 0, "y": 0, "width": WIDTH, "height": height})
        yield file.stem, Image.open(io.BytesIO(shot)).convert("RGB")
    browser.close()


if __name__ == "__main__":
    with sync_playwright() as play:
        for name, image in render(play):
            image.save(FOLDER / f"{name}.webp", lossless=True, method=6)
            print(name, *image.size, (FOLDER / f"{name}.webp").stat().st_size)
