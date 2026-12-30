// 주차 단추를 만든다. 스크립트가 없으면 세 주의 글이 모두 보인다.
(() => {
  const news = document.querySelector("#news");
  const weeks = Array.from(news.querySelectorAll(".week"));
  if (weeks.length < 2) return;
  const group = document.createElement("div");
  group.className = "week-switch";
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "첫 화면에서 볼 주차");
  const select = id => {
    news.classList.toggle("single", Boolean(id));
    for (const week of weeks) week.hidden = Boolean(id && week.id !== id);
    for (const button of group.children) button.setAttribute("aria-pressed", String(button.value === id));
  };
  for (const week of [null, ...weeks]) {
    const button = document.createElement("button");
    button.type = "button";
    button.value = week?.id || "";
    button.textContent = week ? week.querySelector(".stamp h3").textContent : "모두";
    button.addEventListener("click", () => select(button.value));
    group.append(button);
  }
  news.querySelector(".weekly-title").after(group);
  const linked = () => weeks.find(week => "#" + week.id === location.hash);
  select((linked() || weeks[0]).id);
  window.addEventListener("hashchange", () => {
    if (!linked()) return;
    select(linked().id);
    linked().scrollIntoView();
  });
})();
