// 휴대폰 브라우저의 강제 다크는 SVG의 먹선과 종이색을 뒤집지만 canvas 그림은 그대로 둔다.
// 손가락으로 보는 화면에서만 삽화를 canvas로 옮겨 그린다. 마우스 화면은 가리키면 판이 밀리는 SVG를 유지한다.
(() => {
  if (!matchMedia("(hover: none)").matches) return;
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
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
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
