/* 星河裂變 官網導覽列｜桌面下拉面板、手機選單
   - 桌面：點「產品」「解決方案」展開面板；Esc 關閉並回到按鈕；點外面或焦點離開就關閉
   - 手機：「選單」按鈕展開整份選單，下拉內容直接分組列出（不需要再點第二層） */
(() => {
  const nav = document.querySelector("[data-site-nav]");
  if (!nav) return;
  document.documentElement.classList.add("sn-js");

  const toggle = nav.querySelector("[data-sn-toggle]");
  const items = [...nav.querySelectorAll("[data-sn-item]")];
  const desktop = window.matchMedia("(min-width: 1025px)");

  const setItem = (item, open) => {
    item.classList.toggle("is-open", open);
    item.querySelector("[data-sn-trigger]").setAttribute("aria-expanded", String(open));
  };
  const closeItems = (except) => items.forEach((it) => { if (it !== except) setItem(it, false); });
  const setMenu = (open) => {
    nav.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".sn-toggle-text").textContent = open ? "關閉" : "選單";
  };

  items.forEach((item) => {
    const trigger = item.querySelector("[data-sn-trigger]");
    trigger.addEventListener("click", () => {
      const open = !item.classList.contains("is-open");
      closeItems(item);
      setItem(item, open);
    });
    item.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && item.classList.contains("is-open")) {
        e.stopPropagation();
        setItem(item, false);
        trigger.focus();
      }
    });
    item.addEventListener("focusout", (e) => {
      if (desktop.matches && !item.contains(e.relatedTarget)) setItem(item, false);
    });
  });

  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("menu-open")));
  nav.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("menu-open")) {
      setMenu(false);
      toggle.focus();
    }
  });

  document.addEventListener("click", (e) => {
    if (nav.contains(e.target)) return;
    closeItems();
    setMenu(false);
  });
  // 點選單裡的錨點（例如 /solutions/#teams 在同一頁）時，收起選單
  nav.addEventListener("click", (e) => {
    if (e.target.closest(".sn-panel a, .sn-link")) { closeItems(); setMenu(false); }
  });
  // 視窗在桌面／手機之間切換時重設狀態
  desktop.addEventListener("change", () => { closeItems(); setMenu(false); });
})();
