// 넓은 화면은 목차를 펼쳐 옆에 두고, 지금 읽는 절과 읽은 비율을 표시한다.
(() => {
  const toc = document.querySelector(".reader .toc-inline");
  if (toc) {
    const wide = matchMedia("(min-width: 1100px)");
    const fit = () => { toc.open = wide.matches; };
    wide.addEventListener("change", fit);
    fit();
  }
  const body = document.querySelector(".reader .copy");
  if (!body) return;
  const links = Array.from(toc?.querySelectorAll("a[href^='#']") ?? []);
  const heads = links.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  const bar = document.querySelector("#top-progress");
  const update = () => {
    let now = 0;
    heads.forEach((head, i) => { if (head && head.getBoundingClientRect().top <= innerHeight * .3) now = i; });
    links.forEach((a, i) => a.toggleAttribute("aria-current", i === now));
    const box = body.getBoundingClientRect();
    const total = box.height - innerHeight;
    bar.style.width = 100 * (total > 0 ? Math.min(1, Math.max(0, -box.top / total)) : 1) + "%";
  };
  addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  addEventListener("resize", update);
  update();
})();
