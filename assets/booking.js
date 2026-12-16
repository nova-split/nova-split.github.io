/* 星河裂變 預約示範頁／感謝頁｜共用設定 */

// ▼▼▼ 工程師部署時設定 ▼▼▼
// Google Apps Script 部署後的「網頁應用程式網址」（設定步驟見 booking/README.md）
const FORM_ENDPOINT = "https://script.google.com/macros/s/AKfycbwEBqirvqLTc21Fq__o5WqjYMIP_HCtmof4esFQVNDiFA1CGBSt5uxP5GNN8q7hEwvi/exec";
// ▲▲▲ 工程師部署時設定 ▲▲▲

// 多久內聯絡（報名頁、感謝頁都會用到）
const CONTACT_WITHIN = "1 個工作天";

// 2026-12 起改成一對一示範：不再讀試算表的「場次」，改請對方勾選方便的時段，再由團隊聯絡確認。

const LANDING = {
  a: "../stop-waiting-on-you/",
  b: "../your-workday-back/",
  c: "../flow-without-you/",
  blog: "../blog/",
  home: "../",
  site: "../",
};
const LANDING_NAME = {
  a: "A｜我以為自己是老闆",
  b: "B｜你有多久沒在上班時間做自己的工作",
  c: "C｜你缺的不是人手而是不用經過你的流程",
  blog: "部落格",
  home: "官網｜首頁",
  site: "官網｜內頁",
};
const PICKED_KEY = "booking-picked";
const params = new URLSearchParams(location.search);
const from = LANDING[params.get("from")] ? params.get("from") : "";
const intent = params.get("intent") === "preorder" ? "preorder" : "demo";
const preorder = intent === "preorder";
// 按下預約時所在的官網頁面（只接受站內路徑，避免被帶去別的網站）
const page = /^\/(?!\/)[\w\-./%]*$/.test(params.get("page") || "") ? params.get("page") : "";

// 「洽詢方案」要替換的文字（「預約示範」維持 HTML 原文）。網址參數沿用 intent=preorder，舊連結不會壞
const PREORDER_COPY = {
  form: {
    docTitle: "星河裂變｜洽詢方案",
    eyebrow: "洽詢方案",
    title: `留下資料，我們 ${CONTACT_WITHIN}內聯絡你`,
    lead: "我們會用你留下的 Email 或手機，說明方案內容、用量與報價方式",
    slotLegend: "<span>03</span>也想先看一次一對一示範嗎？<em>選填，可複選</em>",
    submit: "送出洽詢",
  },
  thanks: {
    docTitle: "星河裂變｜已收到你的洽詢",
    eyebrow: "已收到你的洽詢",
    title: `謝謝你，我們 ${CONTACT_WITHIN}內聯絡你`,
    pickedLabel: "你也想先看示範的時段",
    lead: "我們會用 Email 或手機聯絡你，說明方案內容與報價方式",
  },
};
const applyCopy = (copy) => {
  if (!preorder) return;
  document.title = copy.docTitle;
  document.querySelectorAll("[data-copy]").forEach((el) => {
    if (copy[el.dataset.copy]) el.innerHTML = copy[el.dataset.copy];
  });
};

// 「回到介紹」連回原本那一頁：官網頁面回到按下預約的那頁，活動頁回到那一版，直接進來的回首頁
document.querySelectorAll("[data-back]").forEach((a) => {
  a.href = page || LANDING[from] || LANDING.home;
});

/* ---------- 報名頁 ---------- */
const form = document.querySelector("#booking-form");
if (form) {
  applyCopy(PREORDER_COPY.form);
  form.elements.intent.value = intent;
  form.elements.from.value = from;

  const status = form.querySelector("[data-status]");
  const submit = form.querySelector("button[type=submit]");
  const slotGroup = form.querySelector("[data-slot-group]");
  const submitLabel = submit.textContent;

  form.addEventListener("change", (e) => {
    if (e.target.name === "slots") slotGroup.classList.remove("invalid");
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.textContent = "";

    const picked = [...form.querySelectorAll("input[name=slots]:checked")].map((i) => i.value);
    if (!preorder && !picked.length) {
      slotGroup.classList.add("invalid");
      slotGroup.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (!form.reportValidity()) return;
    if (form.elements.website.value) return; // 機器人陷阱欄位

    // 送到試算表的欄位：表頭即欄位名稱，新欄位會自動新增
    const fd = new FormData(form);
    const data = new URLSearchParams();
    data.append("送出時間", new Date().toLocaleString("zh-TW", { timeZone: "Asia/Taipei", hour12: false }));
    data.append("報名意向", intent === "preorder" ? "洽詢方案" : "預約一對一示範");
    data.append("來源版本", LANDING_NAME[from] || "直接進入報名頁");
    ["姓名", "公司／品牌名稱", "職稱", "Email", "手機", "LINE ID", "經營型態", "管理品牌數", "從哪裡知道我們", "想先問的問題"]
      .forEach((k) => data.append(k, (fd.get(k) || "").trim()));
    data.append("最想解決的問題", fd.getAll("最想解決的問題").join("、"));
    data.append("方便時段", picked.join("、"));
    data.append("時段補充", (fd.get("時段補充") || "").trim());
    data.append("個資同意", "同意");
    // 追蹤資訊（放在最後幾欄）
    data.append("點擊位置", params.get("pos") || "");
    data.append("廣告來源 utm_source", params.get("utm_source") || "");
    data.append("廣告媒介 utm_medium", params.get("utm_medium") || "");
    data.append("廣告活動 utm_campaign", params.get("utm_campaign") || "");
    data.append("廣告素材 utm_content", params.get("utm_content") || "");
    data.append("從哪個網站連過來", params.get("ref") || "");
    data.append("預約前所在頁面", page);

    // 感謝頁要顯示的時段
    try { sessionStorage.setItem(PICKED_KEY, JSON.stringify(picked)); } catch (err) { /* 無痕模式可能不能存，略過 */ }
    const thanks = `thanks.html?${new URLSearchParams({ from, intent, ...(page && { page }) })}`;
    const local = location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname);

    if (!FORM_ENDPOINT) {
      if (local) {
        console.warn("[booking] FORM_ENDPOINT 尚未設定，本機預覽直接進入感謝頁", Object.fromEntries(data));
        location.href = thanks;
      } else {
        status.textContent = "報名系統設定中，請稍後再試或直接聯繫我們";
      }
      return;
    }

    submit.disabled = true;
    submit.textContent = "送出中…";
    try {
      // Apps Script 的 POST 不回傳 CORS 標頭，用 no-cors 送出（拿不到回應內容，但資料會寫入）
      await fetch(FORM_ENDPOINT, { method: "POST", mode: "no-cors", body: data });
      location.href = thanks;
    } catch (err) {
      submit.disabled = false;
      submit.textContent = submitLabel;
      status.textContent = "送出失敗，請檢查網路後再試一次";
    }
  });
}

/* ---------- 感謝頁 ---------- */
const list = document.querySelector("[data-picked]");
if (list) {
  applyCopy(PREORDER_COPY.thanks);
  let picked = [];
  try { picked = JSON.parse(sessionStorage.getItem(PICKED_KEY) || "[]").filter((x) => typeof x === "string"); } catch (err) { /* 略過 */ }
  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  if (picked.length) {
    list.innerHTML = picked.map((t) => `<li><b>${esc(t)}</b><small>線上一對一</small></li>`).join("");
  } else {
    list.closest("[data-picked-wrap]").hidden = true;
  }
}
