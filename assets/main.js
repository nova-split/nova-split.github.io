/* 星河裂變｜共用設定（三版活動頁、官網、部落格共用） */

// ▼▼▼ 之後只要改這兩行 ▼▼▼
// 預約演示連結（預設為站內報名頁；場次與接收網址在 assets/booking.js 設定）
const BOOKING_URL = document.body.dataset.bookingUrl || "booking/index.html";
// 預購優惠截止時間（台灣時間，格式不要動，只改數字）
const DEADLINE = "2026-10-31T23:59:59+08:00";
// ▲▲▲ 之後只要改這兩行 ▲▲▲

// 所有預約按鈕套用同一個連結，並帶上追蹤資訊：
// from＝從哪裡來（a／b／c＝三版活動頁、home＝官網首頁、site＝官網內頁、blog＝部落格）
// intent＝預約演示／洽詢預購、pos＝按了頁面上哪顆按鈕（按鈕可用 data-pos 指定）、
// page＝按下預約時所在的官網頁面（報名頁的「回到介紹」會回到這一頁）、
// utm_*＝廣告連結上的參數、ref＝訪客從哪個網站連進來
const variant = document.body.dataset.variant || "";
const CAMPAIGNS = ["a", "b", "c"];
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
const CAMPAIGN_KEY = "nova-campaign";
const POSITIONS = [
  [".nav", "導覽列"], [".hero", "首屏"], [".path", "方案區"], [".final", "頁尾"], [".sticky-cta", "手機浮動按鈕"],
  [".toc", "側欄"], [".post-cta", "文末"], [".blog-footer", "頁尾"], [".site-footer", "頁尾"],
];
const pageParams = new URLSearchParams(location.search);
let ref = "";
try { if (document.referrer) ref = new URL(document.referrer).hostname; } catch (err) { /* 略過 */ }
if (ref === location.hostname) ref = "";

// 活動頁（A/B/C）：記住這次是從哪一版、哪個廣告進來的（只存在這個分頁，關掉就清掉）
// 官網頁面：同一個分頁之前看過活動頁，就沿用活動頁的歸因；沒有就算官網自己的來源，不會被算成 A
let campaign = null;
try {
  if (CAMPAIGNS.includes(variant)) {
    campaign = { from: variant, ref };
    UTM_KEYS.forEach((k) => { if (pageParams.get(k)) campaign[k] = pageParams.get(k); });
    sessionStorage.setItem(CAMPAIGN_KEY, JSON.stringify(campaign));
  } else {
    const saved = JSON.parse(sessionStorage.getItem(CAMPAIGN_KEY) || "null");
    if (saved && CAMPAIGNS.includes(saved.from)) campaign = saved;
  }
} catch (err) { /* 無痕模式可能不能存，略過 */ }

document.querySelectorAll("[data-booking]").forEach((a) => {
  const intent = a.dataset.booking === "preorder" ? "preorder" : "demo";
  const pos = a.dataset.pos || (POSITIONS.find(([sel]) => a.closest(sel)) || [, "其他"])[1];
  const from = campaign ? campaign.from : variant;
  const q = new URLSearchParams({ from, intent, pos });
  if (!CAMPAIGNS.includes(variant)) q.set("page", location.pathname);
  UTM_KEYS.forEach((k) => {
    const v = pageParams.get(k) || (campaign && campaign[k]);
    if (v) q.set(k, v);
  });
  const r = ref || (campaign && campaign.ref);
  if (r) q.set("ref", r);
  a.href = `${BOOKING_URL}?${q}`;
  if (/^https?:/.test(BOOKING_URL)) {
    a.target = "_blank";
    a.rel = "noopener";
  }
});

// 倒數計時
const end = new Date(DEADLINE).getTime();
const pad = (n) => String(n).padStart(2, "0");
function tick() {
  let s = Math.max(0, Math.floor((end - Date.now()) / 1000));
  const d = Math.floor(s / 86400); s -= d * 86400;
  const h = Math.floor(s / 3600); s -= h * 3600;
  const m = Math.floor(s / 60); s -= m * 60;
  document.querySelectorAll("[data-countdown]").forEach((el) => {
    el.querySelector("[data-d]").textContent = pad(d);
    el.querySelector("[data-h]").textContent = pad(h);
    el.querySelector("[data-m]").textContent = pad(m);
    el.querySelector("[data-s]").textContent = pad(s);
  });
  document.querySelectorAll("[data-countdown-inline]").forEach((el) => {
    el.textContent = `${d} 天 ${pad(h)}:${pad(m)}:${pad(s)}`;
  });
}
tick();
setInterval(tick, 1000);

// 截止日期文字
const dl = new Date(DEADLINE);
document.querySelectorAll("[data-deadline]").forEach((el) => {
  el.textContent = `${dl.getMonth() + 1}/${dl.getDate()} ${pad(dl.getHours())}:${pad(dl.getMinutes())}`;
});

// 捲動進場動畫
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
