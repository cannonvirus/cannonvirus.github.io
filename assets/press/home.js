// 주마다 날짜 단추를 만든다. 스크립트가 없으면 네 주의 글이 차례로 모두 보인다.
(() => {
  const news = document.querySelector("#news");
  const weeks = Array.from(news.querySelectorAll(".week"));
  if (weeks.length < 2) return;
  const group = document.createElement("div");
  group.className = "week-switch";
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "첫 화면에서 볼 주");
  // 주를 한 칸에 겹쳐 두면 칸 높이가 가장 긴 주로 정해져 주를 바꿔도 아래가 움직이지 않는다.
  const stack = document.createElement("div");
  stack.className = "week-stack";
  weeks[0].before(stack);
  stack.append(...weeks);
  news.classList.add("single");
  const select = id => {
    for (const week of weeks) week.hidden = week.id !== id;
    for (const button of group.children) button.setAttribute("aria-pressed", String(button.value === id));
  };
  for (const week of weeks) {
    const button = document.createElement("button");
    button.type = "button";
    button.value = week.id;
    button.textContent = week.querySelector(".stamp h3").textContent;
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
