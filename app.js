"use strict";

const DEMO_ARTICLES = [
  { id:"p1", cat:"politics", label:"🏛️ 时政", mins:2,
    title:"三分钟看懂一项政策：先看它改变了谁的成本",
    summary:"演示稿。读时政不用逐字啃文件，先抓三件事：谁受益、谁买单、什么时候生效。",
    body:["演示稿正文。真实版这里会放当天的时政要点，每条附来源链接。","读政策有个省力顺序：先看生效时间，再看影响人群，最后看执行细则。顺序对了，十分钟的文件三分钟就能看完。","这一栏未来每天早上 8 点自动更新，和主聊天里的早报是同一份内容。"] },
  { id:"p2", cat:"politics", label:"🏛️ 时政", mins:2,
    title:"国际新闻速览：把大事拆成「发生了什么」和「为什么重要」",
    summary:"演示稿。每条国际动态只回答两个问题，不堆形容词。",
    body:["演示稿正文。","第一句说清发生了什么，第二句说清它和普通人有什么关系。剩下的背景，想深挖再点来源。","这就是早报该有的密度：信息量大，但不制造焦虑。"] },
  { id:"p3", cat:"politics", label:"🏛️ 时政", mins:1,
    title:"今日时政一句话：演示版占位，真实数据接入后自动替换",
    summary:"演示稿。这一条的位置，留给每天最重要的一条时政新闻。",
    body:["演示稿正文。","接入真实数据源后，这里会是当天最重要的一条，并附原文链接方便核查。"] },
  { id:"a1", cat:"ai", label:"🤖 AI", mins:2,
    title:"AI 工具更新那么多，普通人只需要盯住三类变化",
    summary:"演示稿：模型能力、价格、以及能不能直接嵌进你现有的工作流。",
    body:["演示稿正文。","模型变强是新闻，价格变便宜是机会，能嵌进你现有流程才是生产力。早报的 AI 栏就按这个顺序排。","你自己的 PWA 项目也能用上：比如给早报加一个自动摘要。"] },
  { id:"a2", cat:"ai", label:"🤖 AI", mins:2,
    title:"智能体开始自己干活了：从聊天到交付，差在哪一步",
    summary:"演示稿。能查资料不稀奇，能把事做完并汇报进度才稀奇。",
    body:["演示稿正文。","你今天已经体验过了：审查 24 个仓库、装技能、做这个 PWA。智能体的价值不在回答，而在交付。","真实版这里会跟踪值得一试的新工具和新模型，并标注是否需要付费。"] },
  { id:"a3", cat:"ai", label:"🤖 AI", mins:1,
    title:"今日 AI 一句话：演示版占位，真实数据接入后自动替换",
    summary:"演示稿。这一条的位置，留给每天最值得知道的 AI 动态。",
    body:["演示稿正文。","接入真实数据源后，这里会是当天最重要的一条 AI 新闻，附来源链接。"] },
  { id:"s1", cat:"sports", label:"🏆 体育", mins:2,
    title:"比赛日晨报：比分、伤停、和今晚值得熬夜的那一场",
    summary:"演示稿。体育栏只报结果和看点，不剧透式堆数据。",
    body:["演示稿正文。","昨晚的比分一句话带过，今晚的焦点战单独标出来，附开赛时间（北京时间）。","免打扰时段 00:00–08:00 内不会推送，早上 8 点一起看。"] },
  { id:"s2", cat:"sports", label:"🏆 体育", mins:2,
    title:"转会与签约：哪些是官宣，哪些只是传闻",
    summary:"演示稿。传闻会明确标注，不拿小道消息当新闻。",
    body:["演示稿正文。","体育新闻最容易翻车的就是转会传闻。早报里官宣和传闻分开写，传闻标注可信度。","你支持的球队定了之后，这一栏可以只盯你的主队。"] },
  { id:"s3", cat:"sports", label:"🏆 体育", mins:1,
    title:"今日体育一句话：演示版占位，真实数据接入后自动替换",
    summary:"演示稿。这一条的位置，留给每天最热的一条体育新闻。",
    body:["演示稿正文。","接入真实数据源后，这里会是当天最热的一条体育动态，附来源链接。"] },
];

const LABELS = { politics: "🏛️ 时政", ai: "🤖 AI", sports: "🏆 体育" };
let ARTICLES = DEMO_ARTICLES;
let edition = null; // { date, updatedAt } from data.json when real data loads

const $ = (s) => document.querySelector(s);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
let saved = new Set(store.get("sp-saved", []));
let read = new Set(store.get("sp-read", []));
let filter = "all";
let currentId = null;
let deferredInstall = null;

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove("show"), 2400);
}

function greetingAndDate() {
  const now = new Date();
  const h = now.getHours();
  $("#greeting").textContent = h < 6 ? "夜深了" : h < 12 ? "早上好" : h < 18 ? "下午好" : "晚上好";
  const fmt = new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "long" });
  $("#dateLine").textContent = fmt.format(now) + (edition ? ` · 第 ${edition.date} 期` : " · 每日早报（演示版）");
}

function visibleArticles() {
  const q = $("#searchInput").value.trim().toLowerCase();
  return ARTICLES.filter((a) => {
    if (filter === "saved" && !saved.has(a.id)) return false;
    if (filter !== "all" && filter !== "saved" && a.cat !== filter) return false;
    if (q && !(a.title + a.summary).toLowerCase().includes(q)) return false;
    return true;
  });
}

function render() {
  const list = visibleArticles();
  $("#cards").innerHTML = list.map((a) => `
    <article class="card ${read.has(a.id) ? "read" : ""}">
      <div class="card-top">
        <span class="tag ${a.cat}">${a.label}</span>
        <button class="save-btn" type="button" data-save="${a.id}" aria-label="${saved.has(a.id) ? "取消收藏" : "收藏"}">${saved.has(a.id) ? "⭐" : "☆"}</button>
      </div>
      <h3>${a.title}</h3>
      <p>${a.summary}</p>
      <div class="card-meta"><span>${a.source ? a.source + " · " : "演示稿 · "}约 ${a.mins} 分钟</span><span>${read.has(a.id) ? "已读 ✓" : "未读"}</span></div>
      <button class="read-btn" type="button" data-read="${a.id}">读这篇 →</button>
    </article>`).join("");
  $("#empty").hidden = list.length > 0;
  $("#listTitle").textContent = filter === "saved" ? "我的收藏" : "今日精选";

  const readCount = ARTICLES.filter((a) => read.has(a.id)).length;
  const pct = ARTICLES.length ? Math.round((readCount / ARTICLES.length) * 100) : 0;
  $("#progressRing").style.setProperty("--p", pct);
  $("#progressPct").textContent = pct + "%";
  $("#progressText").textContent =
    readCount === 0 ? "还没开始，点开任意一篇就算读过。" :
    readCount === ARTICLES.length ? "全部读完，今天的早报搞定 🎉" :
    `已读 ${readCount} / ${ARTICLES.length} 篇，继续。`;
}

function setFilter(f) {
  filter = f;
  document.querySelectorAll(".pill").forEach((p) => p.classList.toggle("active", p.dataset.filter === f));
  document.querySelectorAll("[data-nav]").forEach((b) => b.classList.toggle("active", b.dataset.nav === f));
  render();
}

function toggleSave(id) {
  if (saved.has(id)) { saved.delete(id); toast("已取消收藏"); }
  else { saved.add(id); toast("已收藏 ⭐"); }
  store.set("sp-saved", [...saved]);
  render();
  syncReaderSave();
}

function openReader(id) {
  const a = ARTICLES.find((x) => x.id === id);
  if (!a) return;
  currentId = id;
  $("#readerMeta").textContent = `${a.label} · 约 ${a.mins} 分钟${a.source ? " · 来源 " + a.source : " · 演示稿"}`;
  const srcLink = $("#readerSource");
  if (a.url) { srcLink.href = a.url; srcLink.hidden = false; } else { srcLink.hidden = true; }
  $("#readerTitle").textContent = a.title;
  $("#readerBody").innerHTML = a.body.map((p) => `<p>${p}</p>`).join("");
  syncReaderSave();
  $("#reader").showModal();
  if (!read.has(id)) { read.add(id); store.set("sp-read", [...read]); render(); }
}

function syncReaderSave() {
  if (currentId) $("#readerSave").textContent = saved.has(currentId) ? "⭐ 已收藏，点此取消" : "⭐ 收藏这篇";
}

function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  $("#themeBtn").textContent = t === "dark" ? "☀️" : "🌙";
  document.querySelector('meta[name="theme-color"]').content = t === "dark" ? "#141a18" : "#fff6e8";
  store.set("sp-theme", t);
}

function updateNet() {
  const on = navigator.onLine;
  const badge = $("#netBadge");
  badge.textContent = on ? "在线" : "离线 · 正在看缓存";
  badge.classList.toggle("off", !on);
  if (!on) toast("现在是离线状态，看到的是缓存版本 📴");
}

async function tryInstall() {
  if (deferredInstall) {
    deferredInstall.prompt();
    const { outcome } = await deferredInstall.userChoice;
    toast(outcome === "accepted" ? "装好了，去桌面看看 🌅" : "没关系，想装时再点这里");
    deferredInstall = null;
    $("#installBtn").hidden = true;
  } else {
    $("#installHelp").showModal();
  }
}

document.addEventListener("click", (e) => {
  const save = e.target.closest("[data-save]");
  const readBtn = e.target.closest("[data-read]");
  const pill = e.target.closest("[data-filter]");
  const nav = e.target.closest("[data-nav]");
  const scroll = e.target.closest("[data-scroll]");
  if (save) toggleSave(save.dataset.save);
  if (readBtn) openReader(readBtn.dataset.read);
  if (pill) setFilter(pill.dataset.filter);
  if (nav) { setFilter(nav.dataset.nav); $("#today").scrollIntoView({ behavior: "smooth" }); }
  if (scroll) document.querySelector(scroll.dataset.scroll)?.scrollIntoView({ behavior: "smooth" });
  if (e.target.closest(".reader-close")) e.target.closest("dialog").close();
});
$("#searchInput").addEventListener("input", render);
$("#readerSave").addEventListener("click", () => currentId && toggleSave(currentId));
$("#themeBtn").addEventListener("click", () =>
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
$("#installBtn").addEventListener("click", tryInstall);
$("#bottomInstall").addEventListener("click", tryInstall);
$("#howInstallBtn").addEventListener("click", () => $("#installHelp").showModal());
window.addEventListener("online", updateNet);
window.addEventListener("offline", updateNet);
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstall = e;
  $("#installBtn").hidden = false;
});
window.addEventListener("appinstalled", () => toast("安装完成，桌面见 🌅"));

async function loadEdition() {
  try {
    const res = await fetch("data.json", { cache: "no-store" });
    if (!res.ok) throw new Error("data.json " + res.status);
    const data = await res.json();
    if (!Array.isArray(data.articles) || !data.articles.length) throw new Error("empty edition");
    edition = { date: data.date, updatedAt: data.updatedAt };
    ARTICLES = data.articles.map((a, i) => ({
      ...a,
      id: `${data.date}-${a.cat}-${i}`,
      label: LABELS[a.cat] || a.cat,
    }));
    store.set("sp-edition", data);
  } catch {
    const cached = store.get("sp-edition", null);
    if (cached && Array.isArray(cached.articles) && cached.articles.length) {
      edition = { date: cached.date, updatedAt: cached.updatedAt };
      ARTICLES = cached.articles.map((a, i) => ({
        ...a,
        id: `${cached.date}-${a.cat}-${i}`,
        label: LABELS[a.cat] || a.cat,
      }));
    }
  }
  const lede = $("#lede");
  if (lede && edition) {
    lede.textContent = `时政、AI、体育各三条，全部附来源。每天早上 8 点更新，装到桌面后离线也能看上一期。`;
  }
  greetingAndDate();
  render();
}

applyTheme(store.get("sp-theme", matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
greetingAndDate();
updateNet();
render();
loadEdition();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () =>
    navigator.serviceWorker.register("sw.js").catch(() => {}));
}
