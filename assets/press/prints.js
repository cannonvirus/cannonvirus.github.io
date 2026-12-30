// 휴대폰 브라우저의 강제 다크는 SVG를 도형마다 다시 칠하지만(원은 어둡게, path는 밝게) canvas 그림은 그대로 둔다.
// 터치 화면(html.touch, extended_head.html)에서만 삽화를 canvas로 옮겨 그린다. 마우스 화면은 가리키면 판이 밀리는 SVG를 유지한다.
// 바탕이 어두워져도 먹선이 보이도록 종이색을 먼저 깐다. 밝은 화면에서는 바탕과 같은 색이라 보이지 않는다.
(() => {
  if (!document.documentElement.classList.contains("touch")) return;
  const paper = getComputedStyle(document.documentElement).getPropertyValue("--newsprint");
  const sources = new Map();
  const paint = (box, width, height) => {
    const copy = sources.get(box).cloneNode(true);
    copy.setAttribute("width", width);
    copy.setAttribute("height", height);
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(width * devicePixelRatio);
      canvas.height = Math.round(height * devicePixelRatio);
      canvas.style.cssText = "display:block;width:100%;height:100%";
      const context = canvas.getContext("2d");
      context.fillStyle = paper;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      box.replaceChildren(canvas);
    };
    image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(copy));
  };
  // 숨은 삽화는 크기가 생길 때 그리고, 화면을 돌려 크기가 바뀌면 다시 그린다.
  const sizes = new ResizeObserver(entries => {
    for (const { target, contentRect: { width, height } } of entries) if (width && height) paint(target, width, height);
  });
  for (const box of document.querySelectorAll(".print")) {
    const svg = box.querySelector(":scope > svg");
    if (!svg) continue;
    sources.set(box, svg);
    sizes.observe(box);
  }
})();
