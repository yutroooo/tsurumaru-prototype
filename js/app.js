// 共通処理

const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem("tsurumaru:" + key);
      return v === null ? fallback : JSON.parse(v);
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    try { localStorage.setItem("tsurumaru:" + key, JSON.stringify(value)); } catch (e) { /* デモでは保存できなくても続行 */ }
  },
};

// localStorage が使えない環境でも同じページ内では動くように、メモリ上にも保持する
let memoryHistory = null;

function getHistory() {
  if (memoryHistory) return memoryHistory;
  let h = store.get("history", null);
  if (!Array.isArray(h)) {
    h = JSON.parse(JSON.stringify(SEED_HISTORY));
    store.set("history", h);
  }
  memoryHistory = h;
  return h;
}

function saveHistory(h) {
  memoryHistory = h;
  store.set("history", h);
}

function findConsultation(id) {
  return getHistory().find(c => c.id === id);
}

function updateConsultation(id, patch) {
  const h = getHistory();
  const c = h.find(x => x.id === id);
  if (c) Object.assign(c, patch);
  saveHistory(h);
  return c;
}

function getDraft() { return store.get("draft", null) || window.__draft || null; }
function setDraft(d) { window.__draft = d; store.set("draft", d); }

function param(name) { return new URLSearchParams(location.search).get(name); }

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function findExpert(id) { return EXPERTS.find(e => e.id === id); }

function findKind(kindId) {
  for (const g of ANIMAL_GROUPS) {
    const k = g.kinds.find(k => k.id === kindId);
    if (k) return { group: g, kind: k };
  }
  return null;
}

function kindName(kindId) { const f = findKind(kindId); return f ? f.kind.name : ""; }
function topicName(id) { const t = TOPICS.find(t => t.id === id); return t ? t.name : ""; }

function formatDate(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return "";
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function nowIso() {
  const d = new Date();
  const p = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

function verifiedBadge(e) {
  return e.verified
    ? `<span class="badge badge-verified">✔ 運営確認済み</span>`
    : `<span class="badge badge-self">自己申告</span>`;
}

// 獣医師は本名、飼育経験者（アマチュア）はカタカナのニックネームで登録する
const KATAKANA_NAME = /^[ァ-ヶー]+$/;

function nameBadge(e) {
  if (e.nameType === "real") return `<span class="badge badge-name">本名で登録</span>`;
  if (e.nameType === "nickname") return `<span class="badge badge-name">ニックネーム</span>`;
  return "";
}

// 「飼育経験者・リクガメ歴20年」のように、種類と肩書き・所属を並べる
function expertSubLabel(e) {
  const t = EXPERT_TYPES[e.type];
  return e.title ? `${t.name}・${e.title}` : t.name;
}

for (const e of EXPERTS) {
  if (e.type === "keeper" && !(e.nameType === "nickname" && KATAKANA_NAME.test(e.name))) {
    console.warn(`飼育経験者の名前はカタカナのニックネームにしてください: ${e.id} ${e.name}`);
  }
  if (e.type === "vet" && e.nameType !== "real") {
    console.warn(`獣医師は本名で登録してください: ${e.id} ${e.name}`);
  }
}

function scopeBadge(e) {
  return e.type === "vet"
    ? `<span class="badge badge-vet">🩺 獣医師</span>`
    : `<span class="badge badge-scope">飼育相談のみ（診断・治療は行いません）</span>`;
}

function statusBadge(status) {
  if (status === "done") return `<span class="badge badge-status-done">解決</span>`;
  if (status === "vet") return `<span class="badge badge-status-vet">動物病院を案内</span>`;
  if (status === "partial") return `<span class="badge badge-status-done">一部解決</span>`;
  if (status === "unsolved") return `<span class="badge">未解決で終了</span>`;
  return `<span class="badge badge-status-open">相談中</span>`;
}

function expertCard(e, opts = {}) {
  const t = EXPERT_TYPES[e.type];
  const animals = e.animals.map(kindName).join("・");
  const topics = e.topics.filter(x => x !== "other").map(topicName).join("・");
  return `
    <a class="card expert-card" href="expert.html?id=${e.id}">
      <div class="expert-card-head">
        <div class="avatar">${t.emoji}</div>
        <div>
          <div class="type">${esc(expertSubLabel(e))}</div>
          <h3>${esc(e.name)}</h3>
          ${opts.match ? `<div class="match">${esc(opts.match)}</div>` : ""}
        </div>
      </div>
      <div class="badges">${verifiedBadge(e)}${nameBadge(e)}${scopeBadge(e)}</div>
      <div class="meta">
        <span>得意な動物：${esc(animals)}</span>
        <span>得意分野：${esc(topics)}</span>
        <span>返信の目安：${esc(e.reply)}</span>
      </div>
    </a>`;
}

function renderChrome() {
  const header = document.getElementById("site-header");
  if (header) {
    header.className = "site-header";
    header.innerHTML = `
      <div class="proto-banner">これはプロトタイプです。実際の相談は行われません。</div>
      <div class="container">
        <a class="logo" href="index.html"><span class="logo-mark">鶴</span>${SERVICE_NAME}</a>
        <nav class="nav">
          <a class="hide-sm" href="index.html#how">使い方</a>
          <a href="history.html">相談履歴</a>
          <a class="nav-cta" href="consult.html">相談する</a>
        </nav>
      </div>`;
  }
  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML = `
      <div class="container">
        <p><strong>${SERVICE_NAME}</strong>｜エキゾチックアニマル飼育者のための相談サービス</p>
        <p>獣医師以外の相談相手は、病気の診断・治療を行いません。体調が心配なときは、動物病院を受診してください。</p>
        <p>本サイトはプロトタイプです。表示されている人物・店舗・病院・内容はすべて架空です。</p>
      </div>`;
  }
}

document.addEventListener("DOMContentLoaded", renderChrome);
