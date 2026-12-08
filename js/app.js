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

// 相談相手は全員、第一種動物取扱業の登録または獣医師免許を運営が確認している
function verifiedBadge(e) {
  const t = EXPERT_TYPES[e.type];
  return `<span class="badge badge-verified">✔ ${esc(t.license)}（確認済み）</span>`;
}

function nameBadge(e) {
  return e.nameType === "real" ? `<span class="badge badge-name">本名で登録</span>` : "";
}

// 「獣医師・つるかめ動物クリニック」のように、種類と所属を並べる
function expertSubLabel(e) {
  const t = EXPERT_TYPES[e.type];
  return e.title ? `${t.name}・${e.title}` : t.name;
}

for (const e of EXPERTS) {
  if (!EXPERT_TYPES[e.type]) console.warn(`相談相手は第一種動物取扱業か獣医師に限ります: ${e.id} ${e.name}`);
  if (e.type === "vet" && e.nameType !== "real") console.warn(`獣医師は本名で登録してください: ${e.id} ${e.name}`);
}

// 「その他」を選んだときは、書いてもらった種類を名前として使う
function animalLabel(c) {
  const f = findKind(c.animalKind);
  if (!f) return "";
  if (f.kind.other) return (c.kindOther || "").trim() || `${f.group.name}（その他）`;
  return f.kind.name;
}

// 入力内容と写真を、相談相手に渡す前に短くまとめる（デモでは決まった手順で作る簡易版）
function summarizeText(text, max = 90) {
  const sentences = String(text || "").replace(/\s+/g, " ").trim().split(/(?<=[。！？!?])/).map(x => x.trim()).filter(Boolean);
  let out = "";
  for (const s of sentences) {
    if ((out + s).length > max && out) break;
    out += s;
  }
  if (out.length > max) out = out.slice(0, max) + "…";
  return out;
}

function buildSummary(c) {
  const stage = STAGES[c.stage || "care"];
  const animal = animalLabel(c) + (c.species ? `（${c.species}）` : "");
  const rows = [
    ["相談の時期", stage.name],
    [c.stage === "pre" ? "迎えたい動物" : "動物", animal + (c.stage !== "pre" && c.years ? `・飼育${c.years}` : "")],
    ["相談の分野", (c.topics || []).map(topicName).join("、")],
    ["相談したいこと", summarizeText(c.detail)],
  ];
  if (c.stage !== "pre") {
    const urgent = (c.urgent || []).filter(u => u !== URGENT_OTHER);
    const other = (c.urgent || []).includes(URGENT_OTHER) && (c.urgentOther || "").trim();
    rows.push(["体調チェック", urgent.length || other ? [...urgent, other ? `その他：${other}` : ""].filter(Boolean).join("／") : "当てはまる項目なし"]);
  }
  const ph = c.photos || {};
  const photos = [ph.env ? "飼育環境" : "", ph.animal ? (c.stage === "pre" ? "迎えたい個体" : "飼育個体") : ""].filter(Boolean);
  return { rows, photos };
}

function summaryHtml(c) {
  const { rows, photos } = buildSummary(c);
  return `<div class="ai-summary">
      <div class="ai-summary-head"><span class="ai-mark" aria-hidden="true">✦</span>AIが入力内容を要約して送りました</div>
      <dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
      ${photos.length ? `<div class="ai-photos">${photos.map(p => `<span class="photo-thumb">📷 ${esc(p)}</span>`).join("")}</div>` : ""}
      ${c.detail ? `<details class="ai-original"><summary>入力した文章をすべて見る</summary><p>${esc(c.detail)}</p></details>` : ""}
    </div>`;
}

// 相談を作って履歴に追加する。1通目は、入力内容と写真をAIが要約したもの
function createConsultation(draft, e) {
  const at = nowIso();
  const messages = [];
  if (e.type !== "vet") {
    messages.push({ from: "system", text: "この相談相手は飼育についての相談に対応します。病気の診断・治療は行いません。", at });
  }
  if (draft.stage !== "pre" && (draft.urgent || []).length) {
    messages.push({ from: "system", kind: "warn", text: "体調に気になる様子があります。症状が重い場合は、返信を待たずに動物病院を受診してください。", at });
  }
  messages.push({ from: "me", summary: true, at });
  const c = {
    id: "c-" + Date.now(), expertId: e.id, createdAt: at,
    stage: draft.stage || "care",
    animalGroup: draft.animalGroup, animalKind: draft.animalKind, kindOther: draft.kindOther || "",
    species: draft.species, years: draft.stage === "pre" ? "" : draft.years,
    topics: draft.topics, detail: draft.detail.trim(),
    urgent: draft.stage === "pre" ? [] : draft.urgent, urgentOther: draft.urgentOther || "",
    photos: draft.photos || { env: false, animal: false },
    status: "open", resolution: "", rating: 0, comment: "", messages,
  };
  const h = getHistory();
  h.push(c);
  saveHistory(h);
  setDraft(null);
  return c;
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
        <span>資格：${esc(EXPERT_TYPES[e.type].license)}</span>
        <span>返信の目安：${esc(e.reply)}</span>
      </div>
    </a>`;
}

function logoImg() {
  return `<span class="logo-mark" aria-hidden="true"><img class="logo-light" src="img/logo-mark.png" alt=""><img class="logo-dark" src="img/logo-mark-dark.png" alt=""></span>`;
}

function renderChrome() {
  const header = document.getElementById("site-header");
  if (header) {
    header.className = "site-header";
    header.innerHTML = `
      <div class="proto-banner">これはプロトタイプです。実際の相談は行われません。</div>
      <div class="container">
        <a class="logo" href="index.html">${logoImg()}<span>${SERVICE_NAME}</span></a>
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
        <p>相談相手は全員、第一種動物取扱業の登録または獣医師免許を持っています。獣医師以外の相談相手は、病気の診断・治療を行いません。</p>
        <p>本サイトはプロトタイプです。表示されている人物・店舗・病院・内容はすべて架空です。</p>
      </div>`;
  }
}

document.addEventListener("DOMContentLoaded", renderChrome);
