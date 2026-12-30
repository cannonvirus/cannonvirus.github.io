// 넓은 화면은 목차를 펼쳐 옆에 두고, 지금 읽는 절과 읽은 비율을 표시한다.
(() => {
  const toc = document.querySelector(".reader .toc-inline");
  if (toc) {
    const wide = matchMedia("(min-width: 1100px)");
    const fit = () => { toc.open = wide.matches; };
    wide.addEventListener("change", fit);
    fit();
  }
  const body = document.querySelector(".sheet .copy");
  if (!body) return;
  const links = Array.from(toc?.querySelectorAll("a[href^='#']") ?? []);
  const heads = links.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  const bar = document.querySelector("#top-progress");
  // 옆 목차의 제목(본문 제목이 지나가면 보인다)과 읽은 비율.
  const title = document.querySelector(".reader .head h1");
  const railTitle = document.createElement("div");
  railTitle.className = "rail-title";
  railTitle.textContent = title?.textContent.trim() ?? "";
  const meter = document.createElement("div");
  meter.className = "rail-progress";
  meter.setAttribute("aria-hidden", "true");
  const percent = document.createElement("span");
  meter.append(document.createElement("i"), percent);
  if (toc) {
    toc.classList.add("tree");
    toc.querySelector("summary").after(railTitle);
    toc.append(meter);
  }
  let current;
  const update = () => {
    let now = 0;
    heads.forEach((head, i) => { if (head && head.getBoundingClientRect().top <= innerHeight * .3) now = i; });
    links.forEach((a, i) => a.toggleAttribute("aria-current", i === now));
    railTitle.hidden = !title || title.getBoundingClientRect().bottom > 0;
    const link = links[now];
    if (link && link !== current) {
      current = link;
      const group = link.closest("#TableOfContents > ul > li");
      for (const li of toc.querySelectorAll("#TableOfContents > ul > li")) li.classList.toggle("open", li === group);
    }
    // 낮은 창에서는 지금 절이 목차 밖으로 나가지 않게 목차만 민다.
    if (link && toc.scrollHeight > toc.clientHeight) {
      const at = link.getBoundingClientRect(), frame = toc.getBoundingClientRect();
      const over = at.bottom - (frame.bottom - meter.offsetHeight);
      if (over > 0) toc.scrollTop += over;
      else if (at.top < frame.top) toc.scrollTop -= frame.top - at.top;
    }
    const box = body.getBoundingClientRect();
    const total = box.height - innerHeight;
    const read = 100 * (total > 0 ? Math.min(1, Math.max(0, -box.top / total)) : 1);
    bar.style.width = read + "%";
    meter.style.setProperty("--read", read + "%");
    percent.textContent = Math.round(read) + "%";
  };
  addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  addEventListener("resize", update);
  update();
})();
// 화면보다 넓은 표는 옆으로 밀 수 있다고 알린다.
(() => {
  for (const box of document.querySelectorAll(".table-scroll")) {
    const hint = document.createElement("span");
    hint.className = "table-hint";
    hint.textContent = "옆으로 밀기 →";
    box.before(hint);
    const mark = () => {
      const wide = box.scrollWidth - box.clientWidth > 1;
      hint.hidden = !wide;
      box.classList.toggle("is-more", wide && box.scrollLeft + box.clientWidth < box.scrollWidth - 1);
    };
    box.addEventListener("scroll", mark, { passive: true });
    new ResizeObserver(mark).observe(box);
  }
})();
