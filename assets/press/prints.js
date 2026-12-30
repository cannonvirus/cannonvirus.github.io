// 휴대폰 브라우저의 강제 다크는 SVG를 도형마다 다시 칠하고(원은 어둡게, path는 밝게) 작은 img도 뒤집지만 canvas는 그대로 둔다.
// 그래서 삽화의 기본은 종이색 바탕의 비트맵 img이고, 터치 화면(html.touch, extended_head.html)에서는 그것을 canvas로 옮긴다.
// 마우스 화면은 template에 든 SVG를 꺼내 가리키면 판이 밀리게 한다.
(() => {
  const boxes = Array.from(document.querySelectorAll(".print")).filter(box => box.querySelector("template"));
  if (!document.documentElement.classList.contains("touch")) {
    for (const box of boxes) box.replaceChildren(box.querySelector("template").content);
    return;
  }
  const paper = getComputedStyle(document.documentElement).getPropertyValue("--newsprint");
  for (const box of boxes) {
    const image = box.querySelector("img");
    const canvas = document.createElement("canvas");
    const paint = () => {
      const { width, height } = box.getBoundingClientRect();
      // 덜 받은 그림도 naturalWidth는 있다. 그때 옮기면 빈 종이색만 남으므로 다 받을 때까지 img를 그대로 둔다.
      if (!image.complete || !image.naturalWidth || !width || !height) return;
      canvas.width = Math.round(width * devicePixelRatio);
      canvas.height = Math.round(height * devicePixelRatio);
      const scale = Math.min(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
      const [w, h] = [image.naturalWidth * scale, image.naturalHeight * scale];
      const context = canvas.getContext("2d");
      context.fillStyle = paper;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.imageSmoothingQuality = "high";
      context.drawImage(image, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
      if (!canvas.isConnected) image.after(canvas);
      image.hidden = true;
    };
    // 숨은 삽화는 크기가 생길 때 그리고, 화면을 돌려 크기가 바뀌면 다시 그린다.
    image.addEventListener("load", paint);
    new ResizeObserver(paint).observe(box);
  }
})();
