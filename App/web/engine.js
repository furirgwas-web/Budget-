/* Рушій бюджету для «Команд» і віджетів: той самий код програми, але без екрана.
   Замість браузера — заглушки: вони нічого не роблять і нічого не показують. */
(function(g){
  "use strict";
  g.window = g; g.self = g; g.globalThis = g;
  const nope = function(){}, A = ["forEach", "map", "filter", "some", "find", "every", "reduce", "indexOf", "includes", "slice", "push", "join", "concat"];
  const U = () => new Proxy(function(){}, {
    get(t, k){ if (k === Symbol.toPrimitive) return () => ""; if (k === Symbol.iterator) return function*(){}; if (k === "length" || k === "childElementCount") return 0; if (k === "toString" || k === "valueOf") return () => ""; if (k === "then" || k === "nodeType") return undefined;
      if (k === "firstChild" || k === "nextSibling" || k === "parentNode" || k === "firstElementChild" || k === "nextElementSibling" || k === "parentElement") return null; if (typeof k === "string" && A.includes(k)) return Array.prototype[k].bind([]); return U(); },
    set(){ return true; }, has(){ return true; }, deleteProperty(){ return true; }, apply(){ return U(); }, construct(){ return U(); } });
  const def = (k, v) => { try { if (g[k] === undefined) Object.defineProperty(g, k, { value: v, writable: true, configurable: true }); } catch(_){ } };
  def("document", U()); def("navigator", { language: "uk", userAgent: "engine", onLine: false }); def("location", { protocol: "engine:", href: "engine://budget/", origin: "engine://budget", pathname: "/", search: "", hash: "", hostname: "budget" });
  def("history", { replaceState: nope, pushState: nope }); def("localStorage", { getItem: () => null, setItem: nope, removeItem: nope }); def("sessionStorage", g.localStorage);
  def("matchMedia", () => ({ matches: false, addEventListener: nope, addListener: nope, removeEventListener: nope })); def("getComputedStyle", () => U());
  ["MutationObserver", "IntersectionObserver", "ResizeObserver"].forEach(k => def(k, function(){ this.observe = nope; this.disconnect = nope; this.unobserve = nope; this.takeRecords = () => []; }));
  ["addEventListener", "removeEventListener", "dispatchEvent", "scrollTo", "scrollBy", "alert", "clearTimeout", "clearInterval", "cancelAnimationFrame", "cancelIdleCallback", "queueMicrotask"].forEach(k => def(k, nope));
  ["setTimeout", "setInterval", "requestAnimationFrame", "requestIdleCallback"].forEach(k => def(k, () => 0));
  def("console", { log: nope, warn: nope, error: nope, info: nope, debug: nope }); def("performance", { now: () => Date.now() });
  ["Image", "Audio", "FileReader", "File", "Blob", "FormData", "AbortController", "CustomEvent", "Event", "Worker", "DOMParser", "XMLSerializer", "OffscreenCanvas", "Path2D", "Node", "Element", "HTMLElement", "NodeFilter"].forEach(k => def(k, U()));
  def("URLSearchParams", function(){ this.get = () => null; this.has = () => false; }); def("URL", { createObjectURL: () => "", revokeObjectURL: nope }); def("fetch", () => new Promise(nope)); def("devicePixelRatio", 1); def("innerWidth", 390); def("innerHeight", 844);
  def("atob", () => ""); def("btoa", () => ""); def("TextEncoder", function(){ this.encode = s => ({ length: String(s).length }); }); def("TextDecoder", function(){ this.decode = () => ""; });
})(typeof globalThis !== "undefined" ? globalThis : this);
(function(){
"use strict";

/* =====================================================================
   Hilfsfunktionen
   ===================================================================== */
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const clone = o => JSON.parse(JSON.stringify(o));
const canon = o => JSON.stringify(o, (k, v) => v && typeof v === "object" && !Array.isArray(v) ? Object.keys(v).sort().reduce((r, x) => (r[x] = v[x], r), {}) : v);
/* ---------- Мови: українська (основна в коді), Deutsch, English ----------
   Код і дані — українською; під час показу текст перекладається словником I18N (фраза → фраза, найдовші першими).
   Назви стандартних категорій — це дані: для нового бюджету створюються одразу потрібною мовою (I18N_NAMES). */
const I18N = window.I18N_EXT || { de:{}, en:{} };
const I18N_NAMES = {"Обов'язкові":{"de":"Fixkosten","en":"Fixed costs"},"Оренда":{"de":"Miete","en":"Rent"},"Комунальні послуги":{"de":"Nebenkosten","en":"Utilities"},"Інтернет і мобільний":{"de":"Internet & Handy","en":"Internet & phone"},"Страхування":{"de":"Versicherungen","en":"Insurance"},"Транспорт":{"de":"Mobilität","en":"Transport"},"Щоденні витрати":{"de":"Alltag","en":"Everyday"},"Продукти":{"de":"Lebensmittel","en":"Groceries"},"Кафе та доставка":{"de":"Café & Lieferdienst","en":"Cafés & delivery"},"Побутові товари":{"de":"Haushalt","en":"Household"},"Одяг":{"de":"Kleidung","en":"Clothing"},"Здоров'я та аптека":{"de":"Gesundheit & Apotheke","en":"Health & pharmacy"},"Нерегулярні витрати":{"de":"Unregelmäßige Ausgaben","en":"Irregular expenses"},"Подарунки":{"de":"Geschenke","en":"Gifts"},"Техніка та ремонт":{"de":"Technik & Reparaturen","en":"Tech & repairs"},"Річні платежі":{"de":"Jährliche Zahlungen","en":"Annual payments"},"Навчання":{"de":"Bildung","en":"Education"},"Онлайн-покупки":{"de":"Online-Shopping","en":"Online shopping"},"Посилки та пошта":{"de":"Pakete & Post","en":"Parcels & post"},"Комісії банку":{"de":"Bankgebühren","en":"Bank fees"},"Інше":{"de":"Sonstiges","en":"Other"},"Цілі та накопичення":{"de":"Ziele & Sparen","en":"Goals & savings"},"Подушка безпеки":{"de":"Notgroschen","en":"Emergency fund"},"Внесок на житло":{"de":"Eigenkapital Wohnung","en":"Home deposit"},"Відпустка":{"de":"Urlaub","en":"Vacation"},"Інвестиції":{"de":"Investitionen","en":"Investments"},"Задоволення":{"de":"Freizeit","en":"Fun"},"Розваги":{"de":"Unterhaltung","en":"Entertainment"},"Підписки":{"de":"Abos","en":"Subscriptions"},"Хобі":{"de":"Hobbys","en":"Hobbies"},"Мої категорії":{"de":"Meine Kategorien","en":"My categories"},"Обіди та перекуси":{"de":"Mittagessen & Snacks","en":"Lunch & snacks"},"Перекази рідним":{"de":"Geld an Familie","en":"Money to family"},"Донати":{"de":"Spenden","en":"Donations"},"Документи та держпослуги":{"de":"Dokumente & Behörden","en":"Documents & public services"},"Краса та догляд":{"de":"Schönheit & Pflege","en":"Beauty & care"},"Борги":{"de":"Schulden","en":"Debts"},"Погашення":{"de":"Tilgung","en":"Repayment"}};
const LANGS = { uk:"Українська", de:"Deutsch", en:"English" };
const detectLang = () => { const n = String(navigator.language || "uk").slice(0, 2).toLowerCase(); return n === "de" ? "de" : n === "uk" || n === "ru" ? "uk" : "en"; };
let LANG = (() => { try { const v = localStorage.getItem("budget-lang"); if (LANGS[v]) return v; if (localStorage.getItem("budget-app-v1")) return "uk"; } catch(_){} return detectLang(); })();
const LOC = () => LANG === "de" ? "de-DE" : LANG === "en" ? "en-GB" : "uk-UA";
const DEC = () => LANG === "en" ? "." : ",";
const lc = s => LANG === "uk" ? s.toLowerCase() : s;                    // назви місяців: укр. з малої, нім./англ. з великої
const dnum = n => LANG === "de" ? n + "." : n;                           // «1. Dezember»
const L = s => LANG === "uk" ? s : ((I18N[LANG] || {})[s] || (I18N_NAMES[s] || {})[LANG] || s);   // переклад однієї фрази
const nameL = s => LANG === "uk" ? s : ((I18N_NAMES[s] || {})[LANG] || s);
const PAY_RE = /^(Погашення|Tilgung|Repayment):\s*/;
const CYR = /[А-Яа-яЇїІіЄєҐґ]/;
let TR = null, DATA_TR = null;
function buildData(){              // назви, одержувачі й коментарі користувача — це дані: їх не перекладаємо
  DATA_TR = null; if (!TR || !S.meta) return;
  const set = new Set(), add = x => { if (x && x.length > 1 && CYR.test(x)) set.add(x); };
  S.meta.groups.forEach(g => { add(g.name); g.cats.forEach(c => { add(c.name); add(c.name.replace(PAY_RE, "")); }); });
  S.meta.accounts.forEach(a => add(a.name)); Object.keys(S.meta.payeeCat || {}).forEach(add);
  for (const k in S.tx) for (const t of S.tx[k]){ if (t.sys) continue; add(t.payee); add(t.memo); }
  (S.meta.sched || []).forEach(x => { add(x.payee); add(x.memo); });
  const m = new Map(); set.forEach(x => { let a = m.get(x[0]); if (!a) m.set(x[0], a = []); a.push(x); });
  m.forEach(a => a.sort((p, q) => q.length - p.length)); DATA_TR = m;
}
function buildTR(){
  TR = null; if (LANG === "uk") return;
  const d = I18N[LANG] || {}, m = new Map();
  for (const k in d){ const c = k[0]; let a = m.get(c); if (!a) m.set(c, a = []); a.push([k, d[k]]); }
  m.forEach(a => a.sort((x, y) => y[0].length - x[0].length)); TR = m;
}
const isW = ch => !!ch && /[\p{L}\p{N}]/u.test(ch);
function trText(s){
  if (!TR || !s || !CYR.test(s)) return s;
  let out = "", i = 0; const n = s.length;
  while (i < n){
    const c = s[i], cands = TR.get(c), dc = DATA_TR && DATA_TR.get(c);
    if (dc && !(isW(c) && isW(s[i - 1]))){
      let d0 = null; for (const d of dc) if (s.startsWith(d, i) && !(isW(d[d.length - 1]) && isW(s[i + d.length]))){ d0 = d; break; }
      let k0 = 0; if (d0 && cands) for (const kv of cands){ const k = kv[0]; if (k.length > d0.length && s.startsWith(k, i) && !(isW(k[k.length - 1]) && isW(s[i + k.length]))){ k0 = 1; break; } }
      if (d0 && !k0){ out += d0; i += d0.length; continue; }      // довша фраза інтерфейсу перемагає назву з даних
    }
    if (cands && !(isW(c) && isW(s[i - 1]))){
      let hit = null;
      for (const kv of cands){ const k = kv[0]; if (s.startsWith(k, i) && !(isW(k[k.length - 1]) && isW(s[i + k.length]))){ hit = kv; break; } }
      if (hit){ out += hit[1]; i += hit[0].length; continue; }
    }
    out += c; i++;
  }
  return out;
}
const ORIG = new WeakMap(), TR_ATTRS = ["placeholder", "aria-label", "title"];
const skipNode = n => { const p = n.parentNode; return !p || p.nodeName === "SCRIPT" || p.nodeName === "STYLE" || p.nodeName === "TEXTAREA" || (p.closest && p.closest("[data-noi18n]")); };
function trTextNode(n){ const v = n.nodeValue; if (!v || !CYR.test(v) || skipNode(n)) return; const t = trText(v); if (t !== v){ if (!ORIG.has(n)) ORIG.set(n, v); n.nodeValue = t; } }
function trAttrs(e){
  for (const a of TR_ATTRS){ const v = e.getAttribute(a); if (v && CYR.test(v)){ const t = trText(v); if (t !== v){ (e.__i18n = e.__i18n || {})[a] = e.__i18n[a] || v; e.setAttribute(a, t); } } }
}
function trTree(root){
  if (!TR || !root) return;
  if (root.nodeType === 3) return trTextNode(root);
  if (root.nodeType !== 1 || (root.closest && root.closest("[data-noi18n]"))) return;
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) trTextNode(n);
  trAttrs(root); root.querySelectorAll("[placeholder],[aria-label],[title]").forEach(trAttrs);
}
function untrTree(){                 // повернути оригінальний текст (перед зміною мови)
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) if (ORIG.has(n)){ n.nodeValue = ORIG.get(n); ORIG.delete(n); }
  document.querySelectorAll("[placeholder],[aria-label],[title]").forEach(e => { if (e.__i18n){ for (const a in e.__i18n) e.setAttribute(a, e.__i18n[a]); delete e.__i18n; } });
}
new MutationObserver(ms => { if (!TR) return; for (const m of ms){ if (m.type === "characterData") trTextNode(m.target); else if (m.type === "attributes") trAttrs(m.target); else m.addedNodes.forEach(trTree); } })
  .observe(document.documentElement, { subtree:true, childList:true, characterData:true, attributes:true, attributeFilter: TR_ATTRS });
let NF = new Intl.NumberFormat(LOC(), { minimumFractionDigits:2, maximumFractionDigits:2 });
let HIDE = false; try { HIDE = localStorage.getItem("budget-hide-amounts") === "1"; } catch(_){}   // «Приховати суми»: лише на цьому пристрої
const MASK = "•••";
const eur = c => HIDE ? MASK + "\u00a0€" : (c < 0 ? "−" : "") + NF.format(Math.abs(c || 0) / 100).replace(/[\u00a0\u202f ]/g, "\u00a0") + "\u00a0€";
let MONTHS = ["січень","лютий","березень","квітень","травень","червень","липень","серпень","вересень","жовтень","листопад","грудень"];
let MONTHS_GEN = ["січня","лютого","березня","квітня","травня","червня","липня","серпня","вересня","жовтня","листопада","грудня"];
let MONTHS_LOC = ["січні","лютому","березні","квітні","травні","червні","липні","серпні","вересні","жовтні","листопаді","грудні"];
let MSHORT = ["січ","лют","бер","кві","тра","чер","лип","сер","вер","жов","лис","гру"];
let WD = ["нд","пн","вт","ср","чт","пт","сб"];
const UK_DATES = [MONTHS, MONTHS_GEN, MONTHS_LOC, MSHORT, WD];
function setDateWords(){
  if (LANG === "uk"){ [MONTHS, MONTHS_GEN, MONTHS_LOC, MSHORT, WD] = UK_DATES; return; }
  const f = o => Array.from({ length:12 }, (_, i) => new Intl.DateTimeFormat(LOC(), o).format(new Date(2021, i, 15)));
  MONTHS = f({ month:"long" }); MONTHS_GEN = MONTHS.slice(); MONTHS_LOC = MONTHS.slice(); MSHORT = f({ month:"short" }).map(x => x.replace(".", ""));
  WD = Array.from({ length:7 }, (_, i) => new Intl.DateTimeFormat(LOC(), { weekday:"short" }).format(new Date(2021, 0, 3 + i)).replace(".", ""));
}
setDateWords(); buildTR(); document.documentElement.lang = LANG;
if (TR){ trTree(document.body); document.title = L("Мій бюджет"); }
// у версії-сайті переклади лежать окремим файлом i18n.js і вантажаться лише для німецької чи англійської
const dictReady = l => l === "uk" || !!(I18N[l] && Object.keys(I18N[l]).length);
let langLoading = null;
function ensureLang(l){
  if (dictReady(l)) return Promise.resolve(true);
  return langLoading || (langLoading = new Promise(res => {
    const sc = document.createElement("script"); sc.src = "i18n.js";
    sc.onload = () => { if (window.I18N_EXT) Object.assign(I18N, window.I18N_EXT); langLoading = null; res(dictReady(l)); };
    sc.onerror = () => { langLoading = null; res(false); };
    document.head.appendChild(sc);
  }));
}
function setLang(l){
  if (!LANGS[l] || l === LANG) return;
  if (!dictReady(l)){ ensureLang(l).then(okL => { if (!okL){ try { toast("Не вдалося завантажити переклад — перевірте інтернет"); } catch(_){} return; } setLang(l); if (S.meta) refresh(); else renderSetup(); }); return; }
  untrTree(); LANG = l; try { localStorage.setItem("budget-lang", l); } catch(_){}
  document.documentElement.lang = l; setDateWords(); buildTR();
  NF = new Intl.NumberFormat(LOC(), { minimumFractionDigits:2, maximumFractionDigits:2 });
  NF0 = new Intl.NumberFormat(LOC(), { maximumFractionDigits:0 }); NF1 = new Intl.NumberFormat(LOC(), { maximumFractionDigits:1 });
  document.title = L("Мій бюджет"); if (TR) trTree(document.body);
}
if (!dictReady(LANG)) ensureLang(LANG).then(okL => { if (!okL) return; buildTR(); document.title = L("Мій бюджет"); trTree(document.body); if (S.meta) refresh(); });
const pad2 = n => String(n).padStart(2, "0");
const todayStr = () => { const d = new Date(); return d.getFullYear() + "-" + pad2(d.getMonth()+1) + "-" + pad2(d.getDate()); };
const curMonth = () => todayStr().slice(0, 7);
const debtAcc = id => { const a = S.meta && S.meta.accounts.find(x => x.id === id); return !!(a && a.payCat && allCats().some(c => c.id === a.payCat)); };
const isUnc = t => !t.to && !t.cat && !t.sys && !debtAcc(t.acc);
/* Розділена транзакція: t.cat === "split", t.split = [{ cat, amt }] (суми з тим самим знаком, що й t.amt, разом = t.amt). */
const tparts = t => t.split && t.split.length ? t.split : [{ cat: t.cat, amt: t.amt }];
const hasCat = (t, id) => t.cat === id || !!(t.split && t.split.some(p => p.cat === id));
const catAmt = (t, id) => t.split ? t.split.reduce((a, p) => a + (p.cat === id ? p.amt : 0), 0) : (t.cat === id ? t.amt : 0);
const addMonth = (m, k) => { let y = +m.slice(0,4), mo = +m.slice(5,7) - 1 + k; y += Math.floor(mo / 12); mo = ((mo % 12) + 12) % 12; return y + "-" + pad2(mo + 1); };
const monthDiff = (a, b) => (+b.slice(0,4) - +a.slice(0,4)) * 12 + (+b.slice(5,7) - +a.slice(5,7));
const monthLabel = m => { const s = MONTHS[+m.slice(5,7)-1]; return s[0].toUpperCase() + s.slice(1) + " " + m.slice(0,4); };
const dayLabel = d => { const dt = new Date(d + "T12:00:00"); return dnum(dt.getDate()) + " " + MONTHS_GEN[dt.getMonth()] + (d.slice(0,4) !== todayStr().slice(0,4) ? " " + d.slice(0,4) : "") + ", " + WD[dt.getDay()]; };
function parseAmt(str){
  if (str == null) return NaN;
  let s = String(str).replace(/[\s€ ]/g, "").replace(/−/g, "-");
  if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^[+-]?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");      // «1.234» — розділювач тисяч
  else s = s.replace(/,/g, "");
  if (!/^[+-]?\d*\.?\d+$/.test(s) && !/^[+-]?\d+\.?$/.test(s)) return NaN;
  return Math.round(parseFloat(s) * 100);
}
const amtStr = c => c ? (c / 100).toFixed(2).replace(".", DEC()) : "";
const CUR = { EUR:"€", UAH:"₴", USD:"$", PLN:"zł", CHF:"CHF", GBP:"£", CZK:"Kč", HUF:"Ft", TRY:"₺" };
const fxStr = f => NF.format(Math.abs(f.amt) / 100).replace(/[\u00a0\u202f ]/g, "\u00a0") + "\u00a0" + (CUR[f.cur] || f.cur);
const rateStr = r => String(Math.round(r * 10000) / 10000).replace(".", ",");
/* Рахунки в іншій валюті (a.cur): у бюджеті все в євро, а t.fx тримає суму у валюті рахунку (для переказу — валютної сторони) */
const accCur = id => { const a = accById(id); return a && a.cur && a.cur !== "EUR" && CUR[a.cur] ? a.cur : null; };
const fxRate = cur => { const s = (S.meta.fx || {})[cur]; return s && s.rate > 0 ? s.rate : 0; };
const curStr = (c, cur) => HIDE ? MASK + " " + (CUR[cur] || cur) : (c < 0 ? "−" : "") + NF.format(Math.abs(c) / 100).replace(/[\u00a0\u202f ]/g, "\u00a0") + "\u00a0" + (CUR[cur] || cur);
function accNative(id, all){              // залишок у валюті рахунку; операції без курсу — за останнім відомим курсом
  const cur = accCur(id); if (!cur) return null;
  const today = todayStr(), r = fxRate(cur); let b = 0;
  for (const t of allTx()){
    if (t.hist || (!all && t.date > today)) continue;
    const v = t.acc === id ? t.amt : t.to === id ? -t.amt : 0; if (!v && !(t.acc === id || t.to === id)) continue;
    b += t.fx && t.fx.cur === cur ? (v < 0 ? -1 : 1) * Math.abs(t.fx.amt) : Math.round(v * r);
  }
  return b;
}
const curOptions = sel => Object.keys(CUR).map(k => '<option value="' + k + '"' + (k === sel ? " selected" : "") + '>' + CUR[k] + " " + k + '</option>').join("");
const parseRate = s => { const r = parseFloat(String(s || "").replace(/\s/g, "").replace(",", ".")); return r > 0 ? Math.round(r * 10000) / 10000 : 0; };
function setFx(cur, rate){ (S.meta.fx = S.meta.fx || {})[cur] = { rate, date: todayStr() }; markDirty("meta"); }
function rateBtn(btn, getCur, done){        // кнопка «Курс сьогодні»
  btn.onclick = async () => { const cur = getCur(); if (!cur || cur === "EUR") return; btn.disabled = true; btn.textContent = "…";
    try { const r = Math.round(await fetchRate(cur) * 10000) / 10000; done(r); toast("Курс: 1 € = " + rateStr(r) + " " + CUR[cur]); }
    catch(_){ toast("Не вдалося отримати курс — впишіть його вручну"); }
    finally { btn.disabled = false; btn.textContent = "Курс сьогодні"; } };
}
async function fetchRate(cur){                 // курс на сьогодні (за запитом користувача); без мережі — вписати вручну
  const ac = typeof AbortController === "function" ? new AbortController() : null; const tm = setTimeout(() => ac && ac.abort(), 7000);
  try { const r = await fetch("https://open.er-api.com/v6/latest/EUR", { cache:"no-store", signal: ac ? ac.signal : undefined }); const j = await r.json(); const v = j && j.rates && +j.rates[cur]; if (!(v > 0)) throw new Error("no rate"); return v; }
  finally { clearTimeout(tm); }
}
/* Поле суми: поки вводите «50», сірим дописується «,00 €»; після виходу з поля — «50,00». */
function amtGhost(inp){
  const gh = inp.parentNode.querySelector(".amt-gh"); if (!gh) return;
  const cv = amtGhost.cv || (amtGhost.cv = document.createElement("canvas").getContext("2d"));
  const fit = () => {
    const v = inp.value, cs = getComputedStyle(inp);
    const sym = inp.dataset.sym || "€";
    gh.textContent = !v ? "" : /[.,]\d{2,}$/.test(v) ? " " + sym : /[.,]\d$/.test(v) ? "0 " + sym : /[.,]$/.test(v) ? "00 " + sym : DEC() + "00 " + sym;
    gh.style.fontSize = cs.fontSize; gh.style.fontWeight = cs.fontWeight; gh.style.letterSpacing = cs.letterSpacing;
    if (!v){ inp.style.width = ""; return; }
    cv.font = cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
    const w = cv.measureText(v).width + (parseFloat(cs.letterSpacing) || 0) * v.length + (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0) + 4;
    inp.style.width = Math.ceil(w) + "px";
  };
  inp.addEventListener("input", fit); inp.refit = fit;
  inp.addEventListener("blur", () => { const c = parseAmt(inp.value); if (c > 0 && inp.value !== amtStr(c)){ inp.value = amtStr(c); fit(); } });
  requestAnimationFrame(fit); fit();
}
function toast(msg, action){
  const t = $("toast");
  if (undoPending && !undoPending.locked) undoPending.label = msg;
  if (!action && undoPending && !undoPending.silent){ const u = undoPending; action = { label:"Скасувати", fn: () => undoEntry(u) }; }
  t.textContent = "";
  const sp = document.createElement("span"); sp.textContent = msg; t.appendChild(sp);
  if (action){ const b = document.createElement("button"); b.textContent = action.label; b.onclick = () => { t.classList.remove("on"); action.fn(); }; t.appendChild(b); }
  t.classList.toggle("wbtn", !!action); t.classList.toggle("low", !sheetEl); t.classList.add("on");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("on"), action ? 7000 : 2600);
}
const dstr = d => d.getFullYear() + "-" + pad2(d.getMonth()+1) + "-" + pad2(d.getDate());
const addDays = (s, n) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return dstr(d); };
const daysIn = m => new Date(+m.slice(0,4), +m.slice(5,7), 0).getDate();
const monthEnd = m => m + "-" + String(daysIn(m)).padStart(2, "0");
/* ---------- Ціна в робочих годинах (типово вимкнено; вмикається в налаштуваннях) ----------
   Ставка за годину рахується для кожного місяця окремо: зарплата цього місяця / робочі години цього місяця
   (будні дні × годин на тиждень / 5). Зарплата — з вибраного джерела доходу або вписана вручну. */
const WK = { c:{},
  cfg: () => (S.meta && S.meta.work) || null,
  on: () => !!(WK.cfg() && WK.cfg().on),
  show: () => !!(WK.cfg() && WK.cfg().on && WK.cfg().show) && !HIDE };
function workDays(m){ const y = +m.slice(0, 4), mo = +m.slice(5, 7) - 1, n = daysIn(m); let d = 0; for (let i = 1; i <= n; i++){ const w = new Date(y, mo, i).getDay(); if (w && w !== 6) d++; } return d; }
const workHours = m => workDays(m) * ((WK.cfg() || {}).hpw || 40) / 5;
function incomeSources(){      // джерела доходу за пів року: ключ → { name, sum }
  const since = addMonth(curMonth(), -6), o = {};
  for (const t of allTx()) if (t.cat === "rta" && t.amt > 0 && !t.sys && t.date.slice(0, 7) >= since){ const k = merchKey(t) || normTxt(t.payee); if (!k) continue; const x = o[k] = o[k] || { name:t.payee || k, sum:0 }; x.sum += t.amt; }
  return o;
}
function workSalary(m){            // вписана для цього місяця сума має перевагу над усім іншим
  const w = WK.cfg(); if (!w) return 0;
  const ex = w.sal || {}; if (ex[m]) return ex[m];
  return workSalaryBase(m);
}
function workSalaryBase(m){        // без ручної суми саме цього місяця
  const w = WK.cfg(); if (!w) return 0;
  const ex = w.sal || {};
  if (w.src === "man"){ const ks = Object.keys(ex).filter(k => ex[k]).sort(), before = ks.filter(k => k < m);
    return before.length ? ex[before[before.length - 1]] : (w.salary || (ks.length ? ex[ks[0]] : 0)); }
  for (let k = 0; k < 4; k++){                // немає зарплати в цьому місяці (ще не прийшла) — беремо попередній
    const mm = addMonth(m, -k); let sum = 0;
    for (const t of allTx()) if (t.cat === "rta" && t.amt > 0 && !t.sys && incomeMonth(t) === mm && (!w.src || w.src === "all" || (merchKey(t) || normTxt(t.payee)) === w.src || merchKey(t).split(" ")[0] === w.src)) sum += t.amt;
    if (sum > 0) return sum;
  }
  return w.salary || 0;
}
function workRate(m){            // центів за годину
  if (WK.c[m] != null) return WK.c[m];
  const h = workHours(m), sal = workSalary(m);
  return WK.c[m] = h > 0 && sal > 0 ? sal / h : 0;
}
function workRateOf(m){          // місяць або кілька місяців (сумарна зарплата / сумарні години)
  if (!Array.isArray(m)) return workRate(m);
  let sal = 0, h = 0; m.forEach(x => { if (workRate(x)){ sal += workRate(x) * workHours(x); h += workHours(x); } }); return h ? sal / h : 0;
}
const hrs = h => String(Math.round(h * 10) / 10).replace(".", ",");
const workFormula = m => { const r = workRate(m); return r ? eur(workSalary(m)) + " ÷ " + hrs(workHours(m)) + " год (" + workDays(m) + " роб. дн. × " + String(Math.round(((WK.cfg() || {}).hpw || 40) / 5 * 100) / 100).replace(".", ",") + " год) ≈ " + eur(Math.round(r)) + " за годину" : ""; };
function workMonths(cents, m){     // скільки місяців роботи: [місяців дробом, повних місяців, решта робочих днів]
  const ms = Array.isArray(m) ? m : [m], sal = ms.reduce((a, x) => a + workSalary(x), 0) / ms.length, wd = ms.reduce((a, x) => a + workDays(x), 0) / ms.length;
  if (!sal) return null;
  const f = Math.abs(cents) / sal; let full = Math.floor(f), d = Math.round((f - full) * wd);
  if (d >= Math.round(wd)){ full++; d = 0; }
  return [f, full, d];
}
const monthsLabel = (full, d) => { const y = Math.floor(full / 12), mo = full % 12;
  return (y ? y.toLocaleString(LOC()) + " " + plural(y, "рік", "роки", "років") + " " : "") + (mo || !y ? mo + " міс." : "") + (d ? " " + d + " роб. " + plural(d, "день", "дні", "днів") : ""); };
const nf = (n, dg) => n.toLocaleString(LOC(), { minimumFractionDigits: dg || 0, maximumFractionDigits: dg || 0 });
function workStr(cents, m){
  const r = workRateOf(m); if (!r || !cents) return "";
  const min = Math.max(1, Math.round(Math.abs(cents) / r * 60)), hd = ((WK.cfg() || {}).hpw || 40) / 5;
  if (min < 60) return min + " хв";
  const h = Math.floor(min / 60), mm = min % 60, s = h + " год" + (mm && h < 10 ? " " + mm + " хв" : "");
  const M = workMonths(cents, m);
  if (M && M[0] >= 1) return monthsLabel(M[1], M[2]).trim() + " (" + nf(h) + " год)";        // від місячної зарплати й більше — у місяцях
  return min >= hd * 60 * 2 ? s + " (≈ " + String(Math.round(min / 60 / hd * 10) / 10).replace(".", ",") + " роб. дн.)" : s;
}
const wkTag = (cents, m, inline) => WK.show() && cents > 0 && workRateOf(m) ? (inline ? ' <small class="wk">⏱ ' : '<span class="wk">⏱ ') + workStr(cents, m) + (inline ? '</small>' : '</span>') : "";
function workCalc(){
  const m = curMonth();
  openSheet("Скільки годин роботи?", '<div class="txtop"><div class="amtw"><input class="amtin num" id="wcA" type="text" inputmode="decimal" placeholder="0,00 €" aria-label="Сума покупки"><span class="amt-gh"></span></div></div><div class="wc-out" id="wcO"></div>' +
    '<p class="muted wc-n" id="wcN"></p>', el => {
    const a = q(el,"#wcA"), o = q(el,"#wcO"), r = workRate(m); amtGhost(a);
    q(el,"#wcN").textContent = r ? MONTHS[+m.slice(5, 7) - 1] + ": " + workFormula(m) : "Не вистачає даних: вкажіть зарплату в налаштуваннях.";
    const upd = () => { const c = parseAmt(a.value) || 0, sal = workSalary(m);
      const M = c > 0 && r ? workMonths(c, m) : null, big = M && M[0] >= 1;
      o.innerHTML = c > 0 && r ? '<b>' + (big ? monthsLabel(M[1], M[2]).trim() : workStr(c, m)) + '</b><span>' + (big ? "≈ " + nf(Math.floor(c / r)) + " год вашої роботи · це " + (M[0] >= 12 ? nf(M[0] / 12, 1) + " × річна зарплата" : nf(M[0], 2) + " × місячна зарплата")
        : "вашої роботи" + (sal ? " · " + String(Math.round(c / sal * 1000) / 10).replace(".", ",") + " % місячної зарплати" : "")) + '</span>' : ""; };
    a.addEventListener("input", upd); setTimeout(() => { try { a.focus({ preventScroll:true }); } catch(_){ a.focus(); } }, 60);
  });
}
const clamp01 = x => Math.min(1, Math.max(0, x));
const shortDate = d => dnum(+d.slice(8,10)) + " " + MSHORT[+d.slice(5,7)-1] + (d.slice(0,4) !== todayStr().slice(0,4) && Math.abs(monthDiff(curMonth(), d.slice(0, 7))) > 4 ? " " + d.slice(0,4) : "");

/* =====================================================================
   Zustand
   ===================================================================== */
const S = { meta:null, tx:{}, tab:"acc", month:curMonth(), edit:false, collapsed:{}, accFilter:"", catFilter:"", search:"", txLimit:150 };
const ACC_TYPES = { checking:"Поточний", savings:"Ощадний", cash:"Готівка", credit:"Кредитна картка", debt:"Борг / розстрочка (Klarna, кредит)" };
const TEMPLATES = {
  std: [
    ["Обов'язкові", ["Оренда","Комунальні послуги","Інтернет і мобільний","Страхування","Транспорт"]],
    ["Щоденні витрати", ["Продукти","Кафе та доставка","Побутові товари","Одяг","Здоров'я та аптека"]],
    ["Нерегулярні витрати", ["Подарунки","Техніка та ремонт","Річні платежі","Навчання","Онлайн-покупки","Посилки та пошта","Комісії банку","Інше"]],
    ["Цілі та накопичення", ["Подушка безпеки","Внесок на житло","Відпустка","Інвестиції"]],
    ["Задоволення", ["Розваги","Підписки","Хобі"]]
  ],
  empty: [["Мої категорії", ["Продукти","Оренда"]]]
};
function newMeta(tpl){
  return { v:1, mig:3, accounts:[], assigned:{}, payeeCat:{}, sched:[],
    lang: LANG, groups: TEMPLATES[tpl].map(([g, cs]) => ({ id:rid(), name:nameL(g), cats: cs.map(n => ({ id:rid(), name:nameL(n), icon:catIcon({ name:n }) })) })) };
}
function normMeta(m){
  m.accounts = m.accounts || []; m.groups = m.groups || []; m.assigned = m.assigned || {}; m.payeeCat = m.payeeCat || {}; m.sched = m.sched || [];
  m.groups.forEach(g => g.cats = g.cats || []);
  delete m.look; delete m.theme;       // дизайн тепер один
  return m;
}
const allCats = () => S.meta.groups.flatMap(g => g.cats);
const catById = id => allCats().find(c => c.id === id);
const accById = id => S.meta.accounts.find(a => a.id === id);
const allTx = () => Object.values(S.tx).flat();
/* Початок бюджету: перший стартовий баланс (або перша операція). Раніші операції з виписки — «історія» (t.hist):
   вони є у звітах і списку, але не змінюють ні залишки рахунків, ні бюджет — стартовий баланс уже містить їх. */
function budgetStartDate(){
  let d = ""; for (const t of allTx()) if (t.sys === "start" && !t.hist && (!d || t.date < d)) d = t.date;
  if (!d) for (const t of allTx()) if (!t.hist && (!d || t.date < d)) d = t.date;
  return d;
}
const budgetStart = () => (budgetStartDate() || todayStr()).slice(0, 7);
/* Зарплата, що приходить наприкінці місяця, — гроші на наступний місяць: з дня S.meta.incNext (напр. 20) дохід рахується наступним місяцем */
const incomeMonth = t => { const d = S.meta && S.meta.incNext, m = t.date.slice(0, 7); return d && t.cat === "rta" && t.amt > 0 && !t.sys && +t.date.slice(8, 10) >= d ? addMonth(m, 1) : m; };
function findTx(id){ for (const k in S.tx){ const i = S.tx[k].findIndex(t => t.id === id); if (i >= 0) return { k, i, t:S.tx[k][i] }; } return null; }
function putTx(t){
  const old = findTx(t.id);
  if (old){ S.tx[old.k].splice(old.i, 1); markDirty(old.k); }
  const k = t.date.slice(0, 7); (S.tx[k] = S.tx[k] || []).push(t); markDirty(k);
  if (t.payee && t.cat && t.cat !== "split" && !t.to) { S.meta.payeeCat[t.payee] = t.cat; markDirty("meta"); }
}
function delTx(id){ const f = findTx(id); if (f){ S.tx[f.k].splice(f.i, 1); markDirty(f.k); } }
function setAssigned(m, catId, cents){
  const a = S.meta.assigned[m] = S.meta.assigned[m] || {};
  if (cents) a[catId] = cents; else delete a[catId];
  if (!Object.keys(a).length) delete S.meta.assigned[m];
  markDirty("meta");
}

/* ---------- Regelmäßige Buchungen ---------- */
const FREQ = { weekly:"Щотижня", biweekly:"Кожні 2 тижні", monthly:"Щомісяця", quarterly:"Щокварталу", yearly:"Щороку" };
/* Майбутні платежі з регулярних (ще не записані): потрібні для плану й «з плановими» — до кінця наступного місяця */
function schedVirtual(end){
  const today = todayStr(), out = [];
  for (const s of S.meta.sched){
    if (!s.next || !FREQ[s.freq]) continue;
    const o = Object.assign({}, s); let d = s.next, g = 0;
    while (d <= end && g++ < 120){ if (s.until && d > s.until) break; if (d > today) out.push({ id:"v:" + s.id + ":" + d, date:d, amt:s.amt, acc:s.acc, to:s.to || null, cat:s.cat, payee:s.payee || "", virt:true }); o.next = d; d = schedNext(o); }
  }
  return out;
}
function schedNext(s){
  if (s.freq === "weekly") return addDays(s.next, 7);
  if (s.freq === "biweekly") return addDays(s.next, 14);
  const k = s.freq === "yearly" ? 12 : s.freq === "quarterly" ? 3 : 1;
  const m = addMonth(s.next.slice(0, 7), k);
  return m + "-" + pad2(Math.min(s.day || +s.next.slice(8, 10), daysIn(m)));
}
/* Fällige Buchungen eintragen. Feste IDs (Plan + Datum) verhindern Dubletten, wenn zwei Geräte gleichzeitig buchen. */
function runScheduled(){
  const list = S.meta && S.meta.sched; if (!list || !list.length) return 0;
  const today = todayStr(), done = []; let n = 0, changed = false;
  passive = true;
  try {
    for (const s of list){
      if (!s.next || !FREQ[s.freq]) continue;
      if (s.until && s.next > s.until){ done.push(s.id); changed = true; continue; }   // регулярний платіж закінчився
      for (let guard = 0; s.next <= today && guard < 60; guard++){
        if (s.until && s.next > s.until){ done.push(s.id); changed = true; break; }
        if (accById(s.acc) && (!s.to || accById(s.to))){
          const id = "s" + s.id + s.next.replace(/-/g, "");
          if (!findTx(id)){
            const dest = s.to ? accById(s.to) : null, debt = dest && dest.payCat && catById(dest.payCat) ? dest : null;
            let amt = s.amt, last = false;
            if (debt){                                 // Rate an ein Schuldenkonto: nie mehr als die Restschuld, danach endet der Plan
              const owed = Math.max(0, -accBalance(debt.id));
              if (owed <= 0){ done.push(s.id); changed = true; break; }
              if (-amt >= owed){ amt = -owed; last = true; }
            }
            const t = { id, ts:Date.now(), date:s.next, amt, acc:s.acc, cat:s.to ? null : (s.cat || null), payee:s.to ? "" : (s.payee || ""), memo:s.memo || "", sched:s.id };
            if (s.to) t.to = s.to;
            putTx(t); n++;
            if (debt) coverDebtPayment(t);
            if (last){ done.push(s.id); changed = true; break; }
          }
        }
        s.next = schedNext(s); changed = true;
      }
    }
    if (done.length) S.meta.sched = S.meta.sched.filter(s => !done.includes(s.id));
    if (changed) markDirty("meta");
  } finally { passive = false; }
  return n;
}
/* Zahlung an ein Schuldenkonto: reicht das Zurückgelegte nicht, wird der Rest aus „Bereit zum Zuweisen“ zugewiesen */
function coverDebtPayment(t){
  const d = accById(t.to); if (!d || !d.payCat || !catById(d.payCat)) return 0;
  const m = t.date.slice(0, 7), p = compute(m).per[d.payCat];
  if (p.available >= 0) return 0;
  setAssigned(m, d.payCat, p.assigned - p.available);
  return -p.available;
}

/* =====================================================================
   Budget-Rechnung (Methode: jeder Euro bekommt eine Aufgabe)
   - Verfügbar = positiver Übertrag + Zugewiesen + Aktivität
   - Überzogene Kategorien werden im Folgemonat auf 0 gesetzt, der Betrag
     wird von „Готово до розподілу“ abgezogen
   - Zuweisungen in künftigen Monaten mindern das aktuelle „Готово“
   ===================================================================== */
function compute(view){
  const catsAll = allCats(), cats = catsAll.map(c => c.id);
  // Schuldenkonten (Klarna, Kredit, Kreditkarte): Konto -> Tilgungskategorie
  const payOf = {};
  S.meta.accounts.forEach(a => { if (a.payCat && cats.includes(a.payCat)) payOf[a.id] = a.payCat; });
  const inc = {}, act = {}, real = {}, owed = {}, paid = {}, paidNow = {}, nowM = curMonth(), skip = {}, horizon = addMonth(nowM, 1), todayD = todayStr();
  const addAct = (m, c, v) => { const o = act[m] = act[m] || {}; o[c] = (o[c] || 0) + v; };
  let minM = view;
  for (const t of allTx()){
    if (t.hist) continue;
    const m = t.date.slice(0, 7);
    if (m < minM) minM = m;
    const pa = payOf[t.acc], pt = t.to ? payOf[t.to] : null;
    if (m <= view){ if (pa) owed[t.acc] = (owed[t.acc] || 0) - t.amt; if (pt) owed[t.to] = (owed[t.to] || 0) + t.amt; }
    if (pt && m === view) paid[t.to] = (paid[t.to] || 0) - t.amt;
    if (pt && m === nowM) paidNow[t.to] = (paidNow[t.to] || 0) - t.amt;
    if (t.to){                                   // Überweisung: Zahlung an ein Schuldenkonto kommt aus dessen Tilgungskategorie
      if (pa) addAct(m, pa, -t.amt);
      if (pt) addAct(m, pt, t.amt);
      continue;
    }
    if (pa){                                     // Kauf auf Pump: Geld wandert aus der Kategorie in die Tilgungskategorie
      if (!t.cat) continue;                      // Anfangsschuld / Korrektur: nur die Schuld ändert sich
      addAct(m, pa, -t.amt);
    }
    if (t.cat === "rta"){ const im = incomeMonth(t);
      if (t.amt > 0 && !t.sys && t.date > todayD && im > horizon){ skip[im] = (skip[im] || 0) + t.amt; continue; }   // запланований дохід далі ніж на наступний місяць у бюджет ще не йде
      inc[im] = (inc[im] || 0) + t.amt; if (!t.sys && !pa) real[im] = (real[im] || 0) + t.amt; }
    else if (t.split) t.split.forEach(x => addAct(m, x.cat, x.amt));
    else if (t.cat) addAct(m, t.cat, t.amt);
    else if (!pa && !t.sys) inc[m] = (inc[m] || 0) + t.amt;   // ohne Kategorie: mindert «Готово до розподілу», bis sie zugeordnet ist
  }
  for (const m in S.meta.assigned) if (m < minM) minM = m;
  let rta = 0, over = 0; const carry = {};
  let per = {};
  for (const t of schedVirtual(planEnd())){ if (t.cat !== "rta" || t.amt <= 0 || t.to) continue; const im = incomeMonth(t); if (im > horizon) continue;   // регулярний дохід, ще не записаний
    inc[im] = (inc[im] || 0) + t.amt; real[im] = (real[im] || 0) + t.amt; }
  for (let m = minM; m <= view; m = addMonth(m, 1)){
    const asg = S.meta.assigned[m] || {};
    let asgSum = 0; for (const k in asg) asgSum += asg[k];
    rta += (inc[m] || 0) - asgSum - over;
    over = 0; per = {};
    for (const c of cats){
      const start = Math.max(0, carry[c] || 0), a = asg[c] || 0, ac = (act[m] || {})[c] || 0, av = start + a + ac;
      per[c] = { start, assigned:a, activity:ac, available:av };
      carry[c] = av; if (av < 0) over += -av;
    }
  }
  let fut = 0;
  for (const m in S.meta.assigned) if (m > view) for (const k in S.meta.assigned[m]) fut += S.meta.assigned[m][k];
  for (const c of cats) if (!per[c]) per[c] = { start:0, assigned:0, activity:0, available:0 };
  // Zielberechnung
  for (const c of catsAll){
    const p = per[c.id], tg = c.target; p.need = 0; p.under = 0; p.prog = null;
    if (c.pay){
      const o = Math.max(0, owed[c.pay] || 0); p.debt = o; p.paid = paid[c.pay] || 0;
      if (view > nowM && o > 0){                 // Zukunft: Restschuld laut Plan statt heutiger Schuld
        const sd = debtSched(c.pay), K = { weekly:52/12, biweekly:26/12, monthly:1, quarterly:1/3, yearly:1/12 };
        const plan = sd ? Math.max(1, Math.round(-sd.amt * (K[sd.freq] || 1))) : tg && tg.type === "monthly" && tg.amt ? tg.amt : tg && tg.type === "date" && tg.month ? Math.ceil(o / Math.max(1, monthDiff(tg.from > nowM ? tg.from : nowM, tg.month) + 1)) : 0;
        if (plan){
          let left = o, used = 0;
          const fr = !sd && tg && tg.from || "";    // перший платіж пізніше (напр. наступного місяця)
          for (let k = nowM; k < view && left > 0; k = addMonth(k, 1)){
            const pay = sd ? (k >= sd.next.slice(0, 7) ? plan : 0) : k < fr ? 0 : k === nowM ? Math.max(0, plan - (paidNow[c.pay] || 0)) : plan;
            const w = Math.min(left, pay); left -= w; used += w;
            if (left <= Math.max(5, Math.round(plan * .02))) left = 0;
          }
          p.debt = left; p.projected = true; p.have = Math.max(0, p.start - used);      // have — уже відкладено й лишиться після платежів до цього місяця
          if (left <= 0){ p.planDone = true; continue; }
          if (fr && view < fr){ p.prog = null; continue; }
          p.need = Math.max(0, (tg && tg.type === "date" && tg.month ? Math.ceil(left / Math.max(1, monthDiff(view, tg.month) + 1)) : Math.min(plan, left)) - p.have);
          p.under = Math.max(0, p.need - p.assigned);
          p.prog = p.need ? clamp01(p.assigned / p.need) : 1;
          continue;
        }
      }
      const uncovered = Math.max(0, o - (p.available - p.assigned));
      if (tg && tg.from && view < tg.from && !debtSched(c.pay)){ p.prog = o > 0 ? clamp01(p.available / o) : null; continue; }   // платежі ще не почались
      if (tg && tg.type === "monthly" && tg.amt) p.need = Math.min(tg.amt, uncovered);
      else if (tg && tg.type === "date") p.need = Math.ceil(uncovered / Math.max(1, monthDiff(view, tg.month || view) + 1));
      p.under = Math.max(0, p.need - p.assigned);
      p.prog = o > 0 ? clamp01(p.available / o) : null;
      continue;
    }
    if (!tg || !tg.amt) continue;
    if (tg.type === "monthly"){
      p.need = tg.refill ? Math.max(0, tg.amt - p.start) : tg.amt;
      p.under = Math.max(0, p.need - p.assigned);
      p.prog = clamp01((tg.refill ? p.start + p.assigned : p.assigned) / tg.amt);
    } else if (tg.type === "date"){
      let due = tg.month || view;
      if (tg.repeat) while (due < view) due = addMonth(due, repN(tg));
      p.due = due; p.prog = clamp01(p.available / tg.amt);
      if (due < view){ p.expired = true; continue; }
      p.need = Math.max(0, Math.ceil((tg.amt - p.start) / (monthDiff(view, due) + 1)));
      p.under = Math.max(0, p.need - p.assigned);
    } else if (tg.type === "balance"){
      p.prog = clamp01(p.available / tg.amt);
    }
  }
  const income = real[view] || 0;
  // план на наступні місяці спершу покриває дохід тих місяців (уже отриманий або запланований); з теперішніх грошей береться лише решта
  let futInc = 0; for (const m in inc) if (m > view) futInc += inc[m];
  const futNet = Math.max(0, fut - Math.max(0, futInc));
  let asgV = 0; for (const k in (S.meta.assigned[view] || {})) asgV += S.meta.assigned[view][k];
  return { per, rta: rta - futNet - over, over, income, minM, owed, skipped: skip[view] || 0, fut, futInc, futNet, incAll: inc[view] || 0, asgV };   // over: schon ausgegeben, also nicht mehr verfügbar
}
/* Рідкісні платежі: як часто повторюється ціль «до дати» (раніше було лише «щороку» = true) */
const repN = tg => tg.repeat === true ? 12 : +tg.repeat || 12;
const RARE = { quarterly:3, yearly:12 };             // раз на квартал чи рік: щомісяця відкладати частку
const rareOf = id => S.meta.sched.find(s => s.cat === id && !s.to && s.amt < 0 && RARE[s.freq] && s.next);
const REP_L = { 3:"щокварталу", 6:"раз на пів року", 12:"щороку" };
const planEnd = () => { const m = addMonth(curMonth(), 1); return m + "-" + pad2(daysIn(m)); };   // «з плановими» — лише до кінця наступного місяця
function cashNow(){              // гроші на рахунках (без боргів): [сьогодні, разом із запланованими до кінця наступного місяця]
  let now = 0, fut = 0; S.meta.accounts.forEach(a => { if (a.payCat && catById(a.payCat)) return; const b = accBalance(a.id); now += b; fut += b; });
  const today = todayStr(), end = planEnd(), cash = new Set(S.meta.accounts.filter(a => !(a.payCat && catById(a.payCat))).map(a => a.id));
  for (const t of allTx().concat(schedVirtual(end))){ if (t.hist || t.date <= today || t.date > end) continue; if (cash.has(t.acc)) fut += t.amt; if (t.to && cash.has(t.to)) fut -= t.amt; }
  return [now, fut];
}
/* ---------- Сьогодні можна витратити ----------
   Вільні гроші = «Готово до розподілу» + залишки категорій «на життя», поділені на дні до кінця місяця.
   Гроші на борги, обов’язкові платежі й цілі не чіпаються, ще не отриманий дохід — теж. Це не прогноз, а арифметика з реальних залишків. */
const BILL_RE = /оренд|квартплат|комун|інтернет|мобіл|телефон|страх|річн|податк|кредит|rent|miete|nebenkost|strom|handy|versicher|insur|utilit|phone|rundfunk|jährlich|annual|yearly/i;
const GOAL_RE = /ціл|накопич|заощад|подушк|внесок|відпустк|інвест|резерв|spar|ziel|rücklage|notgroschen|anlage|urlaub|invest|goal|saving|emergency|vacation|down payment/i;
/* Категорія, з якої платять борги поза списком («Борги», «Кредит», «Schulden»): у звітах це борги, а не життя */
const DEBT_NAME = /^(борг|кредит|розстроч|позик|schuld|kredit|raten|darlehen|debt|loan|credit)/i;
const debtCat = c => !!c && (!!c.pay || (c.life !== true && DEBT_NAME.test(String(c.name || "").trim())));
let kindC = null;                          // кеш на одне оновлення екрана
function catKinds(){                       // debt — борг, bill — обов’язкове, goal — ціль, life — на життя
  if (kindC) return kindC;
  const K = {}, since = addMonth(curMonth(), -3) + "-01", cnt = {}, sum = {};
  for (const t of allTx()){
    if (t.date < since || t.to || t.sys || !t.cat || t.cat === "rta" || t.amt >= 0) continue;
    const m = t.date.slice(0, 7); tparts(t).forEach(x => { cnt[x.cat] = (cnt[x.cat] || 0) + 1; const o = sum[x.cat] = sum[x.cat] || {}; o[m] = (o[m] || 0) - x.amt; });
  }
  const sch = new Set(S.meta.sched.filter(s => !s.to && s.amt < 0 && s.cat && s.next && FREQ[s.freq]).map(s => s.cat));
  const steady = id => { const v = Object.values(sum[id] || {}); if (v.length < 2 || cnt[id] > v.length * 1.5) return false; v.sort((a, b) => a - b); const md = v[Math.floor((v.length - 1) / 2)], off = v.filter(x => Math.abs(x - md) > md * .35).length; return md > 0 && off <= (v.length > 2 ? 1 : 0); };   // один схожий платіж щомісяця
  S.meta.groups.forEach(g => g.cats.forEach(c => { const tg = c.target || {};
    K[c.id] = c.pay ? "debt" : c.life === true ? "life" : c.life === false ? "bill" : tg.amt && (tg.type === "date" || tg.type === "balance") ? (tg.repeat ? "bill" : "goal")
      : c.must || sch.has(c.id) || debtCat(c) ? "bill" : GOAL_RE.test(c.name) || GOAL_RE.test(g.name) ? "goal" : BILL_RE.test(c.name) || steady(c.id) ? "bill" : "life"; }));
  return kindC = K;
}
function todayFree(){
  const m = curMonth(), today = todayStr(), end = monthEnd(m), C = compute(m), K = catKinds(), cash = new Set(S.meta.accounts.filter(a => !debtAcc(a.id)).map(a => a.id));
  const R = { m, days: daysIn(m) - +today.slice(8, 10) + 1, cash: cashNow()[0], futNet: C.futNet, life: 0, debt: 0, bill: 0, goal: 0, inc: 0, early: 0, out: 0, spent: 0, incDate: "" };
  allCats().forEach(c => { const a = Math.max(0, C.per[c.id].available); if (a) R[K[c.id] === "life" && c.hidden ? "goal" : K[c.id]] += a; });
  for (const t of allTx().concat(schedVirtual(end))){
    if (t.hist) continue;
    if (t.cat === "rta" && t.amt > 0 && !t.sys){                                     // дохід: ще не отриманий або вже отриманий на наступний місяць
      if (!cash.has(t.acc)) continue; const im = incomeMonth(t);
      if (t.date > today && im === m){ R.inc += t.amt; if (!R.incDate || t.date < R.incDate) R.incDate = t.date; } else if (t.date <= today && im > m) R.early += t.amt;
      continue;
    }
    if (t.virt) continue;                                                             // регулярні витрати вже відкладено в категоріях
    if (t.date > today && t.date <= end) R.out -= (cash.has(t.acc) ? t.amt : 0) - (t.to && cash.has(t.to) ? t.amt : 0);
    if (t.date === today && !t.to && !t.sys && t.amt) tparts(t).forEach(x => { if (x.cat ? K[x.cat] === "life" : !debtAcc(t.acc)) R.spent -= x.amt; });
  }
  R.spent = Math.max(0, R.spent); R.total = C.rta + R.life;
  R.norm = Math.max(0, Math.floor((R.total + R.spent) / R.days));                     // денна норма разом із сьогоднішнім днем
  const left = Math.min(R.norm, Math.max(0, R.total - R.inc + R.spent)) - R.spent;
  R.left = Math.max(0, left); R.next = R.days > 1 ? Math.max(0, Math.floor(R.total / (R.days - 1))) : 0;
  const M = v => HIDE ? MASK + " €" : eur(v), dd = n => n + " " + plural(n, "день", "дні", "днів"), more = LANG === "en" ? dd(R.days) + " left" : "ще " + dd(R.days);
  R.sub = R.total <= 0 ? "вільних грошей немає" : R.total - R.inc + R.spent <= 0 && R.incDate ? "гроші будуть " + shortDate(R.incDate)
    : R.spent && !R.left ? "сьогодні вже " + M(R.spent) + (R.next ? " · завтра ≈ " + M(R.next) : "") : R.spent ? "сьогодні вже " + M(R.spent) + " · " + more : M(R.total) + " вільні · " + more;
  return R;
}
function freeSheet(){
  const F = todayFree(), K = catKinds(), end = shortDate(monthEnd(F.m)), nx = lc(MONTHS[+addMonth(F.m, 1).slice(5, 7) - 1]);
  const row = (t, v, sub, cls) => !v && !cls ? "" : '<div class="rw-r' + (cls ? " " + cls : "") + '"><span>' + t + (sub ? '<small>' + sub + '</small>' : "") + '</span><b class="num">' + (v < 0 ? "−" : "") + eur(Math.abs(v)) + '</b></div>';
  const idle = idleCats(compute(F.m)), pick = allCats().filter(c => !c.hidden && !idle.has(c.id) && (K[c.id] === "life" || K[c.id] === "bill"));
  openSheet("Скільки можна витратити", '<div class="card fr-top"><small>Сьогодні</small><b class="num">' + eur(F.left) + '</b><span>' + F.sub + '</span></div>' +
    '<h3 class="lh">Як пораховано</h3><div class="card rw">' + row("На рахунках зараз", F.cash, "", "z") + row("Дохід, який ще прийде цього місяця", F.inc) + row("Уже прийшло на наступний місяць", -F.early) + row("Записані наперед платежі", -F.out, L("до") + " " + end) +
      row("Відкладено на борги", -F.debt) + row("Відкладено на обов’язкове", -F.bill) + row("Відкладено на цілі", -F.goal) + row(L("План на") + " " + nx + " " + L("понад його дохід"), -F.futNet) +
      row("<b>" + L("Вільно до") + " " + end + "</b>", F.total, "", "tot") + '</div>' +
    (F.total > 0 ? '<p class="muted rw-p">' + eur(F.total + F.spent) + ' ÷ ' + F.days + ' ' + plural(F.days, "день", "дні", "днів") + ' = ' + eur(F.norm) + ' ' + L("на день") + (F.spent ? ', ' + L("сьогодні вже витрачено") + ' ' + eur(F.spent) : "") + '.</p>' : '<p class="muted rw-p">' + L("Усі гроші вже мають призначення: борги, обов’язкові платежі або план.") + '</p>') +
    (pick.length ? '<h3 class="lh">Гроші на життя</h3><p class="muted" style="font-size:13.5px;margin:-2px 6px 10px">Позначені категорії можна витрачати щодня. Решту програма береже для обов’язкових платежів. Торкніться, щоб змінити.</p><div class="qrow" id="frK">' +
      pick.map(c => '<button type="button" data-id="' + c.id + '" class="' + (K[c.id] === "life" ? "on" : "") + '" aria-pressed="' + (K[c.id] === "life") + '" data-noi18n>' + esc(catIcon(c) + " " + c.name) + '</button>').join("") + '</div>' : ""), el => {
    if (q(el, "#frK")) q(el, "#frK").onclick = e => { const b = e.target.closest("[data-id]"); if (!b) return; const c = catById(b.dataset.id); c.life = K[c.id] !== "life"; markDirty("meta"); note((c.life ? "На життя: " : "Обов’язкове: ") + c.name); const y = el.scrollTop; refresh(); freeSheet(); const n = document.querySelector(".sheet"); if (n){ n.style.animation = "none"; n.scrollTop = y; } };
  });
}
/* ---------- Покрити перевитрату: одним дотиком взяти гроші там, де вони є ---------- */
function coverHtml(catId){
  const C = compute(S.month), need = -C.per[catId].available, K = catKinds(), ord = { life: 0, goal: 1, bill: 2 }; if (need <= 0) return "";
  const src = allCats().filter(c => !c.hidden && !c.pay && c.id !== catId && C.per[c.id].available > 0).sort((a, b) => ord[K[a.id]] - ord[K[b.id]] || C.per[b.id].available - C.per[a.id].available).slice(0, 5);
  return '<div class="card cov"><b>' + L("Не вистачає") + ' <span class="num">' + eur(need) + '</span></b><small>' + (C.rta >= 0 || src.length ? "Звідки взяти? Один дотик — і готово." : "Вільних грошей зараз немає: покрийте, коли прийде дохід.") + '</small>' +
    (C.rta >= 0 ? '<button type="button" class="cov-r" data-src="rta"><span>💰 ' + L("Вільні гроші") + '</span><small>' + L("лишиться") + ' <span class="num">' + eur(C.rta) + '</span></small></button>' : "") +
    src.map(c => { const a = C.per[c.id].available; return '<button type="button" class="cov-r" data-src="' + c.id + '"><span data-noi18n>' + esc(catIcon(c) + " " + c.name) + '</span><small>' + (a < need ? L("лише") + ' <span class="num">' + eur(a) + '</span>' : L("лишиться") + ' <span class="num">' + eur(a - need) + '</span>') + '</small></button>'; }).join("") + '</div>';
}
function coverFrom(catId, src){
  const C = compute(S.month), c = catById(catId), need = c ? -C.per[catId].available : 0; if (need <= 0) return;
  const take = src === "rta" ? need : Math.min(need, C.per[src].available), get = id => (S.meta.assigned[S.month] || {})[id] || 0; if (take <= 0) return;
  if (src !== "rta") setAssigned(S.month, src, get(src) - take);
  setAssigned(S.month, catId, get(catId) + take);
  note("Покрито " + eur(take) + ": " + (src === "rta" ? "Готово до розподілу" : catById(src).name) + " → " + c.name); haptic(); closeSheet(); refresh();
  toast(take < need ? "Покрито " + eur(take) + ", ще бракує " + eur(need - take) : "Перевитрату покрито");
}
const bindCover = (el, catId) => el.querySelectorAll(".cov-r").forEach(b => b.onclick = () => coverFrom(catId, b.dataset.src));
function coverSheet(catId){ const c = catById(catId), h = c && coverHtml(catId); if (!h) return c && catSheet(catId); openSheet(catIcon(c) + " " + c.name, h, el => bindCover(el, catId)); }
function heroStats(C){
  const [now, fut] = cashNow(), M = v => HIDE ? MASK + " €" : eur(v), cur = S.month === curMonth(), F = cur ? todayFree() : null;
  const inCats = cur ? 0 : allCats().reduce((a, c) => a + (c.pay || c.hidden ? 0 : Math.max(0, C.per[c.id].available)), 0);
  const row = (act, lab, sub, val, cls) => '<button type="button" class="hs' + (cls || "") + '" data-act="' + act + '"><span>' + lab + '<small>' + sub + '</small></span><b class="num">' + val + '</b>' + IC.chev + '</button>';
  return '<div class="hero-st">' + (cur ? row("free", "Сьогодні можна витратити", F.sub, M(F.left), " hs-day") : row("rtaWhy", "Лежить у категоріях", "без грошей на борги", M(inCats))) +
    row("goAcc", "На рахунках зараз", fut !== now ? M(fut) + " з плановими до " + shortDate(planEnd()) : "без боргів", M(now), now < 0 ? " neg" : "") + '</div>';
}
function a2hsTip(){                // Safari стирає дані сайтів, які не додано на початковий екран
  if (store.kind !== "local" || NATIVE) return "";
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), sa = navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  let off = false; try { off = !!localStorage.getItem("budget-a2hs"); } catch(_){}
  if (!ios || sa || off) return "";
  return '<div class="tip"><div class="tt"><b>Додайте програму на початковий екран.</b> Safari може стерти дані сайту, який довго не відкривали. Натисніть «Поділитися» → «На початковий екран» — тоді дані надійно зберігаються, а бюджет відкривається як звичайний застосунок.</div>' +
    '<div class="tb"><button class="btn sec small" data-act="a2hsHide">Зрозуміло</button></div></div>';
}
function accBalance(id, all){            // залишок на сьогодні; all = разом з майбутніми операціями
  const today = todayStr(); let b = 0;
  for (const t of allTx()){ if (t.hist || (!all && t.date > today)) continue; if (t.acc === id) b += t.amt; if (t.to === id) b -= t.amt; }
  return b;
}
function futureOf(id){                    // майбутні операції рахунку: сума й найближча дата
  const today = todayStr(); let sum = 0, next = null;
  const end = planEnd();
  for (const t of allTx().concat(schedVirtual(end))){ if (t.hist || t.date <= today || t.date > end) continue; const v = (t.acc === id ? t.amt : 0) - (t.to === id ? t.amt : 0); if (v){ sum += v; if (!next || t.date < next) next = t.date; } }
  return sum ? { sum, next } : null;
}

/* =====================================================================
   Speicher: Claude-db (privat pro Nutzer) mit Fallback localStorage
   ===================================================================== */
const LS_KEY = "budget-app-v1", APP_VER = "2026-12-30.2";
const store = { kind:null, metaRef:null, txCol:null };
const dirty = new Set(); let saveTimer = null, saving = false, fatal = false;
/* ---------- Rückgängig / Wiederholen ----------
   Alle Änderungen einer Benutzeraktion (ein Tick) bilden einen Eintrag: gemerkt wird der Stand der
   geänderten Dokumente VOR der Aktion. Automatische Buchungen (passive) eröffnen keinen eigenen Eintrag. */
const UNDO_MAX = 25, undoStack = [], redoStack = [];
let committed = { meta:null, tx:{} }, undoPending = null, undoOff = false, passive = false, persistAsked = false;
const snapKey = k => { if (k === "meta") return clone(committed.meta); const a = committed.tx[k]; return a && a.length ? clone(a) : null; };
const liveKey = k => k === "meta" ? clone(S.meta) : (S.tx[k] && S.tx[k].length ? clone(S.tx[k]) : null);
function syncCommitted(){ committed = { meta: clone(S.meta), tx: clone(S.tx) }; }
function commitKey(k){ if (k === "meta") committed.meta = clone(S.meta); else if (S.tx[k] && S.tx[k].length) committed.tx[k] = clone(S.tx[k]); else delete committed.tx[k]; }
function markDirty(k){
  if (!undoOff && committed.meta){
    if (!undoPending){ undoPending = { label:"", time:Date.now(), keys:{}, silent:passive }; setTimeout(commitUndo, 0); }
    else if (!passive) undoPending.silent = false;
    if (!(k in undoPending.keys)) undoPending.keys[k] = snapKey(k);
  }
  if (!persistAsked && store.kind === "local"){ persistAsked = true; try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch(_){} }
  dirty.add(k); clearTimeout(saveTimer); saveTimer = setTimeout(flush, store.kind === "local" ? 0 : 500); setSync("pending");
}
function note(label){ if (undoPending){ undoPending.label = label; undoPending.locked = true; } }
function commitUndo(){
  const u = undoPending; undoPending = null; if (!u) return;
  let changed = false;
  for (const k of Object.keys(u.keys)){
    if (JSON.stringify(liveKey(k)) === JSON.stringify(u.keys[k])) delete u.keys[k]; else changed = true;
    commitKey(k);
  }
  if (changed && !u.silent){
    if (!u.label) u.label = "Зміна";
    undoStack.push(u); if (undoStack.length > UNDO_MAX) undoStack.shift();
    redoStack.length = 0;
  }
  paintUndo();
}
function paintUndo(){ const b = $("undoBtn"); if (b) b.hidden = !(undoStack.length || redoStack.length); }
function applyEntry(u){            // stellt den Stand aus u.keys her und liefert den Gegen-Eintrag
  const back = { label:u.label, time:Date.now(), keys:{} };
  undoOff = true;
  try {
    for (const k of Object.keys(u.keys)){
      back.keys[k] = liveKey(k);
      if (k === "meta") S.meta = normMeta(clone(u.keys[k])); else S.tx[k] = u.keys[k] ? clone(u.keys[k]) : [];
      markDirty(k); commitKey(k);
    }
  } finally { undoOff = false; }
  return back;
}
function undoLast(){
  if (undoPending) commitUndo();
  const u = undoStack.pop(); if (!u) return toast("Немає дій для скасування");
  redoStack.push(applyEntry(u));
  closeSheet(); refresh(); toast("Скасовано: " + u.label, { label:"Повернути", fn: redoLast });
}
function redoLast(){
  if (undoPending) commitUndo();
  const u = redoStack.pop(); if (!u) return;
  undoStack.push(applyEntry(u));
  closeSheet(); refresh(); toast("Повернуто: " + u.label, { label:"Скасувати", fn: undoLast });
}
function undoEntry(u){
  if (undoPending) commitUndo();
  if (undoStack[undoStack.length - 1] === u) undoLast(); else if (undoStack.includes(u)) historySheet();
}
function remoteChanged(k){          // Änderung von einem anderen Gerät: Einträge für dieses Dokument sind nicht mehr gültig
  commitKey(k);
  for (const st of [undoStack, redoStack]) for (let i = st.length - 1; i >= 0; i--) if (k in st[i].keys) st.splice(i, 1);
  paintUndo();
}
/* ---------- Gerätebezogene Notizen und Autokopien (nur lokaler Speicher) ---------- */
const LS_BAK = LS_KEY + "-bak", LS_INFO = LS_KEY + "-info";
function localInfo(patch){
  let o = {}; try { o = JSON.parse(localStorage.getItem(LS_INFO) || "{}") || {}; } catch(_){}
  if (patch){ Object.assign(o, patch); try { localStorage.setItem(LS_INFO, JSON.stringify(o)); } catch(_){} }
  return o;
}
function readBackups(){ try { const b = JSON.parse(localStorage.getItem(LS_BAK) || "[]"); return Array.isArray(b) ? b.filter(x => x && x.day && x.data && x.data.meta) : []; } catch(_){ return []; } }
function rotateBackups(o){          // Stand beim ersten Öffnen des Tages aufheben (2 Generationen)
  try {
    const today = todayStr(), b = readBackups();
    if (b[0] && b[0].day === today) return;
    b.unshift({ day: today, data: o }); b.length = Math.min(b.length, 2);
    localStorage.setItem(LS_BAK, JSON.stringify(b));
  } catch(_){ try { localStorage.removeItem(LS_BAK); } catch(__){} }
}
async function flush(){
  if (fatal) return;
  if (saving){ clearTimeout(saveTimer); saveTimer = setTimeout(flush, 300); return; }
  if (!dirty.size) return;
  saving = true;
  const keys = [...dirty]; dirty.clear();
  try {
    if (store.kind === "local"){
      const json = JSON.stringify({ meta:S.meta, tx:S.tx }); let okLS = true;
      try { localStorage.setItem(LS_KEY, json); } catch(_){ try { localStorage.removeItem(GH_BASE); localStorage.removeItem(LS_BAK); localStorage.setItem(LS_KEY, json); } catch(__){ okLS = false; } }          // місця бракує — жертвуємо автокопіями, а не даними
      const okN = NATIVE ? await nativeSave(json) : false;
      if (!okLS && !okN) throw { code:"local" };
    } else {
      for (const k of keys){
        if (k === "meta") await store.metaRef.set(clone(S.meta));
        else if (S.tx[k] && S.tx[k].length) await store.txCol.doc(k).set({ items: clone(S.tx[k]) });
        else { delete S.tx[k]; await store.txCol.doc(k).delete(); }
      }
    }
    setSync("ok"); if (store.kind === "local") ghTouch();
  } catch(e){
    keys.forEach(k => dirty.add(k));
    const code = e && e.code;
    if (code === "invalid_argument" || code === "quota_exceeded" || code === "revoked" || code === "not_granted"){
      fatal = true; setSync("err", code === "quota_exceeded" ? "Сховище заповнене. Експортуйте резервну копію." : "Не вдалося зберегти зміни (немає прав на запис).");
    } else { setSync("err", "Немає зв'язку, повторюю…"); saveTimer = setTimeout(flush, 3000); }
  }
  saving = false;
  if (dirty.size && !fatal && !saveTimer) saveTimer = setTimeout(flush, 500);
}
let lastSync = 0;
function setSync(st, msg){
  const el = $("sync"); if (st === "ok") lastSync = Date.now();
  if (store.kind === "local" && st !== "err" && ghOn()) return ghLine();
  if (store.kind === "local") el.textContent = NATIVE ? (st === "err" ? "⚠ Не вдалося зберегти." : "✓ Збережено на цьому пристрої") : st === "err" ? "⚠ Не вдалося зберегти в цьому браузері." : localInfo().lastBackup > Date.now() - 45 * 864e5 ? "" : "Дані зберігаються лише в цьому браузері.";
  else el.textContent = st === "pending" ? "Збереження…" : st === "err" ? "⚠ " + msg : "✓ Збережено · синхронізується між пристроями";
}

/* ---------- Програма з App Store (Capacitor): дані — у файлі програми, копія в localStorage ---------- */
const NATIVE = !!(window.Capacitor && (typeof window.Capacitor.isNativePlatform === "function" ? window.Capacitor.isNativePlatform() : location.protocol === "capacitor:"));
const CAPP = {};
function capCall(plugin, method, opts){
  const C = window.Capacitor;
  if (typeof C.registerPlugin === "function"){ const p = CAPP[plugin] || (CAPP[plugin] = C.registerPlugin(plugin)); return p[method](opts || {}); }
  return C.nativePromise(plugin, method, opts || {});
}
const NFILE = { path:"budget/data.json", directory:"LIBRARY" };     // Library: входить у резервну копію iPhone (iCloud)
async function nativeLoad(){ try { const r = await capCall("Filesystem", "readFile", Object.assign({ encoding:"utf8" }, NFILE)); return typeof r.data === "string" && r.data ? r.data : null; } catch(_){ return null; } }
let nativeQ = Promise.resolve(true);
function nativeSave(json){
  nativeQ = nativeQ.then(() => capCall("Filesystem", "writeFile", Object.assign({ data:json, encoding:"utf8", recursive:true }, NFILE)).then(() => true, e => { console.warn("native save", e); return false; }));
  return nativeQ;
}
async function init(){
  if (NATIVE) return startLocal(await nativeLoad());
  let claude = window.claude;
  for (let i = 0; !claude && i < 15; i++){ await new Promise(r => setTimeout(r, 100)); claude = window.claude; }
  let db = null, uid = null;
  if (claude && typeof claude.use === "function"){
    try {
      const [d, u] = await Promise.all([claude.use("db"), claude.use("user")]);
      db = d; uid = u ? await u.id() : null;
    } catch(_){}
  }
  if (db && uid) startDb(db, uid); else startLocal();
}
function startLocal(fileRaw){
  store.kind = "local";
  try {
    let raw = null; try { raw = localStorage.getItem(LS_KEY); } catch(_){}
    raw = raw || fileRaw || null;                                // localStorage новіший; файл — якщо iOS його очистила
    if (raw){ const o = JSON.parse(raw); if (o && o.meta){ rotateBackups(o); S.meta = normMeta(o.meta); S.tx = o.tx || {}; } }
    if (!localInfo().first) localInfo({ first: Date.now() });
  } catch(_){}
  setSync("ok"); boot(); ghStart();
}
function startDb(db, uid){
  store.kind = "db";
  store.metaRef = db.doc("data/users/" + uid + "/budget");
  store.txCol = store.metaRef.collection("tx");
  const loaded = { meta:false, tx:false };
  let booted = false;
  const timer = setTimeout(() => {
    if (!booted) $("view").innerHTML = '<div class="center">Не вдається з\'єднатися зі сховищем.<br><br><button class="btn" id="goLocal">Працювати локально</button></div>';
    const b = $("goLocal"); if (b) b.onclick = () => { booted = true; startLocal(); };
  }, 10000);
  const tryBoot = () => { if (!booted && loaded.meta && loaded.tx){ booted = true; clearTimeout(timer); setSync("ok"); boot(); } else if (booted) refresh(); };
  store.metaRef.onSnapshot(snap => {
    if (!snap.exists && snap.metadata.fromCache) return;
    if (dirty.has("meta") || saving){ loaded.meta = true; return tryBoot(); }
    const next = snap.exists ? normMeta(clone(snap.data())) : null;
    if (canon(next) !== canon(S.meta)){ S.meta = next; remoteChanged("meta"); loaded.meta = true; tryBoot(); }
    else { loaded.meta = true; if (!booted) tryBoot(); }
  }, err => { clearTimeout(timer); $("view").innerHTML = '<div class="center">Сховище недоступне (' + esc(err.code) + ').<br><br><button class="btn" id="goLocal2">Працювати локально</button></div>'; $("goLocal2").onclick = () => { booted = true; startLocal(); }; });
  store.txCol.onSnapshot(qs => {
    let changed = false;
    for (const ch of qs.docChanges()){
      const id = ch.doc.id; if (dirty.has(id)) continue;
      if (ch.type === "removed"){ if (S.tx[id]){ delete S.tx[id]; remoteChanged(id); changed = true; } }
      else { const items = clone((ch.doc.data() || {}).items || []); if (canon(items) !== canon(S.tx[id] || [])){ S.tx[id] = items; remoteChanged(id); changed = true; } }
    }
    loaded.tx = true;
    if (changed || !booted) tryBoot();
  }, () => { loaded.tx = true; tryBoot(); });
}

/* =====================================================================
   Rendering
   ===================================================================== */
function migrate(){                   // одноразово: дві нові категорії в наявному бюджеті
  if (!S.meta || (S.meta.mig || 0) >= 2) return;
  const groups = S.meta.groups.filter(g => !g.debts); if (!groups.length) return;
  const has = re => allCats().some(c => re.test(c.name));
  const daily = groups.find(g => g.cats.some(c => /продукт|їжа|груч/i.test(c.name))) || groups[0], last = groups[groups.length - 1];
  passive = true;
  try {
    if (!has(/обід|перекус/i)) daily.cats.push({ id:rid(), name:"Обіди та перекуси", icon:"🥪" });
    if (!has(/^sonstiges$|^різне$|^інше$/i)) (daily || last).cats.push({ id:rid(), name:"Sonstiges", icon:"📦" });
    S.meta.mig = 2; markDirty("meta");
  } finally { passive = false; }
}
function migrate3(){                  // одноразово: категорії для виписки з банку й зарплата наприкінці місяця — на наступний місяць
  if (!S.meta || (S.meta.mig || 0) >= 3) return;
  const groups = S.meta.groups.filter(g => !g.debts); if (!groups.length) return;
  const daily = groups.find(g => g.cats.some(c => /продукт/i.test(c.name))) || groups[0];
  const irr = groups.find(g => /нерегуляр/i.test(g.name)) || groups[groups.length - 1];
  const add = (g, name, icon, re) => { if (!allCats().some(c => re.test(c.name))) g.cats.push({ id:rid(), name, icon }); };
  passive = true;
  try {
    add(irr, "Онлайн-покупки", "🛍️", /онлайн|інтернет-замов/i);
    add(irr, "Посилки та пошта", "📮", /посилк|пошт/i);
    add(irr, "Комісії банку", "🧾", /коміс/i);
    add(irr, "Перекази рідним", "💸", /переказ.*рідн|рідним/i);
    add(irr, "Донати", "💛", /донат|благод/i);
    add(irr, "Документи та держпослуги", "📄", /документ|держпосл/i);
    add(daily, "Краса та догляд", "💇", /краса|догляд|перукар/i);
    if (!S.meta.incNext) S.meta.incNext = 20;
    S.meta.mig = 3; markDirty("meta");
  } finally { passive = false; }
}
/* ---------- Блокування кодом / Face ID (налаштування лише на цьому пристрої) ---------- */
const APP_ICON = (document.querySelector(".sp-ic") || {}).outerHTML || "";
const LOCK_KEY = "budget-lock";
function lockCfg(){ try { return JSON.parse(localStorage.getItem(LOCK_KEY) || "null"); } catch(_){ return null; } }
function lockSave(c){ try { if (c) localStorage.setItem(LOCK_KEY, JSON.stringify(c)); else localStorage.removeItem(LOCK_KEY); } catch(_){} }
async function pinHash(salt, pin){
  const data = new TextEncoder().encode(salt + ":" + pin);
  if (window.crypto && crypto.subtle){ const h = await crypto.subtle.digest("SHA-256", data); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, "0")).join(""); }
  let x = 2166136261; for (const b of data){ x ^= b; x = Math.imul(x, 16777619) >>> 0; } return "f" + x.toString(16);
}
const rndHex = n => [...(window.crypto && crypto.getRandomValues ? crypto.getRandomValues(new Uint8Array(n)) : Array.from({ length:n }, () => Math.random() * 256 | 0))].map(b => (b & 255).toString(16).padStart(2, "0")).join("");
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))), unb64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
// у програмі з App Store — системний Face ID через модуль NativeBiometric; на сайті — ключ доступу (WebAuthn)
const NBIO = () => !!(NATIVE && window.Capacitor && ((Capacitor.Plugins && Capacitor.Plugins.NativeBiometric) || (typeof Capacitor.isPluginAvailable === "function" && Capacitor.isPluginAvailable("NativeBiometric"))));
async function bioAvailable(){
  if (NATIVE){ if (!NBIO()) return false; try { const r = await capCall("NativeBiometric", "isAvailable", {}); return !!(r && r.isAvailable); } catch(_){ return false; } }
  try { return !NATIVE && window.self === window.top && !!window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch(_){ return false; }
}
async function bioRegister(){
  if (NATIVE){ await capCall("NativeBiometric", "verifyIdentity", { reason: L("Увімкнути вхід за Face ID"), title: L("Мій бюджет"), useFallback: false }); return "native"; }
  const cred = await navigator.credentials.create({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), rp: { name: "Мій бюджет" },
    user: { id: crypto.getRandomValues(new Uint8Array(16)), name: "budget", displayName: "Мій бюджет" }, pubKeyCredParams: [{ type:"public-key", alg:-7 }, { type:"public-key", alg:-257 }],
    authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required", residentKey: "discouraged" }, timeout: 60000 } });
  return b64u(cred.rawId);
}
async function bioCheck(id){
  if (NATIVE || id === "native"){ await capCall("NativeBiometric", "verifyIdentity", { reason: L("Відкрити «Мій бюджет»"), title: L("Мій бюджет"), useFallback: false }); return true; }
  const r = await navigator.credentials.get({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), allowCredentials: [{ type:"public-key", id: unb64(id) }], userVerification: "required", timeout: 60000 } });
  return !!r;
}
const FACE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" width="26" height="26"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M9 9v1.5M15 9v1.5M12 9v4h-1M9.5 16a4 4 0 0 0 5 0"/></svg>';
const padHtml = bio => '<div class="lk-pad">' + [1,2,3,4,5,6,7,8,9].map(n => '<button type="button" data-k="' + n + '">' + n + '</button>').join("") +
  (bio ? '<button type="button" class="lk-fn" data-k="bio" aria-label="Face ID">' + FACE + '</button>' : '<span></span>') + '<button type="button" data-k="0">0</button><button type="button" class="lk-fn" data-k="del" aria-label="Стерти">⌫</button></div>';
let lockHiddenAt = 0, lockFails = 0, lockUntil = 0;
function unlockNow(){ const d = $("lock"); if (d){ d.classList.add("out"); setTimeout(() => d.remove(), 250); } document.documentElement.classList.remove("locked"); }
function showLock(){
  const c = lockCfg(); if (!c || $("lock")) return;
  const d = document.createElement("div"); d.id = "lock"; d.className = "lock"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", "Програму заблоковано");
  d.innerHTML = '<div class="lk-ic">' + APP_ICON + '</div><b class="lk-t">Введіть код</b><div class="lk-dots" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="lk-msg" id="lkMsg" aria-live="polite"></div>' +
    '<div id="lkBody">' + padHtml(!!c.cred) + '<button type="button" class="lk-forgot" id="lkForgot">Забули код?</button></div>';
  document.body.appendChild(d); document.documentElement.classList.add("locked");
  let pin = "";
  const dots = () => d.querySelectorAll(".lk-dots i").forEach((i, k) => i.classList.toggle("on", k < pin.length));
  const msg = t => { $("lkMsg").textContent = t || ""; };
  const tryBio = async () => { try { if (await bioCheck(c.cred)){ lockFails = 0; unlockNow(); } } catch(_){ msg("Face ID не спрацював — введіть код"); } };
  const press = async k => {
    if (Date.now() < lockUntil){ msg("Забагато спроб. Зачекайте " + Math.ceil((lockUntil - Date.now()) / 1000) + " с"); return; }
    if (k === "bio") return tryBio();
    if (k === "del"){ pin = pin.slice(0, -1); dots(); return; }
    if (pin.length >= 4) return; pin += k; dots();
    if (pin.length < 4) return;
    if (await pinHash(c.salt, pin) === c.hash){ lockFails = 0; msg(""); unlockNow(); return; }
    lockFails++; d.classList.remove("shake"); void d.offsetWidth; d.classList.add("shake"); pin = ""; setTimeout(dots, 250);
    if (lockFails >= 5){ lockUntil = Date.now() + 30000 * Math.pow(2, Math.min(4, lockFails - 5)); msg("Забагато спроб. Зачекайте " + Math.ceil((lockUntil - Date.now()) / 1000) + " с"); }
    else msg("Неправильний код");
  };
  d.addEventListener("click", e => { const b = e.target.closest("[data-k]"); if (b) press(b.dataset.k); });
  d.addEventListener("keydown", e => { if (/^\d$/.test(e.key)) press(e.key); else if (e.key === "Backspace") press("del"); });
  d.tabIndex = -1; setTimeout(() => { try { d.focus({ preventScroll:true }); } catch(_){} }, 50);
  $("lkForgot").onclick = () => {
    if (c.cred) return tryBio();
    const body = $("lkBody"); let left = 60;
    body.innerHTML = '<p class="lk-p">Код не можна відновити, але блокування можна скинути. Ваші дані не зміняться — після цього задайте новий код у налаштуваннях.</p><button type="button" class="btn wide" id="lkReset" disabled>Скинути через 60 с</button><button type="button" class="lk-forgot" id="lkBack">Я згадав код</button>';
    const tm = setInterval(() => { left--; const b = $("lkReset"); if (!b){ clearInterval(tm); return; } if (left > 0) b.textContent = "Скинути через " + left + " с"; else { clearInterval(tm); b.disabled = false; b.textContent = "Скинути блокування"; } }, 1000);
    $("lkReset").onclick = () => { lockSave(null); unlockNow(); toast("Блокування скинуто"); };
    $("lkBack").onclick = () => { clearInterval(tm); d.remove(); document.documentElement.classList.remove("locked"); showLock(); };
  };
}
document.addEventListener("visibilitychange", () => {
  const c = lockCfg(); if (!c) return;
  if (document.hidden){ lockHiddenAt = Date.now(); if (!c.after) showLock(); }
  else if (lockHiddenAt && Date.now() - lockHiddenAt >= (c.after || 0) * 1000) showLock();
});
function pinSetup(onDone){                 // новий код: ввести двічі
  let first = "", pin = "", done = false;
  openSheet("Новий код", '<div class="lk-set-t" id="psT">Придумайте код із 4 цифр</div><div class="lk-dots" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="lk-msg" id="psM" aria-live="polite"></div>' + padHtml(false), el => {
    const dots = () => el.querySelectorAll(".lk-dots i").forEach((i, k) => i.classList.toggle("on", k < pin.length));
    el.addEventListener("click", async e => {
      const b = e.target.closest("[data-k]"); if (!b || done) return; const k = b.dataset.k;
      if (k === "del"){ pin = pin.slice(0, -1); return dots(); }
      if (pin.length >= 4) return; pin += k; dots(); if (pin.length < 4) return;
      if (!first){ first = pin; pin = ""; setTimeout(dots, 150); q(el,"#psT").textContent = "Повторіть код"; q(el,"#psM").textContent = ""; return; }
      if (pin !== first){ first = ""; pin = ""; setTimeout(dots, 150); q(el,"#psT").textContent = "Придумайте код із 4 цифр"; q(el,"#psM").textContent = "Коди не збіглися, спробуйте ще раз"; return; }
      done = true; const old = lockCfg() || {}, salt = rndHex(16);
      lockSave({ salt, hash: await pinHash(salt, pin), after: old.after != null ? old.after : 60, cred: old.cred || null });
      closeSheet(); toast("Код збережено"); onDone && onDone(true);
    });
  });
}
function hideSplash(){ const sp = $("splash"); if (!sp || sp.classList.contains("out")) return; sp.classList.add("out"); setTimeout(() => sp.remove(), 400); }
(function(){ const v = document.getElementById("view"); if (!v) return;
  new MutationObserver((_, ob) => { if (!v.querySelector(":scope > .center:only-child") || !/Завантаження/.test(v.textContent)){ hideSplash(); ob.disconnect(); } }).observe(v, { childList:true, subtree:true, characterData:true });
  setTimeout(hideSplash, 12000); })();
if (lockCfg()) showLock();
function boot(){
  syncCommitted();
  if (!S.meta) return renderSetup();
  migrate(); migrate3();
  $("nav").hidden = false; refresh();
  setTimeout(urlAdd, 60);
}
function refresh(){
  SXC = new WeakMap(); WK.c = {}; kindC = null; dupC = null; realC = null; mainA = null; qBase = null;
  if (S.meta && (S.meta.lang || "uk") !== LANG) setLang(S.meta.lang || "uk");
  buildData();
  if (!S.meta){ $("nav").hidden = true; return renderSetup(); }
  $("nav").hidden = false;
  const posted = runScheduled();
  autoPlan();
  document.querySelectorAll(".nav button[data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === S.tab));
  const pv = (el => el && !HIDE ? +el.dataset.c : null)($("view").querySelector(".amount[data-c]"));   // що було на екрані до оновлення
  ({ budget:renderBudget, tx:() => renderTx(sxTyping()), acc:renderAcc, rep:renderRep })[S.tab]();
  navBadges(); motion(pv); payoffWatch();
  if (posted) toast("Записано регулярних транзакцій: " + posted);
}
/* Лічильники: рахунки, що треба звірити; операції без категорії; перевитрати цього місяця */
function navBadges(){
  const C = compute(curMonth()), n = {
    acc: S.meta.accounts.filter(a => !a.closed && a.needsCheck).length,
    tx: allTx().filter(t => !t.hist && isUnc(t)).length,
    budget: allCats().filter(c => !c.hidden && C.per[c.id] && C.per[c.id].available < 0).length + (C.rta < 0 ? 1 : 0)
  }, why = { acc:"треба звірити", tx:"без категорії", budget:"перевитрати" };
  document.querySelectorAll(".nav button[data-tab]").forEach(b => {
    let e = b.querySelector(".bdg"); const k = n[b.dataset.tab] || 0;
    if (!k){ if (e) e.remove(); b.removeAttribute("aria-description"); return; }
    if (!e){ e = document.createElement("b"); e.className = "bdg"; b.appendChild(e); }
    e.textContent = k > 99 ? "99+" : k; b.setAttribute("aria-description", k + " " + why[b.dataset.tab]);
  });
}
/* ---------- Icons & Avatare ---------- */
const SV = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>';
const IC = {
  gear: SV('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  plus: SV('<path d="M12 5v14M5 12h14"/>'),
  tag: SV('<path d="M3 4h8l10 10-7 7L4 11z"/><path d="M7.5 8h.01"/>'),
  swap: SV('<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>'),
  spark: SV('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>'),
  edit: SV('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/>'),
  check: SV('<path d="M5 12.5 10 17 19 7"/>'),
  search: SV('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  card: SV('<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/>'),
  repeat: SV('<path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>'),
  debt: SV('<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>'),
  undo: SV('<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'),
  eye: SV('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  eyeOff: SV('<path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-2.3 3.3M6.6 6.6A17.4 17.4 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18"/>'),
  cloud: SV('<path d="M7 18.5h10a4.2 4.2 0 0 0 .7-8.3A6 6 0 0 0 6.1 9.6 4.5 4.5 0 0 0 7 18.5z"/><path d="M12 15.5v-5M9.8 12.4 12 10.2l2.2 2.2"/>'),
  leaf: SV('<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z"/><path d="M2 21c0-3 1.9-5.4 5.1-6"/>'),
  help: SV('<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>'),
  down: SV('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>'),
  up: SV('<path d="M12 15V3M7 8l5-5 5 5M5 21h14"/>'),
  file: SV('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
  clock: SV('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  trash: SV('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13M9 7V4h6v3"/>'),
  tag: SV('<path d="M4 4h7l9 9-7 7-9-9z"/><path d="M8 8h.01"/>'),
  lock: SV('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  globe: SV('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
  chev: SV('<path d="m9 6 6 6-6 6"/>')
};
const ICON_RULES = [[/оренд|квартир|miete/i,"🏠"],[/комун|strom|газ|світл/i,"💡"],[/інтернет|мобіл|зв.яз/i,"📱"],[/страх/i,"🛡️"],[/транспорт|квиток|авто|бензин|ticket|mvg/i,"🚇"],[/продукт|rewe|lidl|aldi|edeka|їжа/i,"🛒"],[/кафе|ресторан|доставк/i,"🍽️"],[/побут/i,"🧴"],[/одяг|взутт/i,"👕"],[/здоров|аптек|лік/i,"💊"],[/подар/i,"🎁"],[/технік|ремонт/i,"🔧"],[/річн/i,"📅"],[/навчан|курс|книг/i,"📚"],[/подушк|резерв|safety/i,"🛟"],[/внесок|житло|нерух/i,"🏡"],[/відпуст|подорож/i,"🏖️"],[/інвест|etf|акці/i,"📈"],[/розваг|кіно/i,"🎉"],[/підписк/i,"🔁"],[/хобі/i,"🎨"],[/спорт|зал|фітнес/i,"🏋️"],[/зарплат|gehalt|дохід/i,"💼"]];
const EMOJIS = ["🏠","💡","📱","🛡️","🚇","🚗","🛒","🍽️","☕","🧴","👕","💊","🎁","🔧","📅","📚","🛟","🏡","🏖️","✈️","📈","🎉","🔁","🎨","🏋️","🐶","👶","💼","🎮","💄","🍷","🎯","💳","🧾","🏷️"];
const catIcon = c => c.icon || (ICON_RULES.find(([re]) => re.test(c.name)) || [0, "🏷️"])[1];
const PAL = ["#4f7cff","#9b5cff","#2fd480","#ffb547","#ff6b8b","#22c3e6","#ff8a3d","#7ad35b"];
const hue = str => { let h = 7; for (const ch of String(str)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return PAL[h % PAL.length]; };
const avatar = (content, color, ring) => '<div class="av" style="--c:' + color + ';background:' + color + '26;color:' + color + '">' + content + (ring || "") + '</div>';
const ringFor = (prog, warn) => prog == null ? "" : '<span class="ring" style="background:conic-gradient(' + (warn ? "var(--warn)" : "var(--pos)") + ' ' + Math.round(prog * 100) + '%, rgba(255,255,255,.08) 0)"></span>';
const ACC_ICON = { checking:"🏦", savings:"🐷", cash:"💵", credit:"💳", debt:"🧾" };
function bigAmount(c, cls){
  if (HIDE) return '<div class="amount num">' + MASK + '<span class="c"> €</span></div>';     // без кольору: знак теж не видно
  const s = eur(c), i = s.lastIndexOf(DEC());
  return '<div class="amount num ' + (cls || "") + '" data-c="' + c + '">' + (i < 0 ? s : s.slice(0, i) + '<span class="c">' + s.slice(i) + '</span>') + '</div>';
}
function topBar(title){
  const hasUndo = undoStack.length || redoStack.length || (undoPending && !undoPending.silent);
  $("top").innerHTML = '<h1>' + title + '</h1>' +
    (HIDE ? '<button class="iconbtn" data-act="hideAmt" aria-label="Показати суми">' + IC.eyeOff + '</button>' : "") +
    '<button class="iconbtn" id="undoBtn" data-act="history" aria-label="Останні дії"' + (hasUndo ? "" : " hidden") + '>' + IC.undo + '</button>' +
    '<button class="iconbtn" data-act="settings" aria-label="Налаштування">' + IC.gear + '</button>';
}
const maxMonth = () => addMonth(curMonth(), 1);    // планувати можна лише поточний і наступний місяць
const monthPill = () => '<div class="mpill"><button data-act="mPrev" aria-label="попередній місяць">‹</button><span>' + monthLabel(S.month) + '</span><button data-act="mNext" aria-label="наступний місяць"' + (S.month >= maxMonth() ? ' class="off" disabled' : "") + '>›</button></div>';
function goMonth(d){
  const m = addMonth(S.month, d);
  if (d > 0 && m > maxMonth()){ haptic(); return toast("Планувати можна лише на наступний місяць"); }
  S.month = m; refresh();
}
const CHEV_D = '<svg class="chd" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const actBtn = (act, icon, label, on, dis) => '<button class="act' + (on ? " on" : "") + '" data-act="' + act + '"' + (dis ? " disabled" : "") + '><i>' + icon + '</i>' + label + '</button>';

/* ---------- Einrichtung ---------- */
function renderSetup(){
  $("top").innerHTML = '<h1>Мій бюджет</h1>';
  $("sync").textContent = "";
  $("view").innerHTML = `
  <div class="seg setup-lang" id="setLang" data-noi18n>${Object.keys(LANGS).map(k => '<button data-v="' + k + '"' + (LANG === k ? ' class="on"' : "") + '>' + LANGS[k] + '</button>').join("")}</div>
  <div class="card help">
    <h3>Кожен євро має своє завдання</h3>
    <p><b>1.</b> Додайте рахунки з реальними залишками: ці гроші потрапляють у «Готово до розподілу».</p>
    <p><b>2.</b> Розподіліть усі гроші по категоріях, доки в «Готово до розподілу» не залишиться 0 €.</p>
    <p><b>3.</b> Записуйте витрати. Якщо в категорії не вистачає, перекладіть гроші з іншої.</p>
    <p><b>4.</b> Плануйте рідкісні витрати (подарунки, річні платежі) щомісячними внесками й поступово переходьте до життя на гроші минулого місяця.</p>
  </div>
  <div class="card">
    <h3>Категорії для старту</h3>
    <div class="seg" id="tplSeg"><button data-v="std" class="on">Стандартний набір</button><button data-v="empty">Майже порожньо</button></div>
    <div class="f"><label>Перший рахунок</label><input type="text" id="sAcc" value="${esc(L("Поточний рахунок"))}" maxlength="40"></div>
    <div class="f"><label>Поточний залишок на рахунку, €</label><input type="text" id="sBal" inputmode="decimal" placeholder="0,00"></div>
    <label class="chk"><input type="checkbox" id="sNeg"><span>Рахунок зараз у мінусі (овердрафт)</span></label>
    <button class="btn wide" id="sGo">Почати</button>
    <p class="muted" style="font-size:12.5px;margin:10px 0 0">Інші рахунки та борги (Klarna, кредит) додасте потім у вкладці «Рахунки».</p>
  </div>${ghOk() ? '<button type="button" class="btn sec wide" id="sGhNew">Взяти дані з копії в GitHub</button>' : ""}`;
  if ($("sGhNew")) $("sGhNew").onclick = ghSheet;
  let tpl = "std";
  $("setLang").onclick = e => { const b = e.target.closest("button"); if (!b) return; setLang(b.dataset.v); renderSetup(); };
  $("tplSeg").onclick = e => { const b = e.target.closest("button"); if (!b) return; tpl = b.dataset.v; [...$("tplSeg").children].forEach(x => x.classList.toggle("on", x === b)); };
  $("sGo").onclick = () => {
    let bal = $("sBal").value.trim() ? parseAmt($("sBal").value) : 0;
    if (isNaN(bal)) return toast("Перевірте суму залишку");
    bal = Math.abs(bal); if ($("sNeg").checked) bal = -bal;
    S.meta = newMeta(tpl);
    const acc = { id:rid(), name:$("sAcc").value.trim() || L("Поточний рахунок"), type:"checking" };
    S.meta.accounts.push(acc); markDirty("meta");
    if (bal) putTx({ id:rid(), date:todayStr(), amt:bal, acc:acc.id, cat:"rta", payee:"Початковий баланс", memo:"", sys:"start" });
    S.tab = "budget"; refresh(); syncCommitted();
  };
}

/* ---------- Budget ---------- */
const dueLabel = m => MSHORT[+m.slice(5,7)-1] + " " + m.slice(0,4);
function targetHint(c, p){
  if (c.pay && p.planDone) return "За планом уже погашено ✓";
  if (c.pay && p.projected) return "Залишок за планом " + eur(p.debt) + (p.under > 0 ? " · зарезервувати ще " + eur(p.under) : " ✓");
  if (c.pay) return p.debt ? "Борг " + eur(p.debt) + (c.target && c.target.from > S.month && !p.paid && !debtSched(c.pay) ? " · перший платіж — " + monthLabel(c.target.from) : p.under > 0 ? " · зарезервувати ще " + eur(p.under) : p.paid ? (c.target && c.target.type === "monthly" && p.paid >= c.target.amt - 1 ? " · ✓ сплачено " : " · сплачено ") + eur(p.paid) : "") : "Боргу немає ✓";
  const tg = c.target; if (!tg || !tg.amt){ const s = rareOf(c.id); return s ? eur(-s.amt) + " " + (s.freq === "yearly" ? REP_L[12] : REP_L[3]) + " · " + dueLabel(s.next.slice(0, 7)) : ""; }
  const pct = " · " + Math.round((p.prog || 0) * 100) + "%";
  if (tg.type === "monthly") return (tg.refill ? "До " : "Ціль ") + eur(tg.amt) + "/міс." + (p.under > 0 ? " · ще " + eur(p.under) : " ✓");
  if (tg.type === "balance") return "Ціль " + eur(tg.amt) + pct;
  return eur(tg.amt) + " до " + dueLabel(p.due || tg.month) + (tg.repeat ? " · " + REP_L[repN(tg)] : "") + (p.under > 0 ? " · ще " + eur(p.under) : pct);
}
/* Balken: bei Sparzielen und Schulden der Fortschritt, sonst der Rest des Monatsgeldes */
function rowBar(c, p){
  const tg = c.target, goal = c.pay ? p.debt > 0 : !!(tg && tg.amt && (tg.type === "date" || tg.type === "balance"));
  const bar = (f, cls) => '<div class="pb ' + cls + '"><i style="width:' + Math.round(f * 100) + '%"></i></div>';
  if (p.available < 0) return bar(1, "neg");
  if (goal && p.prog != null) return bar(p.prog, p.under > 0 ? "warn" : "");
  const base = p.start + p.assigned;
  if (base > 0){ const f = clamp01(p.available / base); return bar(f, f < .25 ? "warn" : ""); }
  return "";
}
/* Найближчі рухи грошей (майбутні операції + ще не записані регулярні платежі) і прогноз залишку рахунку */
const UP_DAYS = 35;
function upcomingEvents(days){
  const today = todayStr(), until = addDays(today, days), ev = [];
  allTx().forEach(t => { if (t.date > today && t.date <= until) ev.push({ date:t.date, amt:t.amt, acc:t.acc, to:t.to || null, tx:t }); });
  S.meta.sched.forEach(s => {
    if (!s.next || !FREQ[s.freq]) return;
    const cur = Object.assign({}, s);
    for (let g = 0; cur.next <= until && g < 60; g++){
      if (cur.next > today && !findTx("s" + s.id + cur.next.replace(/-/g, ""))) ev.push({ date:cur.next, amt:s.amt, acc:s.acc, to:s.to || null, sched:s });
      cur.next = schedNext(cur);
    }
  });
  return ev;
}
function accForecast(id, days){
  const a = accById(id), floor = -((a && a.limit) || 0), start = accBalance(id); let bal = start, low = null, first = null;
  const rows = upcomingEvents(days || UP_DAYS).map(e => ({ e, d: (e.acc === id ? e.amt : 0) - (e.to === id ? e.amt : 0) })).filter(r => r.d)
    .sort((x, y) => x.e.date < y.e.date ? -1 : x.e.date > y.e.date ? 1 : y.d - x.d)          // у межах дня спершу надходження
    .map(r => { bal += r.d; r.bal = bal; if (bal < floor){ if (!first) first = r; if (!low || bal < low.bal) low = r; } return r; });
  return { start, rows, low, first, floor };
}
const evTitle = e => e.tx ? txTitle(e.tx) : esc(e.sched.payee || (e.sched.to ? "→ " + ((accById(e.sched.to) || {}).name || "") : ((catById(e.sched.cat) || {}).name || "Регулярний платіж")));
function upSheet(id){
  const a = accById(id); if (!a) return; const F = accForecast(id);
  const minBal = F.rows.reduce((m, r) => Math.min(m, r.bal), F.start);
  const rows = F.rows.map(r => '<div class="row-i' + (r.bal < F.floor ? " lowr" : "") + '"><div class="m"><div class="t">' + evTitle(r.e) + '</div><div class="st">' + dayLabel(r.e.date) + (r.e.sched ? " · 🔁 регулярний" : "") + '</div></div>' +
    '<div class="r"><div class="v num ' + (r.d > 0 ? "pos" : "") + '">' + (r.d > 0 ? "+" : "") + eur(r.d) + '</div><div class="st num">→ ' + eur(r.bal) + '</div></div></div>').join("");
  openSheet("Найближчі платежі", `
    <div class="card" style="text-align:center"><div class="muted" style="font-size:12.5px">Зараз на «${esc(a.name)}»</div><div class="big num">${eur(F.start)}</div>
      <div style="font-size:13px;margin-top:4px" class="${F.low ? "neg" : "muted"}">${F.low ? "⚠ " + dayMon(F.first.e.date) + " грошей не вистачить, найменше: " + eur(F.low.bal) : F.rows.length ? "Найменше за " + UP_DAYS + " днів: " + eur(minBal) : ""}</div></div>
    ${F.rows.length ? '<div class="list">' + rows + '</div>' : '<p class="muted">На ' + UP_DAYS + ' днів уперед нічого не заплановано. Майбутню операцію додайте з датою наперед, регулярну — через 🔁.</p>'}
    <p class="muted" style="font-size:12.5px;margin-top:10px">Враховано майбутні операції та регулярні платежі на ${UP_DAYS} днів${F.floor ? ", кредитний ліміт " + eur(-F.floor) : ""}.</p>`, el => {
  });
}
/* ---------- Обов'язкові платежі ----------
   Регулярні витрати (оренда, підписки), платежі за боргами за планом і категорії з позначкою «обов’язковий»
   програма сама планує в бюджеті поточного й наступного місяця — один раз на категорію; далі суму можна змінити вручну. */
function schedInMonth(s, m){                // скільки разів регулярний платіж припадає на місяць m
  if (!s.next || !FREQ[s.freq]) return 0;
  const o = Object.assign({}, s); let d = s.next, n = 0, g = 0;
  while (d.slice(0, 7) < m && g++ < 400){ o.next = d; d = schedNext(o); }
  while (d.slice(0, 7) === m && g++ < 400){ if (!s.until || d <= s.until) n++; o.next = d; d = schedNext(o); }
  return n;
}
function mandatoryFor(m){
  const R = {}, add = (id, v, why) => { if (v <= 0) return; const r = R[id] = R[id] || { amt:0, why:"" }; r.amt += v; if (!r.why) r.why = why; };
  const P = compute(m).per, rare = {}, SA = snowAlloc(m);
  S.meta.sched.forEach(s => { if (s.to || s.amt >= 0 || !s.cat) return; const c = catById(s.cat); if (!c || c.hidden || c.pay) return;
    if (s.freq === "quarterly" || s.freq === "yearly"){ if (!s.until || s.next <= s.until) (rare[s.cat] = rare[s.cat] || []).push(s); return; }
    const n = schedInMonth(s, m); if (n) add(s.cat, -s.amt * n, "sched"); });
  /* Раз на квартал чи рік: щомісяця відкладати частку, щоб до дати зібралася вся сума */
  const share = {};
  for (const id in rare){ let have = Math.max(0, P[id].start), sum = 0;
    rare[id].slice().sort((a, b) => a.next < b.next ? -1 : 1).forEach(s => { let d = s.next, g = 0; const o = Object.assign({}, s); while (d.slice(0, 7) < m && g++ < 60){ o.next = d; d = schedNext(o); } if (s.until && d > s.until) return;
      const use = Math.min(have, -s.amt); have -= use; sum += Math.ceil((-s.amt - use) / (monthDiff(m, d.slice(0, 7)) + 1)); });
    share[id] = { sum, left: have }; }
  allCats().forEach(c => { if (c.hidden) return; const p = P[c.id];
    if (c.pay){ const a = accById(c.pay), v = SA ? SA[c.pay] || 0 : p.need; if (a && !a.closed && v > 0) add(c.id, v, "debt"); }
    else if (c.must && c.target && c.target.type === "monthly" && c.target.amt && !R[c.id]) add(c.id, c.target.amt, "must");
  });
  for (const id in R){ if (!catById(id).pay) R[id].amt = Math.max(0, R[id].amt - (share[id] ? share[id].left : Math.max(0, P[id].start))); if (!R[id].amt) delete R[id]; }
  for (const id in share) if (share[id].sum > 0) add(id, share[id].sum, "sched");
  return R;
}
function replanCat(id){                      // регулярний платіж чи план змінився: оновити автоплан, якщо суму ще не міняли вручну
  if (!id) return;
  for (const m of [curMonth(), maxMonth()]){ const D = (S.meta.autoDone || {})[m]; if (!D || !(id in D)) continue;
    if (D[id] && ((S.meta.assigned[m] || {})[id] || 0) === D[id]){ setAssigned(m, id, 0); delete D[id]; } else if (!D[id] && !((S.meta.assigned[m] || {})[id])) delete D[id]; }
}
function autoPlan(){
  if (!S.meta || S.meta.autoPlan === false) return;
  const done = S.meta.autoDone = S.meta.autoDone || {}, fresh = S.meta.autoNew = S.meta.autoNew || {}; let changed = false;
  const wasP = passive; passive = true;
  try {
    for (const m of [curMonth(), maxMonth()]){
      const R = mandatoryFor(m), D = done[m] = done[m] || {}, A = S.meta.assigned[m] || {};
      for (const id in R){
        if (id in D) continue; changed = true;
        if (A[id]){ D[id] = 0; continue; }       // уже заплановано вручну — не чіпати
        setAssigned(m, id, R[id].amt); D[id] = R[id].amt; (fresh[m] = fresh[m] || []).includes(id) || fresh[m].push(id);
      }
    }
    if (snowSync()) changed = true;
    const old = addMonth(curMonth(), -2); for (const m in done) if (m < old){ delete done[m]; delete fresh[m]; changed = true; }
    if (changed) markDirty("meta");
  } finally { passive = wasP; }
}
function autoCard(){                          // повідомлення про щойно заплановані обов’язкові платежі
  const ids = ((S.meta.autoNew || {})[S.month] || []).filter(id => catById(id) && (S.meta.assigned[S.month] || {})[id]);
  if (!ids.length) return "";
  const A = S.meta.assigned[S.month], tot = ids.reduce((x, id) => x + A[id], 0), ic = { sched:"🔁", debt:"🧾", must:"📌" }, R = mandatoryFor(S.month);
  return '<div class="card auto-c"><div class="auto-h"><b>✨ Обов’язкові платежі вже в бюджеті</b><span class="num">' + eur(tot) + '</span></div>' +
    '<p class="muted">Програма сама запланувала на ' + lc(MONTHS[+S.month.slice(5, 7) - 1]) + ' регулярні платежі й борги. Суму можна змінити в категорії.</p>' +
    ids.map(id => { const c = catById(id); return '<div class="auto-r" data-act="openCat" data-id="' + id + '"><span>' + (ic[(R[id] || {}).why] || (c.pay ? "🧾" : "🔁")) + '</span><span class="auto-n" data-noi18n>' + esc(catIcon(c) + " " + c.name) + '</span><b class="num">' + eur(A[id]) + '</b></div>'; }).join("") +
    '<div class="auto-b"><button class="btn sec small" data-act="autoUndo">Скасувати</button><button class="btn small" data-act="autoOk">Зрозуміло</button></div></div>';
}
function renderBudget(){
  if (S.month > maxMonth()) S.month = maxMonth();
  topBar("Бюджет");
  const bs = budgetStart();
  if (S.month < bs){
    const R = repData(S.month), inc = R.inc[S.month] || 0, sp = R.sp[S.month] || 0, has = !!(inc || sp);
    $("view").innerHTML = '<div class="hero">' + monthPill() + '<div class="lbl">Готово до розподілу</div>' + bigAmount(0) +
      '<div class="sub">Бюджет ведеться з ' + MONTHS_GEN[+bs.slice(5, 7) - 1] + ' ' + bs.slice(0, 4) + ', тут нічого розподіляти.' + (has ? '<br>Факт: дохід <span class="num">' + eur(inc) + '</span>, витрати <span class="num">' + eur(sp) + '</span>' : "") + '</div>' +
      '<span class="badge">Історія</span></div>' +
      '<div class="tip"><div class="tt">' + (has ? "Статистика за " + monthLabel(S.month).toLowerCase() + " — у «Звітах»." : "За цей місяць даних немає. Історію додає імпорт виписки з банку (⚙ → «Імпорт виписки з банку»): на залишки й бюджет вона не впливає.") + '</div>' +
      '<button class="btn small" data-act="' + (has ? "toRep" : "settings") + '">' + (has ? "Звіт" : "Імпорт") + '</button></div>';
    return;
  }
  const C = compute(S.month), r = C.rta;
  let underTotal = 0; allCats().forEach(c => { if (!c.hidden) underTotal += C.per[c.id].under; });
  const nx = addMonth(S.month, 1), early = allTx().filter(t => !t.hist && !t.sys && t.cat === "rta" && t.amt > 0 && t.date.slice(0, 7) === S.month && incomeMonth(t) === nx);   // зарплата наприкінці місяця — для наступного
  const earlyS = early.reduce((a, t) => a + t.amt, 0), earlyPast = early.every(t => t.date <= todayStr());
  const farInc = C.skipped ? '<span class="far-inc">Заплановано +' + eur(C.skipped) + ' · врахується, коли настане ' + lc(MONTHS[+addMonth(S.month, -1).slice(5, 7) - 1]) + '</span>' : "";
  let h = '<div class="hero">' + monthPill() + '<div class="rta-why" data-act="rtaWhy" role="button"><div class="lbl">Готово до розподілу ⓘ</div>' + bigAmount(r, r < 0 ? "neg" : "") + '</div>' +
    '<div class="sub">Дохід за місяць: <span class="num">' + eur(C.income) + '</span>' + (farInc ? "<br>" + farInc : "") +
    (earlyS > 0 ? '<br><span class="futl" data-act="mNext" role="button" style="cursor:pointer">+' + eur(earlyS) + (earlyPast ? " уже надійшло" : " надійде") + ' — це дохід на ' + lc(MONTHS[+nx.slice(5, 7) - 1]) + ' ›</span>' : "") + (underTotal > 0 ? '<br>До цілей бракує: <span class="num">' + eur(underTotal) + '</span>' : "") + (S.month > curMonth() && S.meta.accounts.some(a => a.payCat && !a.closed) ? '<br><span style="font-size:12.5px">Майбутній місяць: борги пораховано за планом погашення</span>' : "") + '</div>' +
    '<span class="badge ' + (r > 0 ? "" : r < 0 ? "neg" : "pos") + '">' + (r > 0 ? "Дайте завдання кожному євро" : r < 0 ? "Розподілено більше, ніж є" : "Кожен євро має завдання ✓") + '</span>' + heroStats(C) + '</div>';
  if (!S.edit) h += autoCard() + monthSumCard();
  h += '<div class="actions">' + actBtn("plan", IC.spark, "План") + actBtn("moveAny", IC.swap, "Перемістити") +
       actBtn("sched", IC.repeat, "Регулярні") + actBtn("toggleEdit", S.edit ? IC.check : IC.edit, S.edit ? "Готово" : "Змінити", S.edit) + '</div>';
  if (!S.edit && WK.on()) h += '<button class="wk-cta" data-act="workCalc">⏱ Скільки годин роботи коштує покупка?</button>';
  if (!S.edit) h += nextStep(C) + backupTip() + a2hsTip();
  const idle = S.edit || S.showIdle ? new Set() : idleCats(C), DF = S.edit ? null : debtForecast(), dProg = {}; if (DF) DF.debts.forEach(d => { dProg[d.a.payCat] = d.prog; });
  S.meta.groups.forEach((g, gi) => {
    const cats = g.cats.filter(c => S.edit || (!c.hidden && !idle.has(c.id)));
    if (!cats.length && !S.edit) return;
    const sum = g.cats.reduce((s, c) => s + C.per[c.id].available, 0);
    const col = S.collapsed[g.id] && !S.edit;
    h += '<div class="sec-h' + (col ? " col" : "") + '" data-act="' + (S.edit ? "renameGroup" : "toggleGrp") + '" data-id="' + g.id + '"><span class="n">' + esc(g.name) + (S.edit ? " ✎" : "") + '</span><span class="s num">' + eur(sum) + '</span>' + (S.edit ? "" : '<span class="chev">▼</span>') + '</div>';
    if (col) return;
    h += '<div class="list">';
    cats.forEach((c, ci) => {
      const p = C.per[c.id], hint = targetHint(c, p), av = p.available;
      const cls = av < 0 ? "neg" : (p.under > 0 ? "warn" : av > 0 ? "pos" : "zero");
      const paidUp = c.pay && !S.edit && !av && p.paid > 0 && !p.under && !p.projected;      // борг цього місяця вже сплачено: сума праворуч, рядок коротший
      const sub = paidUp ? (p.debt ? "Борг " + eur(p.debt) : "Боргу немає ✓") : hint || (p.activity < 0 ? "Витрачено " + eur(-p.activity) : p.activity > 0 ? "Повернення " + eur(p.activity) : "");
      h += '<div class="row-i' + (c.hidden ? " hidden-cat" : "") + '" data-act="' + (S.edit ? "editCat" : "openCat") + '" data-id="' + c.id + '">' +
        avatar(catIcon(c), hue(c.id), ringFor(p.prog, p.under > 0)) +
        '<div class="m"><div class="t">' + esc(c.pay && !S.edit ? c.name.replace(PAY_RE, "") : c.name) + (c.hidden ? " · приховано" : "") + '</div>' + (sub ? '<div class="st w">' + esc(sub) + '</div>' : "") + (S.edit ? "" : c.pay && av >= 0 ? (dProg[c.id] > 0 && p.debt ? '<div class="pb"><i style="width:' + Math.round(dProg[c.id] * 100) + '%"></i></div>' : "") : rowBar(c, p)) + '</div>' +
        (S.edit
          ? '<div class="ed"><button class="mini" data-act="catUp" data-id="' + c.id + '"' + (ci === 0 && gi === 0 ? " disabled" : "") + '>↑</button><button class="mini" data-act="catDown" data-id="' + c.id + '">↓</button></div>'
          : paidUp ? '<div class="r"><div class="v num pos">✓ ' + eur(p.paid) + '</div><div class="st">сплачено</div></div>'
          : '<div class="r"><div class="v num ' + cls + '">' + eur(av) + '</div>' + (av < 0 && !c.pay && S.month >= curMonth() ? '<button type="button" class="cov-b" data-act="cover" data-id="' + c.id + '">покрити ›</button>' : c.pay ? '<div class="st">резерв</div>' : p.assigned ? '<div class="st num">виділено ' + eur(p.assigned) + '</div>' : "") + '</div>') + '</div>';
    });
    if (S.edit) h += '<div class="edit-row"><button class="btn sec small" data-act="addCat" data-id="' + g.id + '">＋ Категорія</button><div class="sp"></div><button class="mini" data-act="grpUp" data-id="' + g.id + '"' + (gi === 0 ? " disabled" : "") + '>↑</button><button class="mini" data-act="grpDown" data-id="' + g.id + '"' + (gi === S.meta.groups.length-1 ? " disabled" : "") + '>↓</button></div>';
    h += '</div>';
  });
  if (S.edit) h += '<button class="btn sec wide" style="margin-top:14px" data-act="addGroup">＋ Нова група</button>';
  else { const hid = allCats().filter(c => c.hidden).length;
    if (idle.size) h += '<button type="button" class="fut-h idle-h" data-act="idleToggle"><span class="fut-t"><b>' + L("Ще") + " " + idle.size + " " + plural(idle.size, "категорія", "категорії", "категорій") + " " + L("без руху") + '</b><small data-noi18n>' + esc(allCats().filter(c => idle.has(c.id)).slice(0, 4).map(c => c.name).join(", ")) + ' …</small></span>' + CHEV_D + '</button>';
    else if (S.showIdle) h += '<button type="button" class="linkbtn" data-act="idleToggle">Сховати категорії без руху</button>';
    h += '<div class="cat-tools"><button class="btn sec" data-act="addCat">＋ Категорія</button><button class="btn sec" data-act="toggleEdit">✎ Змінити</button></div>' +
      (hid ? '<button class="linkbtn" data-act="toggleEdit">' + hid + ' ' + plural(hid, "прихована категорія", "приховані категорії", "прихованих категорій") + ' — показати</button>' : ""); }
  const unc = allTx().filter(t => isUnc(t) && t.date.slice(0,7) === S.month);
  if (unc.length) h += '<div class="warnbox">⚠ ' + unc.length + ' транзакц. без категорії<div class="sp"></div><button class="chip" data-act="showUncat">Показати</button><button class="chip on" data-act="triage">Розібрати</button></div>';
  $("view").innerHTML = h;
}

/* ---------- Transaktionen ---------- */
/* Якщо майже всі операції йдуть з одного рахунку, його назву в кожному рядку не повторюємо: видно лише інші */
let mainA = null;
function mainAcc(){
  if (mainA !== null) return mainA; const since = addDays(todayStr(), -120), n = {}; let all = 0;
  for (const t of allTx()){ if (t.sys || t.date < since || debtAcc(t.acc)) continue; n[t.acc] = (n[t.acc] || 0) + 1; all++; }
  const top = Object.keys(n).sort((a, b) => n[b] - n[a])[0]; return mainA = all >= 15 && n[top] >= all * .85 ? top : "";
}
const accNm = id => id === mainAcc() ? "" : (accById(id) || {}).name || "";
function txAvatar(t){
  if (t.to) return (accById(t.to)||{}).payCat ? avatar("💳", "#7b5cf0") : avatar(IC.swap, "#8b92a1");
  if (t.sys && !t.cat) return avatar("🧾", "#ff6b8b");
  if (t.cat === "rta") return avatar(t.sys ? "⚖️" : "💰", "#2fd480");
  if (t.split) return avatar("✂️", "#8b92a1");
  const c = catById(t.cat);
  if (c) return avatar(catIcon(c), hue(c.id));
  return avatar(esc((t.payee || "?").trim().charAt(0).toUpperCase()), hue(t.payee || "?"));
}
function txTitle(t){
  if (t.to){ const to = accById(t.to) || {}; if (to.payCat && S.accFilter !== t.to) return esc(to.name || "?");     // платіж за боргом: головне — куди
    return esc((accById(t.acc)||{}).name || "?") + " → " + esc(to.name || "?"); }
  return esc(t.payee || (t.amt > 0 ? "Надходження" : "Витрата"));
}
function txSub(t){
  const im = t.cat === "rta" && t.amt > 0 ? incomeMonth(t) : null;
  if (im && im !== t.date.slice(0, 7))       // позначка місяця — першою, щоб її не обрізало
    return '<span class="futl">Дохід на ' + lc(MONTHS[+im.slice(5, 7) - 1]) + '</span>' + esc([accNm(t.acc), t.sched ? "🔁" : "", t.memo || ""].filter(Boolean).map(x => " · " + x).join(""));
  return txSub0(t);
}
function txSub0(t){
  if (t.to) return ((accById(t.to)||{}).payCat ? "Платіж за боргом" + (accNm(t.acc) ? " · " + esc(accNm(t.acc)) : "") : "Переказ") + (t.memo ? " · " + esc(t.memo) : "");
  if (t.split){ const ns = t.split.map(x => (catById(x.cat) || {}).name || "?"); return esc("Розділено: " + (ns.length > 2 ? ns.slice(0, 2).join(", ") + " +" + (ns.length - 2) : ns.join(", ")) + (accNm(t.acc) ? " · " + accNm(t.acc) : "") + (t.memo ? " · " + t.memo : "")); }
  const parts = [t.cat === "rta" ? "Готово до розподілу" : t.cat ? ((catById(t.cat)||{}).name || "Видалена категорія") : t.sys ? "Борг" : "⚠ Без категорії", t.sys && !t.cat ? (accById(t.acc) || {}).name || "" : accNm(t.acc)];
  if (t.sched) parts.push("🔁");
  if (t.memo) parts.push(t.memo);
  return esc(parts.filter(Boolean).join(" · "));
}
function schedTitle(s){
  if (s.to) return esc((accById(s.acc)||{}).name || "?") + " → " + esc((accById(s.to)||{}).name || "?");
  return esc(s.payee || (catById(s.cat)||{}).name || (s.amt > 0 ? "Надходження" : "Витрата"));
}
function schedRow(s, attr){
  const c = s.to ? null : catById(s.cat), plus = s.amt > 0 && !s.to;
  const av = s.to ? avatar(IC.swap, "#8b92a1") : s.cat === "rta" ? avatar("💰", "#2fd480") : c ? avatar(catIcon(c), hue(c.id)) : avatar("🔁", "#8b92a1");
  return '<div class="row-i" ' + attr + '>' + av + '<div class="m"><div class="t">' + schedTitle(s) + '</div><div class="st">' + FREQ[s.freq] + " · наступний " + shortDate(s.next) + (s.until ? " · до " + shortDate(s.until) : "") + '</div>' + (!s.to && s.amt < 0 && RARE[s.freq] ? '<div class="st">≈ ' + eur(Math.ceil(-s.amt / RARE[s.freq])) + '/' + L("міс") + '</div>' : "") + '</div><div class="r"><div class="v num amt ' + (plus ? "in" : "") + '">' + (plus ? "+" : "") + eur(s.to ? -s.amt : s.amt) + '</div></div></div>';
}
function txRowHtml(t, today){
  let amt = t.amt; if (t.to && S.accFilter === t.to) amt = -t.amt; if (t.split && S.catFilter && S.catFilter !== "__none") amt = catAmt(t, S.catFilter);
  return '<div class="row-i' + (t.date > today ? " fut" : "") + '" data-act="editTx" data-id="' + t.id + '">' + txAvatar(t) + '<div class="m"><div class="t">' + txTitle(t) + '</div><div class="st">' + txSub(t) + '</div></div><div class="r"><div class="v num amt ' + (amt > 0 ? "in" : "") + '">' + (amt > 0 ? "+" : "") + eur(amt) + '</div>' + (t.fx ? '<span class="fxv num">' + fxStr(t.fx) + '</span>' : "") + (t.amt < 0 && !t.to && !t.sys ? wkTag(-t.amt, t.date.slice(0, 7)) : "") + '</div></div>';
}
/* Календар і місяці: скільки прийшло й пішло (переказ на борг — теж «пішло»; перекази між своїми рахунками не рахуються) */
const debtPaid = t => t.to && debtAcc(t.to) && !debtAcc(t.acc) ? -t.amt : 0;      // платіж за боргом: гроші з рахунку йдуть, хоч це й не витрата
function txFlow(t, acc){                      // [прийшло, пішло, куплено в борг, без запису] — ті самі правила, що й у «Звітах»
  if (isTech(t)) return !acc && isAdj(t) && t.date <= todayStr() && !dupAdj(t) ? [0, 0, 0, -t.amt] : null;
  if (acc){
    if (t.to === acc) return [-t.amt, 0];
    if (t.acc !== acc) return null;
    if (t.to) return [0, -t.amt];
  } else {
    if (t.to){ const d = debtAcc(t.to), f = debtAcc(t.acc); return d === f ? null : [0, d ? -t.amt : t.amt]; }
    if (debtAcc(t.acc)) return t.cat && t.cat !== "rta" ? [0, 0, -t.amt] : null;        // гроші з рахунку ще не пішли: підуть платежем за борг
  }
  if (t.amt > 0) return !t.cat || t.cat === "rta" ? [t.amt, 0] : [0, -t.amt];
  return [0, -t.amt];
}
function catFlow(t, cat){                     // лише частина операції в цій категорії; повернення — як дохід
  if (t.sys) return null;
  if (t.to){ const a = accById(t.to); return a && a.payCat === cat && !debtAcc(t.acc) ? [0, -t.amt] : null; }   // платіж за боргом
  const v = tparts(t).reduce((s, x) => s + (x.cat === cat ? x.amt : 0), 0); if (!v) return null;
  return cat === "rta" ? [v, 0] : [0, -v];
}
const calHit = (t, acc, cat) => (!acc || t.acc === acc || t.to === acc) && (!cat || !!catFlow(t, cat));
function flowsBy(keyLen, prefix, acc, cat){  // keyLen 10 — по днях, 7 — по місяцях
  const R = {}, T = { inc:0, out:0, cr:0, lost:0, n:0 };
  for (const t of allTx()){
    if (!t.date.startsWith(prefix)) continue;
    const f = cat ? (calHit(t, acc, "") ? catFlow(t, cat) : null) : txFlow(t, acc); if (!f || !f.some(Boolean)) continue;
    const k = t.date.slice(0, keyLen), r = R[k] = R[k] || { inc:0, out:0, cr:0, lost:0, n:0 };
    [r, T].forEach(o => { o.inc += f[0]; o.out += f[1]; o.cr += f[2] || 0; o.lost += f[3] || 0; if (!f[3]) o.n++; });
  }
  return { R, T };
}
const cnum = v => { const a = Math.abs(v); return (v < 0 ? "−" : "") + (a >= 100000 ? NF0.format(Math.round(a / 100)) : NF.format(a / 100)).replace(/[\u00a0\u202f ]/g, "\u00a0"); };
function totsHtml(T){
  const out = T.out + T.lost, net = T.inc - out, nt = (T.lost ? [L("без запису") + " " + eur(T.lost)] : []).concat(T.cr > 0 ? ['<span class="cr">' + L("куплено в борг") + " " + eur(T.cr) + '</span>'] : []);
  return '<div class="cal-sum"><div><small>Дохід</small><b class="num pos">+' + eur(T.inc) + '</b></div><div><small>Витрати</small><b class="num neg">−' + eur(out) + '</b></div><div><small>Разом</small><b class="num' + (net < 0 ? " neg" : net > 0 ? " pos" : "") + '">' + (net > 0 ? "+" : "") + eur(net) + '</b></div></div>' +
    (nt.length ? '<p class="cal-nt num">' + nt.join(" · ") + '</p>' : "");
}
function calHead(title, prev, next, lab){
  return '<div class="cal-head tx-pnav"><h2>' + title + '</h2><div class="cal-nb"><button type="button" data-act="' + prev + '" aria-label="' + lab[0] + '">‹</button><button type="button" data-act="' + next + '" aria-label="' + lab[1] + '">›</button></div></div>';
}
function txCalHtml(){
  const m = S.txM || (S.txM = curMonth()), acc = S.accFilter || "", cat = calCatOk(), F = flowsBy(10, m, acc, cat), today = todayStr();
  const first = new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, 1), lead = (first.getDay() + 6) % 7, days = daysIn(m);
  if (!S.txDay || S.txDay.slice(0, 7) !== m) S.txDay = today.slice(0, 7) === m ? today : "";
  const mx = Math.max(1, ...Object.values(F.R).map(r => Math.max(0, r.out)));
  let g = '<div class="cal">' + WD.slice(1).concat(WD[0]).map((w, i) => '<div class="cal-w' + (i > 4 ? " we" : "") + '">' + esc(w) + '</div>').join("");
  for (let i = 0; i < lead; i++) g += '<div class="cal-d out"></div>';
  for (let d = 1; d <= days; d++){
    const k = m + "-" + String(d).padStart(2, "0"), r = F.R[k], wd = (lead + d - 1) % 7;
    const inc = r ? r.inc + Math.max(0, -r.out) : 0, out = r ? Math.max(0, r.out) : 0, heat = out ? Math.round(6 + 22 * Math.sqrt(out / mx)) : 0;
    g += '<button type="button" class="cal-d' + (k === today ? " today" : "") + (k === S.txDay ? " sel" : "") + (k > today ? " fut" : "") + (wd > 4 ? " we" : "") + '" data-day="' + k + '" aria-label="' + esc(dayLabel(k)) + '"><span class="cal-n">' + d + '</span>' +
      (inc ? '<span class="cal-i num">+' + cnum(inc) + '</span>' : "") + (out ? '<span class="cal-o num">' + cnum(out) + '</span>' : "") + (r && r.cr > 0 ? '<span class="cal-c num">' + cnum(r.cr) + '</span>' : "") + '</button>';
  }
  g += '</div>';
  let h = calHead(capMonth(m) + ' <span>' + m.slice(0, 4) + '</span>', "txPrev", "txNext", ["попередній місяць", "наступний місяць"]) + totsHtml(F.T) +
    '<div class="card cal-card">' + g + '</div>';
  if (S.txDay){
    const L = allTx().filter(t => t.date === S.txDay && calHit(t, acc, cat)).sort((a, b) => (b.ts || 0) - (a.ts || 0)), r = F.R[S.txDay];
    h += '<div class="cal-dayh"><b>' + dayLabel(S.txDay) + '</b>' + (r ? '<span class="num">' + (r.inc ? '<i class="pos">+' + eur(r.inc) + '</i>' : "") + (r.out > 0 ? '<i class="neg">−' + eur(r.out) + '</i>' : "") + (r.cr > 0 ? '<i class="cr">' + LT("у борг {x}", { x: eur(r.cr) }) + '</i>' : "") + '</span>' : "") + '</div>' +
      (L.length ? '<div class="list">' + L.map(t => txRowHtml(t, today)).join("") + '</div>' : '<div class="card empty" style="padding:16px">Цього дня операцій немає.</div>');
  } else h += '<p class="muted" style="font-size:13px;margin:12px 6px">Торкніться дня, щоб побачити його операції.</p>';
  return h;
}
function txMonHtml(){
  const y = S.txY || (S.txY = todayStr().slice(0, 4)), acc = S.accFilter || "", cat = calCatOk(), F = flowsBy(7, y, acc, cat), nowM = curMonth();
  const ms = []; for (let k = 12; k >= 1; k--){ const m = y + "-" + String(k).padStart(2, "0"); if (m <= nowM && (F.R[m] || m === nowM)) ms.push(m); }
  const mx = Math.max(1, ...ms.map(m => F.R[m] ? Math.max(F.R[m].inc, F.R[m].out + F.R[m].lost) : 0));
  let h = calHead(y, "txYPrev", "txYNext", ["попередній рік", "наступний рік"]) + totsHtml(F.T);
  h += ms.length ? '<div class="list mon-l">' + ms.map(m => {
    const r = F.R[m] || { inc:0, out:0, lost:0, n:0 }, o0 = r.out + r.lost, net = r.inc - o0, out = Math.max(0, o0), inc = r.inc + Math.max(0, -o0);
    return '<div class="row-i mon-r" data-act="txMonOpen" data-id="' + m + '"><div class="mon-top"><div><b>' + capMonth(m) + '</b><small>' + (r.n || 0) + ' ' + plural(r.n || 0, "операція", "операції", "операцій") + '</small></div><b class="num' + (net < 0 ? " neg" : net > 0 ? " pos" : "") + '">' + (net > 0 ? "+" : "") + eur(net) + '</b></div>' +
      '<div class="mon-bar"><div><i class="pos" style="width:' + (inc / mx * 100).toFixed(1) + '%"></i></div><span class="num">+' + eur(inc) + '</span></div><div class="mon-bar"><div><i class="neg" style="width:' + (out / mx * 100).toFixed(1) + '%"></i></div><span class="num">−' + eur(out) + '</span></div></div>';
  }).join("") + '</div>' : '<div class="card empty">За цей рік операцій немає.</div>';
  return h + (S.meta.incNext ? '<p class="muted" style="font-size:12.5px;margin:10px 6px">Тут усе за датами операцій. У «Звітах» зарплата наприкінці місяця може рахуватися на наступний місяць, тому суми можуть відрізнятися.</p>' : "");
}
const calCatOk = () => { const c = S.calCat; if (c && c !== "rta" && !catById(c)) S.calCat = ""; return S.calCat || ""; };
/* ---------- Фільтри транзакцій: один рядок чіпів. Назва — поки фільтр вимкнено, значення — коли ввімкнено ---------- */
const tfChip = (id, name, val, opts) => '<label class="tf' + (val ? " on" : "") + '"><span>' + (val || name) + '</span>' + CHEV_D + '<select id="' + id + '" aria-label="' + name + '">' + opts + '</select></label>';
const tfOpt = (v, l, cur) => '<option value="' + v + '"' + (v === cur ? " selected" : "") + '>' + l + '</option>';
const txViewSeg = vw => '<div class="tx-h"><div class="seg tx-view" id="fView">' + [["list","Список"],["cal","Календар"],["mon","Місяці"]].map(([k, l]) => '<button data-v="' + k + '"' + (vw === k ? ' class="on"' : "") + '>' + l + '</button>').join("") + '</div>' +
  (vw === "list" ? '<button type="button" class="tx-sb' + (S.txFind || S.search ? " on" : "") + '" data-act="txFind" aria-label="Пошук">' + IC.search + '</button>' : "") + '</div>';
const mLabY = m => capMonth(m) + (m.slice(0, 4) === todayStr().slice(0, 4) ? "" : " " + m.slice(0, 4));
function tfPer(){
  const per = S.txPer || "all", cur = per === "m" ? S.txM : per, ms = []; for (let k = 0; k < 18; k++) ms.push(addMonth(curMonth(), -k)); if (per === "m" && !ms.includes(S.txM)) ms.push(S.txM);
  return tfChip("fPer", "Час", per === "m" ? mLabY(S.txM) : per === "r" ? "Дати" : "", tfOpt("all", "Увесь час", cur) + tfOpt("r", "Вибрати дати…", cur) + ms.map(m => tfOpt(m, mLabY(m), cur)).join(""));
}
const tfKind = () => { const k = S.txKind || "all"; return tfChip("fKind", "Тип", k === "out" ? "Витрати" : k === "in" ? "Доходи" : "", tfOpt("all", "Усі", k) + tfOpt("out", "Витрати", k) + tfOpt("in", "Доходи", k)); };
const tfAcc = () => { const a = S.accFilter && accById(S.accFilter); return tfChip("fAcc", "Рахунок", a ? '<i data-noi18n>' + esc(a.name) + '</i>' : "", tfOpt("", "Усі рахунки", S.accFilter || "") + S.meta.accounts.filter(x => !x.closed || x.id === S.accFilter).map(x => tfOpt(x.id, esc(x.name), S.accFilter)).join("")); };
const tfCat = () => { const cc = calCatOk(), c = cc && cc !== "rta" ? catById(cc) : null;
  return tfChip("fCat", "Категорія", cc === "rta" ? "Дохід" : c ? '<i data-noi18n>' + esc(catIcon(c) + " " + c.name) + '</i>' : "", tfOpt("", "Усі категорії", cc) + tfOpt("rta", "💰 Дохід", cc) +
    S.meta.groups.map(g => { const cs = g.cats.filter(x => !x.hidden || x.id === cc); return cs.length ? '<optgroup label="' + esc(g.name) + '">' + cs.map(x => tfOpt(x.id, esc(catIcon(x) + " " + x.name), cc)).join("") + '</optgroup>' : ""; }).join("")); };
const tfReset = () => S.accFilter || calCatOk() || ((S.txView || "list") === "list" && ((S.txKind || "all") !== "all" || (S.txPer || "all") !== "all")) ? '<button type="button" class="tf-x" data-act="tfReset" aria-label="Скинути фільтри">✕</button>' : "";
function tfBind(){
  const on = (id, fn) => { if ($(id)) $(id).onchange = e => { fn(e.target.value); S.txLimit = 60; haptic(); renderTx(); }; };
  on("fPer", v => { if (v === "all" || v === "r") S.txPer = v; else { S.txPer = "m"; S.txM = v; } }); on("fKind", v => { S.txKind = v; }); on("fAcc", v => { S.accFilter = v; }); on("fCat", v => { S.calCat = v; });
  segBind($("fView"), v => { S.txView = v; S.txLimit = 60; window.scrollTo(0, 0); renderTx(); });
}
/* Перехід до операцій з іншого екрана: старі фільтри не заважають новому */
function txClear(){ S.accFilter = ""; S.catFilter = ""; S.calCat = ""; S.search = ""; S.txKind = "all"; S.txPer = "all"; S.txFind = false; S.txView = "list"; S.txLimit = 60; }
/* ---------- Пошук: кожне слово має знайтися. Число — це сума («1076» знайде 1 076,50 € і 10,76 €), «>100», «20-50», дата «24.12»; назви — і кирилицею («лідл») ---------- */
let SXC = new WeakMap();                       // готовий текст операції для пошуку; скидається після кожної зміни даних
function sxOf(t){
  let o = SXC.get(t); if (o) return o;
  const f = [t.payee, t.memo, (accById(t.acc) || {}).name, t.to ? (accById(t.to) || {}).name : ""]; tparts(t).forEach(x => f.push(x.cat === "rta" ? L("Дохід") : (catById(x.cat) || {}).name, x.memo));
  const a = [t.amt].concat((t.split || []).map(x => x.amt), t.fx ? [t.fx.amt] : []).map(x => Math.abs(x || 0));
  o = { s: sxFold(f.filter(Boolean).join(" \n ")), a, k: null, w: () => o.k || (o.k = normTxt(f.filter(Boolean).join(" ")).split(" ").map(skel)) };
  SXC.set(t, o); return o;
}
const sxFold = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/[’ʼ`´]/g, "'");
const sxNum = w => { const m = /^(\d{1,3}(?:[.,'’]\d{3})+|\d+)(?:[.,](\d{0,2}))?$/.exec(w); return m ? { i: m[1].replace(/\D/g, ""), f: m[2] } : null; };
const sxCent = w => { const n = sxNum(w); return n ? +n.i * 100 + +((n.f || "") + "00").slice(0, 2) : null; };
function sxTest(q){                            // запит → перевірка операції
  const W = q.replace(/[\u00a0\u202f]/g, " ").replace(/€|\beur\b/gi, " ").replace(/(\d) (?=\d{3}(?:\D|$))/g, "$1").replace(/([<>]=?|≥|≤)\s+(?=\d)/g, "$1").trim().split(/\s+/).filter(Boolean).map(w0 => {
    const w = w0.replace(/^[-−–+](?=\d)/, ""), T = []; let m;
    if (m = /^(>=?|<=?|≥|≤)(.+)$/.exec(w)){ const c = sxCent(m[2]); if (c != null){ const up = m[1][0] === ">" || m[1] === "≥", eq = m[1].length > 1 || /[≥≤]/.test(m[1]); return (t, o) => up ? (eq ? o.a[0] >= c : o.a[0] > c) : (eq ? o.a[0] <= c : o.a[0] < c); } }
    if (m = /^([\d.,]+)[-–—]([\d.,]+)$/.exec(w)){ const a = sxCent(m[1]), b = sxCent(m[2]); if (a != null && b != null && a <= b) T.push((t, o) => o.a[0] >= a && o.a[0] <= b); }
    const n = sxNum(w); if (n){ const i = String(+n.i), x = n.f; T.push((t, o) => o.a.some(c => { const e = String(Math.floor(c / 100)); return x == null ? e.startsWith(i) || (i.length > 2 && String(c) === i) : e === i && pad2(c % 100).startsWith(x); })); }
    if (m = /^(\d{1,2})\.(\d{1,2})(?:\.(\d{2}|\d{4})?)?$/.exec(w)){ const d = "-" + pad2(+m[2]) + "-" + pad2(+m[1]), y = m[3] ? (m[3].length === 2 ? "20" : "") + m[3] : ""; T.push(t => t.date.endsWith(d) && t.date.startsWith(y)); }
    const f = sxFold(w); T.push((t, o) => o.s.includes(f));
    if (!/\d/.test(w)){ const k = skel(w), al = SK_ALIAS[k] && skel(SK_ALIAS[k]); if (k.length > 1) T.push((t, o) => o.w().some(x => x === k || x === al || (k.length > 2 && x.includes(k)))); }
    return (t, o) => T.some(g => g(t, o));
  });
  return t => { const o = sxOf(t); return W.every(g => g(t, o)); };
}
const sxTyping = () => { const i = $("fSearch"); return !!i && document.activeElement === i && !!$("txBody"); };
/* keep: набирають у пошуку — оновлюємо лише список. Поле не чіпаємо, інакше iPhone щоразу відкриває нову клавіатуру з літерами */
function renderTx(keep){
  topBar("Транзакції");
  const vw = S.txView || "list";
  if (vw !== "list"){
    let h = txViewSeg(vw) + '<div class="tf-row">' + tfAcc() + tfCat() + tfReset() + '</div>';
    h += vw === "cal" ? txCalHtml() : txMonHtml();
    $("view").innerHTML = h;
    tfBind();
    $("view").querySelectorAll(".cal-d[data-day]").forEach(b => b.onclick = () => { S.txDay = S.txDay === b.dataset.day ? "" : b.dataset.day; haptic(); renderTx(); });
    return;
  }
  let list = allTx();
  if (S.accFilter) list = list.filter(t => t.acc === S.accFilter || t.to === S.accFilter);
  if (S.catFilter === "__none") list = list.filter(isUnc);
  else if (S.catFilter) list = list.filter(t => hasCat(t, S.catFilter) && t.date.slice(0,7) === S.month);
  const tk = S.txKind || "all", per = S.txPer || "all";
  if (!S.txM) S.txM = curMonth();
  if (!S.txFrom){ S.txFrom = curMonth() + "-01"; S.txTo = todayStr(); }
  if (per === "m") list = list.filter(t => t.date.slice(0, 7) === S.txM);
  else if (per === "r") list = list.filter(t => t.date >= S.txFrom && t.date <= S.txTo);
  const cf = calCatOk(); if (cf) list = list.filter(t => cf === "rta" ? t.cat === "rta" && !t.sys : hasCat(t, cf) || !!(t.to && (accById(t.to) || {}).payCat === cf));
  if (tk === "out") list = list.filter(t => t.amt < 0 && !t.to && !t.sys);
  else if (tk === "in") list = list.filter(t => t.amt > 0 && !t.to && !t.sys);
  if (S.search.trim()) list = list.filter(sxTest(S.search));
  list.sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : (b.ts||0) - (a.ts||0));
  let h = txViewSeg("list") + (S.txFind || S.search ? '<label class="search tx-srch">' + IC.search + '<input type="text" id="fSearch" placeholder="Магазин, коментар, сума" value="' + esc(S.search) + '" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><button type="button" class="iconx" data-act="txClr" aria-label="Очистити пошук">✕</button></label>' : "") +
    '<div class="tf-row">' + tfPer() + tfKind() + tfAcc() + tfCat() + tfReset() + '</div>' +
    (per === "m" ? '<div class="tx-pnav"><button data-act="txPrev" aria-label="попередній місяць">‹</button><b>' + monthLabel(S.txM) + '</b><button data-act="txNext" aria-label="наступний місяць">›</button></div>' : "") +
    (per === "r" ? '<div class="tx-dates"><input type="date" id="fFrom" value="' + S.txFrom + '" aria-label="з"><span>–</span><input type="date" id="fTo" value="' + S.txTo + '" aria-label="по"></div>' : "");
  const head = h; h = "";
  if ((tk !== "all" || per !== "all" || cf || S.search.trim()) && list.length){
    const inS = list.reduce((a, t) => a + (t.amt > 0 && !t.to && !t.sys ? t.amt : 0), 0), outS = list.reduce((a, t) => a - (t.amt < 0 && !t.to && !t.sys ? t.amt : 0), 0), debS = list.reduce((a, t) => a + debtPaid(t), 0);
    const parts = tk === "out" ? ["Витрати: <b class=\"num\">" + eur(outS) + "</b>" + wkTag(outS, per === "m" ? S.txM : curMonth(), true)] : tk === "in" ? ["Доходи: <b class=\"num\">" + eur(inS) + "</b>"] : [inS || !outS && !debS ? "Доходи: <b class=\"num\">+" + eur(inS) + "</b>" : "", outS || !inS && !debS ? (inS || !outS ? "витрати" : "Витрати") + ": <b class=\"num\">−" + eur(outS) + "</b>" : "", debS ? (inS || outS ? "борги" : "Платежі за боргами") + ": <b class=\"num\">−" + eur(debS) + "</b>" : ""].filter(Boolean);
    h += '<div class="tx-tot">' + parts.join(" · ") + " · " + list.length + " " + plural(list.length, "операція", "операції", "операцій") + '</div>'; }
  const uncN = !S.catFilter && !S.accFilter && !S.search ? allTx().filter(isUnc).length : 0;
  if (uncN) h += '<div class="warnbox">⚠ ' + uncN + ' ' + plural(uncN, "транзакція", "транзакції", "транзакцій") + ' без категорії<div class="sp"></div><button class="chip" data-act="showUncat">Показати</button><button class="chip on" data-act="triage">Розібрати</button></div>';
  if (S.catFilter) h += '<div style="margin:0 2px 6px"><button class="chip" data-act="clearCatFilter">' + (S.catFilter === "__none" ? "Без категорії" : esc((catById(S.catFilter)||{}).name) + " · " + monthLabel(S.month)) + ' ✕</button></div>';
  if (S.accFilter) h += '<div class="hero" style="padding:8px 0 4px"><div class="lbl" style="margin-top:0">' + esc((accById(S.accFilter)||{}).name) + '</div>' + bigAmount(accBalance(S.accFilter)) + (futureOf(S.accFilter) ? '<div class="sub num">з майбутніми операціями: ' + eur(accBalance(S.accFilter, true)) + '</div>' : "") + '</div>';
  const up = (!S.accFilter && !S.catFilter && !S.search && !cf && per === "all") ? S.meta.sched.filter(s => s.next && FREQ[s.freq]).sort((a, b) => a.next < b.next ? -1 : 1) : [];
  if (up.length) h += '<div class="day">Заплановані</div><div class="list">' + up.slice(0, 3).map(s => schedRow(s, 'data-act="editSched" data-id="' + s.id + '"')).join("") +
    (up.length > 3 ? '<div class="row-i" data-act="sched"><div class="m"><div class="t" style="color:var(--accent)">Усі регулярні платежі (' + up.length + ')</div></div></div>' : "") + '</div>';
  if (!list.length) h += allTx().length ? '<div class="card empty" style="margin-top:12px">Нічого не знайдено.' + (S.search.trim() && (tk !== "all" || per !== "all" || cf || S.accFilter || S.catFilter) ? '<br><button type="button" class="linkbtn" data-act="tfOnly">Шукати без фільтрів</button>' : S.search.trim() ? "" : '<br><button type="button" class="linkbtn" data-act="tfReset">Скинути фільтри</button>') + '</div>' : '<div class="card empty" style="margin-top:12px">Транзакцій ще немає.<br>Натисніть ＋ унизу, щоб додати першу.</div>';
  let curDay = null, open = false, shown = 0; const today = todayStr();
  const fut = per !== "m" ? list.filter(t => t.date > today) : [];   // операції з майбутньою датою — згорнуті, поки не торкнешся
  if (fut.length >= 3 && !S.accFilter && !S.catFilter && !S.search && !cf && tk === "all") h += seriesCard();
  if (fut.length >= 2 && !S.search.trim()){
    const fi = fut.reduce((a, t) => a + (t.amt > 0 && !t.to ? t.amt : 0), 0), fo = fut.reduce((a, t) => a + (t.amt < 0 && !t.to ? -t.amt : debtPaid(t)), 0);
    h += '<button class="fut-h' + (S.showFut ? " on" : "") + '" data-act="futToggle"><span class="fut-i">📅</span><span class="fut-t"><b>Заплановано наперед</b><small>' + fut.length + ' ' + plural(fut.length, "операція", "операції", "операцій") + ' · до ' + shortDate(fut[0].date) + '</small></span><span class="fut-s num">' + (fi ? '<span class="pos">+' + eur(fi) + '</span>' : "") + (fo ? '<span>−' + eur(fo) + '</span>' : "") + '</span><svg viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>';
    if (!S.showFut){ const fs = new Set(fut); list = list.filter(t => !fs.has(t)); }
  }
  for (const t of list){
    if (shown++ >= S.txLimit) break;
    if (t.date !== curDay){ if (open) h += '</div>'; h += '<div class="day">' + dayLabel(t.date) + (t.date > today ? ' <span class="futl">· майбутня дата</span>' : t.hist ? ' <span class="futl">· історія</span>' : "") + '</div><div class="list">'; open = true; curDay = t.date; }
    h += txRowHtml(t, today);
  }
  if (open) h += '</div>';
  if (list.length > S.txLimit) h += '<button class="btn sec wide" style="margin-top:12px" data-act="more">Показати ще</button>';
  if (keep === true && $("txBody")){ $("txBody").innerHTML = h; return; }
  $("view").innerHTML = head + '<div id="txBody">' + h + '</div>';
  tfBind();
  if ($("fFrom")){ const dset = () => { let a = $("fFrom").value, b = $("fTo").value; if (!a || !b) return; if (a > b) [a, b] = [b, a]; S.txFrom = a; S.txTo = b; S.txLimit = 60; renderTx(); }; $("fFrom").onchange = dset; $("fTo").onchange = dset; }
  if (list.length) try { SW.peek(); } catch(_){}
  const fi = $("fSearch"); if (fi){ let st; const go = () => { clearTimeout(st); if (S.tab !== "tx" || !fi.isConnected || S.search === fi.value) return; S.search = fi.value; S.txFind = true; S.txLimit = 60; renderTx(true); };
    fi.oninput = () => { clearTimeout(st); st = setTimeout(go, 120); }; fi.onblur = go; fi.onkeydown = e => { if (e.key === "Enter"){ e.preventDefault(); go(); fi.blur(); } }; }
}

/* ---------- Konten ---------- */
function renderAcc(){
  topBar("Рахунки");
  const accs = S.meta.accounts, isD = a => !!(a.payCat && catById(a.payCat)), bal = {};
  let money = 0, debts = 0;
  accs.forEach(a => { const b = bal[a.id] = accBalance(a.id); if (isD(a)) debts += b; else money += b; });
  const total = money + debts, P = compute(curMonth()).per;
  let h = '<div class="hero"><div class="lbl" style="margin-top:0">Чиста вартість</div>' + bigAmount(total, total < 0 ? "neg" : "") +
    '<div class="sub num">' + (debts ? "Гроші " + eur(money) + " · Борги " + eur(-debts) : "Усі рахунки") + '</div>' + (worthSeries(12).length >= 2 ? '<button class="linkbtn hero-lnk" data-act="worth">📈 Як змінювались гроші й борги</button>' : "") + '</div>';
  h += '<div class="actions">' + actBtn("addAcc", IC.plus, "Рахунок") + actBtn("addDebt", IC.debt, "Борг") + actBtn("xferTx", IC.swap, "Переказ") + actBtn("txAll", IC.card, "Операції") + '</div>';
  const row = (a, dim) => {
    const b = bal[a.id], d = isD(a), fu = d ? null : futureOf(a.id);
    const lim = a.limit || 0, used = -b, limBar = lim && used > 0 ? '<div class="pb ' + (used > lim ? "neg" : used > lim * .8 ? "warn" : "lim") + '"><i style="width:' + Math.round(clamp01(used / lim) * 100) + '%"></i></div>' : "";
    const rsv = d ? Math.max(0, P[a.payCat].available) : 0;
    if (d && a.needsCheck) return '<div class="row-i" data-act="openDebt" data-id="' + a.id + '">' + avatar(ACC_ICON[a.type] || "🧾", hue(a.id)) + '<div class="m"><div class="t">' + esc(a.name) + '</div><div class="st w" style="color:var(--warn-t,var(--warn))">⚠ Суму боргу не звірено: торкніться → «Звірити борг»</div></div><div class="r"><div class="v num">?</div></div></div>';
    const sub = d ? [endOf[a.id] ? "Закриється " + MONTHS[+endOf[a.id].slice(5, 7) - 1] + " " + endOf[a.id].slice(0, 4) + " · " + inMonths(endOf[a.id]) : "", lim ? "Ліміт " + eur(lim) + " · вільно " + eur(Math.max(0, lim - used)) : "", rsv ? "резерв " + eur(rsv) : ""].filter(Boolean).join(" · ") || (owedOf[a.id] > 0 ? "Без плану погашення" : "")
      : lim ? (b < 0 ? "У мінусі " + eur(-b) + " з ліміту " + eur(lim) + (b < -lim ? " · перевищено!" : "") : (ACC_TYPES[a.type] || "").split(" (")[0] + " · ліміт " + eur(lim) + ", доступно " + eur(b + lim)) : (ACC_TYPES[a.type] || "").split(" (")[0];
    const bar = d ? (lim ? limBar : progOf[a.id] != null && b < 0 ? '<div class="pb"><i style="width:' + Math.round(progOf[a.id] * 100) + '%"></i></div>' : "") : limBar;
    const ds = d && !dim ? stOf[a.id] : null;
    return '<div class="row-i' + (dim ? " hidden-cat" : "") + '" data-act="' + (d && !dim ? "openDebt" : "openAcc") + '" data-id="' + a.id + '">' + avatar(ACC_ICON[a.type] || "🏦", dim ? "#8b92a1" : hue(a.id)) + '<div class="m"><div class="t">' + esc(a.name) + '</div>' + (ds ? '<div class="st dps ' + ds.cls + '">' + ds.txt + (d && !dim && !accBalance(a.id, true) ? ' <button class="arch-b" data-act="archAcc" data-id="' + a.id + '">🗄 В архів</button>' : "") + '</div>' : "") + '<div class="st' + (d || lim ? " w" : "") + '">' +
      sub + (fu ? '</div><div class="st w"><span class="futl">' + (fu.sum > 0 ? "+" : "") + eur(fu.sum) + ' ' + L("заплановано з") + ' ' + shortDate(fu.next) + '</span>' : "") + (!d && !dim ? ((f) => f.first ? '<span class="negl"> · ⚠ ' + shortDate(f.first.e.date) + ': ' + eur(f.low.bal) + '</span>' : "")(accForecast(a.id)) : "") + '</div>' + bar + '</div><div class="r">' + (accCur(a.id) ? '<div class="v num ' + (b < 0 ? "neg" : "") + '">' + curStr(accNative(a.id), a.cur) + '</div><div class="st num">≈ ' + eur(b) + '</div>' : '<div class="v num ' + (b < 0 ? "neg" : "") + '">' + eur(b) + '</div>') + '</div></div>';
  };
  const cash = accs.filter(a => !a.closed && !isD(a)), dl = accs.filter(a => !a.closed && isD(a)), closed = accs.filter(a => a.closed && !a.deleted);
  const F = dl.length ? debtForecast() : null, endOf = {}, progOf = {}, stOf = {}, owedOf = {}; if (F) F.debts.forEach(d => { progOf[d.a.id] = d.prog; owedOf[d.a.id] = d.owed; stOf[d.a.id] = debtMonthStatus(d.a, d, P); if (d.owed > 0 && d.end) endOf[d.a.id] = d.end; });
  const PP = F && snowOn() ? payPlan(S.meta.snow.total, S.meta.snow.order) : null; if (PP) PP.ds.forEach(x => { if (x.end) endOf[x.a.id] = x.end; });          // план діє: дати за ним
  const goals = allCats().filter(c => !c.hidden && !c.pay && c.target && c.target.amt && (c.target.type === "date" || c.target.type === "balance"));
  let saved = 0; goals.forEach(c => { saved += Math.max(0, P[c.id].available); });
  const goalRow = c => { const p = P[c.id], tg = c.target, pct = Math.round(clamp01(Math.max(0, p.available) / tg.amt) * 100);
    return '<div class="row-i" data-act="openGoal" data-id="' + c.id + '">' + avatar(catIcon(c), hue(c.id), ringFor(p.prog, p.under > 0)) + '<div class="m"><div class="t">' + esc(c.name) + '</div><div class="st w">' +
      (pct >= 100 ? "Ціль досягнуто ✓" : "Ціль " + eur(tg.amt) + (tg.type === "date" ? " до " + dueLabel(p.due || tg.month) : "") + (p.need > 0 ? " · " + eur(p.need) + "/міс" : "")) + '</div>' + rowBar(c, p) + '</div>' +
      '<div class="r"><div class="v num ' + (p.available < 0 ? "neg" : "") + '">' + eur(p.available) + '</div><div class="st num">' + pct + ' %</div></div></div>'; };
  h += '<div class="sec-h"><span class="n">Гроші</span><span class="s num">' + eur(money) + '</span></div><div class="list">' + (cash.length ? cash.map(a => row(a)).join("") : '<div class="empty">Рахунків ще немає</div>') + '</div>';
  h += '<div class="sec-h"><span class="n">Заощадження</span>' + (goals.length ? '<span class="s num">' + eur(saved) + '</span>' : "") + '</div><div class="list">' +
    goals.map(goalRow).join("") + (goals.length ? "" : '<div class="empty">Відпустка, телефон, подушка безпеки: створіть ціль, і тут буде видно, скільки вже відкладено.</div>') +
    '<div class="row-i addrow" data-act="newGoal"><div class="m"><div class="t">＋ Нова ціль</div></div></div></div>';
  h += '<div class="sec-h"><span class="n">Борги</span>' + (dl.length ? '<span class="s num">' + eur(debts) + '</span>' : "") + '</div><div class="list">' +
    (dl.length ? dl.map(a => row(a)).join("") + (debts < 0 ? '<div class="row-i addrow" data-act="snow"><div class="m"><div class="t">🎯 ' + (PP && PP.end ? LT("План діє: без боргів у {m}", { m: MONTHS_LOC[+PP.end.slice(5, 7) - 1] + " " + PP.end.slice(0, 4) }) : "Як швидше закрити борги") + '</div></div></div>' : "") : '<div class="empty">Klarna, розстрочку чи кредит додайте кнопкою «Борг»: програма допоможе планувати погашення.</div>') + '</div>';
  if (closed.length){                      // архів: згорнутий; свайп — відновити або видалити
    h += '<button class="arch-h' + (S.showArch ? " on" : "") + '" data-act="archToggle"><span>🗄 Архів</span><span class="muted">' + closed.length + '</span><svg viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>';
    if (S.showArch) h += '<div class="list arch-l">' + closed.sort((x, y) => (y.closedAt || "") < (x.closedAt || "") ? -1 : 1).map(a => row(a, true).replace('data-act="openAcc"', 'data-act="openArch"').replace('<div class="st', '<div class="st arch-d">' + (a.closedAt ? L("В архіві з") + " " + shortDate(a.closedAt) : L("В архіві")) + '</div><div class="st')).join("") + '</div><p class="muted arch-tip">Свайп вправо — відновити, вліво — видалити. Операції видаленого рахунку лишаються в історії.</p>';
  }
  const stale = cash.filter(a => a.type !== "cash" && (reconAgo(a) == null || reconAgo(a) > 7));
  h += stale.length ? '<div class="card rc-nudge">' + stale.map(a => '<div class="rc-nr" data-act="recon" data-id="' + a.id + '"><span>🏦</span><div><b data-noi18n>' + esc(a.name) + '</b><small>' + reconLabel(a) + '</small></div><button class="btn sec small" tabindex="-1">Звірити</button></div>').join("") + '</div>'
    : cash.length ? '<p class="muted" style="font-size:12.5px;margin:14px 6px">✓ Усі рахунки звірено з банком за останній тиждень.</p>' : "";
  $("view").innerHTML = h;
  { const nd = $("view").querySelector(".rc-nudge"), l1 = $("view").querySelector(".list"); if (nd && l1) l1.after(nd); }   // нагадування про звірку — одразу під «Грошима»
}

/* ---------- Berichte: Daten ---------- */
const REP = { parts:[], payees:[], dn:[] };       // Daten der gerade gezeigten Diagramme (für Tooltips und Klicks)
const VZ = {};                             // Konfigurationen der interaktiven SVG-Diagramme (Fadenkreuz/Tooltip)
let vzHiders = [], vzLastW = 0;
let NF0 = new Intl.NumberFormat(LOC(), { maximumFractionDigits:0 }), NF1 = new Intl.NumberFormat(LOC(), { maximumFractionDigits:1 });
const nsp = s => s.replace(/[\u00a0\u202f ]/g, "\u00a0");
const eur0 = c => HIDE ? MASK + " €" : (c < 0 ? "−" : "") + nsp(NF0.format(Math.abs(Math.round(c / 100)))) + "\u00a0€";
const k0 = c => HIDE ? MASK : nsp(NF0.format(Math.round(c / 100)));
const plural = (n, one, few, many) => { if (LANG !== "uk") return Math.abs(n) === 1 ? one : many; const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many; };
const capMonth = m => { const s = MONTHS[+m.slice(5, 7) - 1]; return s[0].toUpperCase() + s.slice(1); };
function repData(m){
  const pm = addMonth(m, -1), months = [];
  for (let k = 5; k >= 0; k--) months.push(addMonth(m, -k));
  const pay = {}; allCats().forEach(c => { if (c.pay) pay[c.id] = 1; });
  const debtAcc = {}; S.meta.accounts.forEach(a => { if (a.payCat && catById(a.payCat)) debtAcc[a.id] = 1; });
  const inc = {}, sp = {}, byCat = {}, payee = {}, daily = {}, dailyPrev = {};
  let first = null;
  for (const t of allTx()){
    if (t.to || t.sys) continue;
    const tm = t.date.slice(0, 7);
    if (!first || tm < first) first = tm;
    if (t.cat === "rta"){ const im = incomeMonth(t); if (!debtAcc[t.acc]) inc[im] = (inc[im] || 0) + t.amt; continue; }
    if (!t.cat) continue;
    const P = tparts(t).filter(x => x.cat && !pay[x.cat]); if (!P.length) continue;
    const amt = P.reduce((a, x) => a + x.amt, 0);
    sp[tm] = (sp[tm] || 0) - amt;                                     // Ausgaben positiv; Erstattungen mindern sie
    const bc = byCat[tm] = byCat[tm] || {}; P.forEach(x => { bc[x.cat] = (bc[x.cat] || 0) - x.amt; });
    if (tm === m || tm === pm){ const o = tm === m ? daily : dailyPrev, d = +t.date.slice(8, 10); o[d] = (o[d] || 0) - amt; }
    if (tm === m && amt < 0 && t.payee){ const p = payee[t.payee] = payee[t.payee] || { sum:0, n:0 }; p.sum -= amt; p.n++; }
  }
  return { m, pm, months, inc, sp, byCat, payee, daily, dailyPrev, first };
}
/* Schulden: Verlauf und Prognose bis zur Tilgung (Auto-Zahlung, sonst Monatsplan bzw. Zieldatum der Tilgungskategorie) */
function debtForecast(){
  const all = S.meta.accounts.filter(a => a.payCat && catById(a.payCat)), accs = all.filter(a => !a.closed);   // geschlossene (getilgte) Schulden zählen nur im Verlauf mit
  if (!accs.length) return null;
  const now = curMonth(), P = compute(now).per, K = { weekly:52/12, biweekly:26/12, monthly:1, quarterly:1/3, yearly:1/12 };
  const ix = {}; all.forEach((a, i) => { ix[a.id] = i; });
  const hist = all.map(() => ({})), paid = all.map(() => 0); let first = now;
  for (const t of allTx()){
    if (t.hist) continue;
    const tm = t.date.slice(0, 7);
    if (t.acc in ix){ const h = hist[ix[t.acc]]; h[tm] = (h[tm] || 0) + t.amt; if (tm < first) first = tm; if (t.to) paid[ix[t.acc]] += t.amt; }
    if (t.to && t.to in ix){ const h = hist[ix[t.to]]; h[tm] = (h[tm] || 0) - t.amt; if (tm < first) first = tm; paid[ix[t.to]] -= t.amt; }
  }
  const debts = accs.map(a => {
    const i = ix[a.id], owed = Math.max(0, -accBalance(a.id)), cat = catById(a.payCat), tg = cat.target, s = debtSched(a.id), paidNow = (P[cat.id] && P[cat.id].paid) || 0;
    let plan = null;
    if (s) plan = { amt: Math.max(1, Math.round(-s.amt * (K[s.freq] || 1))), from: s.next.slice(0, 7) < now ? now : s.next.slice(0, 7), auto:true };
    else if (tg && tg.type === "monthly" && tg.amt) plan = tg.from > now ? { amt: tg.amt, from: tg.from } : { amt: tg.amt, from: now, first: Math.max(0, tg.amt - paidNow) };
    else if (tg && tg.type === "date" && tg.month){ const f = tg.from > now ? tg.from : now; plan = { amt: Math.max(1, Math.ceil(owed / Math.max(1, monthDiff(f, tg.month) + 1))), from: f }; }
    const pd = Math.max(0, paid[i]);
    return { a, owed, plan, paid: pd, left: owed, end: owed > 0 ? null : now, prog: owed > 0 ? (pd > 0 ? pd / (pd + owed) : 0) : 1 };
  });
  const series = [];
  if (monthDiff(first, now) > 12) first = addMonth(now, -12);
  for (let k = first; k < now; k = addMonth(k, 1)){
    const bal = hist.map(h => { let b = 0; for (const tm in h) if (tm <= k) b += h[tm]; return Math.max(0, -b); });
    series.push({ m:k, v: bal.reduce((s, x) => s + x, 0), fc:false, parts: accs.map(a => bal[ix[a.id]]) });
  }
  series.push({ m: now, v: debts.reduce((s, d) => s + d.owed, 0), fc:false, parts: debts.map(d => d.owed) });
  const nowIdx = series.length - 1, hasPlan = debts.some(d => d.plan && d.owed > 0);
  let long = false;
  if (hasPlan) for (let i = 0; ; i++){
    const k = addMonth(now, i);
    debts.forEach(d => {
      if (d.left <= 0 || !d.plan || k < d.plan.from) return;
      d.left -= Math.min(d.left, i === 0 && d.plan.first != null ? d.plan.first : d.plan.amt);
      if (d.left <= Math.max(5, Math.round(d.plan.amt * .02))) d.left = 0;      // Rest von wenigen Cent gehört zur letzten Rate
      if (d.left <= 0) d.end = k;
    });
    if (i > 0) series.push({ m:k, v: debts.reduce((s, d) => s + d.left, 0), fc:true, parts: debts.map(d => d.left) });
    if (i > 0 && debts.every(d => d.left <= 0 || !d.plan)) break;
    if (i >= 48){ long = true; break; }
  }
  const open = debts.filter(d => d.owed > 0);
  return { debts, series, nowIdx, total: series[nowIdx].v, hasPlan, long, noPlan: open.filter(d => !d.plan).length,
    free: open.length && open.every(d => d.end) ? open.reduce((mx, d) => d.end > mx ? d.end : mx, "") : null };
}

function planRows(owed, plan, extra){       // Tilgung Monat für Monat: [{m, pay, left}] (gleiche Regeln wie debtForecast)
  const now = curMonth(), rows = []; let left = owed;
  for (let i = 0; left > 0 && i < 240; i++){
    const k = addMonth(now, i); if (k < plan.from) continue;
    let pay = Math.min(left, (i === 0 && plan.first != null ? plan.first : plan.amt) + (extra || 0)); left -= pay;
    if (left <= Math.max(5, Math.round(plan.amt * .02))){ pay += left; left = 0; }
    if (pay > 0) rows.push({ m:k, pay, left });
  }
  return rows;
}
const inMonths = m => { const n = monthDiff(curMonth(), m); return n <= 0 ? "цього місяця" : "через " + n + " міс."; };

/* ---------- Berichte: Diagramm-Bausteine (Inline-SVG, ohne Bibliothek) ---------- */
function niceScale(maxCents, want){          // „runde“ Achse; top in Cent, ticks in Euro
  const maxE = Math.max(1, maxCents / 100), raw = maxE / (want || 3), p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
  const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p, top = Math.ceil(maxE / step - 1e-9) * step, ticks = [];
  for (let v = 0; v <= top + step / 2; v += step) ticks.push(Math.round(v * 100) / 100);
  return { top: top * 100, ticks };
}
const tickLabel = (e, top) => HIDE ? (e ? MASK : "0") : top >= 1000000 ? (e ? nsp(NF1.format(e / 1000)) + " тис." : "0") : nsp(NF1.format(e));
const leftPad = sc => Math.max(26, Math.round(10 + Math.max(...sc.ticks.map(e => tickLabel(e, sc.top).length)) * 6.3));
function vzGrid(W, H, mg, sc){               // waagrechte Haarlinien + Achsenwerte; mg = [links, rechts, oben, unten]
  const ph = H - mg[2] - mg[3]; let s = "";
  sc.ticks.forEach((e, i) => { const y = Math.round(mg[2] + ph - (e * 100 / sc.top) * ph) + .5;
    s += '<line x1="' + mg[0] + '" x2="' + (W - mg[1]) + '" y1="' + y + '" y2="' + y + '" class="' + (i ? "g" : "ax") + '"/><text x="' + (mg[0] - 6) + '" y="' + (y + 3.5) + '" text-anchor="end" class="tk">' + tickLabel(e, sc.top) + '</text>'; });
  return s;
}
function vzCol(x, y, w, y0){                 // Säule: Datenende 4px gerundet, an der Grundlinie eckig
  y = Math.min(y, y0 - 2); const r = Math.min(4, w / 2, y0 - y), f = v => v.toFixed(1);
  return "M" + f(x) + "," + y0 + "V" + f(y + r) + "Q" + f(x) + "," + f(y) + " " + f(x + r) + "," + f(y) + "H" + f(x + w - r) + "Q" + f(x + w) + "," + f(y) + " " + f(x + w) + "," + f(y + r) + "V" + y0 + "Z";
}
const vzBox = (id, svg) => '<div class="vz" data-vz="' + id + '" tabindex="0" role="group" aria-label="Графік: стрілки вліво і вправо показують значення">' + svg + '<div class="vz-tip" aria-live="polite" hidden></div></div>';
const vzSvg = (W, H, body, label) => '<svg class="vz-svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '">' + body + '</svg>';
const vzTable = (head, rows) => '<div class="vz-tbw"><table class="vz-tb"><thead><tr>' + head.map((x, i) => '<th' + (i ? ' class="r"' : "") + '>' + x + '</th>').join("") + '</tr></thead><tbody>' +
  rows.map(r => '<tr>' + r.map((x, i) => '<td' + (i ? ' class="r num"' : "") + '>' + x + '</td>').join("") + '</tr>').join("") + '</tbody></table></div>';
function spark(vals){                        // Mini-Verlauf in der Kachel: Kontextgrau, aktueller Monat als Akzentpunkt
  if (vals.filter(v => v).length < 2) return "";
  const w = 60, h = 22, mx = Math.max(...vals), mn = Math.min(...vals), X = i => 4 + i / (vals.length - 1) * (w - 8), Y = v => h - 4 - (v - mn) / ((mx - mn) || 1) * (h - 8);
  return '<svg class="spk" width="' + w + '" height="' + h + '" aria-hidden="true"><polyline points="' + vals.map((v, i) => X(i).toFixed(1) + "," + Y(v).toFixed(1)).join(" ") +
    '" fill="none" style="stroke:var(--v-ctx)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="' + X(vals.length - 1).toFixed(1) + '" cy="' + Y(vals[vals.length - 1]).toFixed(1) + '" r="3" style="fill:var(--v1)"/></svg>';
}
/* Tempo der Ausgaben: aufgelaufene Summe je Tag, dieser Monat (Akzent) gegen den Vormonat (Kontextgrau) */
function debtChart(F, W){
  const ser = F.series, n = ser.length, ni = F.nowIdx;
  const sc = niceScale(Math.max(100, ...ser.map(p => p.v)), 3), H = 190, mg = [leftPad(sc), 16, 18, 24], pw = W - mg[0] - mg[1], ph = H - mg[2] - mg[3], y0 = mg[2] + ph;
  const X = i => mg[0] + (n > 1 ? i / (n - 1) : .5) * pw, Y = v => mg[2] + ph - v / sc.top * ph, pt = i => X(i).toFixed(1) + "," + Y(ser[i].v).toFixed(1);
  let s = vzGrid(W, H, mg, sc);
  // Monatsbeschriftung: Anfang, Ende und «jetzt» zuerst, dann auffüllen, wo Platz ist (Mindestabstand statt fester Schrittweite)
  const yr = i => i === 0 || i === n - 1 || ser[i].m.slice(5, 7) === "01";
  const iv = i => { const w = yr(i) ? 38 : 21, x = X(i); return i === 0 ? [x, x + w] : i === n - 1 ? [x - w, x] : [x - w / 2, x + w / 2]; };
  const placed = [], free = i => { const a = iv(i); return !placed.some(j => { const b = iv(j); return a[0] < b[1] + 22 && b[0] < a[1] + 22; }); };
  [0, n - 1, ni].forEach(i => { if (free(i)) placed.push(i); });
  for (let i = 1; i < n - 1; i++) if (free(i)) placed.push(i);
  placed.forEach(i => { s += '<text x="' + X(i).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="' + (i === 0 ? "start" : i === n - 1 ? "end" : "middle") + '" class="tk' + (i === ni ? " on" : "") + '">' + MSHORT[+ser[i].m.slice(5, 7) - 1] + (yr(i) ? " " + ser[i].m.slice(2, 4) : "") + '</text>'; });
  const act = []; for (let i = 0; i <= ni; i++) act.push(pt(i));
  const fc = []; for (let i = ni; i < n; i++) fc.push(pt(i));
  if (ni > 0) s += '<polygon points="' + X(0).toFixed(1) + "," + y0 + " " + act.join(" ") + " " + X(ni).toFixed(1) + "," + y0 + '" style="fill:var(--v1);opacity:.1"/><polyline points="' + act.join(" ") + '" class="ln" style="stroke:var(--v1)"/>';
  if (fc.length > 1) s += '<polyline points="' + fc.join(" ") + '" class="ln fc" style="stroke:var(--v1)"/>';
  const nx = X(ni), ny = Y(ser[ni].v), right = nx > W - mg[1] - 70;
  s += '<circle cx="' + nx.toFixed(1) + '" cy="' + ny.toFixed(1) + '" r="5" class="dot" style="fill:var(--v1)"/>' +
    (right ? '<text x="' + Math.min(W - 2, nx + 5).toFixed(1) + '" y="' + Math.max(11, ny - 10).toFixed(1) + '" text-anchor="end" class="lab">' + eur0(ser[ni].v) + '</text>'
           : '<text x="' + (nx + 10).toFixed(1) + '" y="' + Math.max(11, ny - 6).toFixed(1) + '" class="lab">' + eur0(ser[ni].v) + '</text>');
  s += '<line class="vz-cross" y1="' + mg[2] + '" y2="' + y0 + '" style="display:none"/><circle class="vz-dot" data-s="0" r="5" style="fill:var(--v1);display:none"/>';
  VZ.debt = { W, n, x: X, idx: xp => Math.round((xp - mg[0]) / pw * (n - 1)), start: ni, series: [{ y: i => Y(ser[i].v) }],
    tip: i => ({ title: monthLabel(ser[i].m) + (i === ni ? " · зараз" : ser[i].fc ? " · прогноз" : ""),
      rows: [{ color:"var(--v1)", value: eur(ser[i].v), name: "усього боргів" }].concat(F.debts.length > 1 && F.debts.length <= 6 ? F.debts.map((d, j) => ({ value: eur(ser[i].parts[j]), name: d.a.name })) : [],
        ser[i].v - ser[i].parts.reduce((a, x) => a + x, 0) > 0 ? [{ value: eur(ser[i].v - ser[i].parts.reduce((a, x) => a + x, 0)), name: "уже закриті борги" }] : []) }) };
  return { svg: vzSvg(W, H, s, "Борги: залишок за місяцями і прогноз погашення"),
    legend: '<div class="vz-lg"><span><i class="line" style="background:var(--v1)"></i>Фактично</span>' + (F.hasPlan ? '<span><i class="dash" style="border-color:var(--v1)"></i>За планом</span>' : "") + '</div>',
    table: vzTable(["Місяць", "Залишок боргів", ""], ser.map((p, i) => [monthLabel(p.m), eur(p.v), i === ni ? "зараз" : p.fc ? "прогноз" : "факт"])) };
}
/* Eine Kategorie über 6 Monate: der gewählte Monat betont, die übrigen als Kontext; gestrichelt der Durchschnitt */
function catChart(ms, vals, avg, W){
  const n = ms.length, sc = niceScale(Math.max(100, avg, ...vals), 3), H = 172, mg = [leftPad(sc), 10, 22, 24], pw = W - mg[0] - mg[1], ph = H - mg[2] - mg[3], y0 = mg[2] + ph, band = pw / n;
  const bw = Math.min(24, Math.max(8, Math.floor(band * .5))), Y = v => mg[2] + ph - v / sc.top * ph, cx = i => mg[0] + band * i + band / 2;
  let s = vzGrid(W, H, mg, sc) + '<rect class="vz-band" y="' + mg[2] + '" width="' + (band - 6).toFixed(1) + '" height="' + ph + '" rx="4" style="display:none"/>';
  ms.forEach((k, i) => {
    if (vals[i] > 0) s += '<path d="' + vzCol(cx(i) - bw / 2, Y(vals[i]), bw, y0) + '" style="fill:var(' + (i === n - 1 ? "--v1" : "--v-ctx") + ')"/>';
    s += '<text x="' + cx(i).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle" class="tk' + (i === n - 1 ? " on" : "") + '">' + MSHORT[+k.slice(5, 7) - 1] + '</text>';
  });
  if (avg > 0){ const ya = Math.round(Y(avg)) + .5; s += '<line x1="' + mg[0] + '" x2="' + (W - mg[1]) + '" y1="' + ya + '" y2="' + ya + '" class="ref"/>'; }
  if (vals[n - 1] > 0) s += '<text x="' + cx(n - 1).toFixed(1) + '" y="' + (Y(vals[n - 1]) - 6).toFixed(1) + '" text-anchor="middle" class="lab">' + eur0(vals[n - 1]) + '</text>';
  VZ.cat = { W, n, x: cx, bx: i => mg[0] + band * i + 3, idx: xp => Math.floor((xp - mg[0]) / band), start: n - 1, series: [],
    tip: i => ({ title: monthLabel(ms[i]), rows: [{ color: "var(" + (i === n - 1 ? "--v1" : "--v-ctx") + ")", value: eur(vals[i]), name: "витрати" }, { value: eur(avg), name: "у середньому" }] }) };
  return vzSvg(W, H, s, "Витрати в категорії за шість місяців");
}
/* Tooltip-Inhalt nur über DOM-API (Namen sind Nutzerdaten): Wert zuerst, Name danach, Linie als Schlüssel */
function fillTip(tip, t){
  tip.textContent = "";
  const h = document.createElement("div"); h.className = "vz-tt"; h.textContent = t.title; tip.appendChild(h);
  t.rows.forEach(r => {
    const row = document.createElement("div"); row.className = "vz-tr";
    const k = document.createElement("i"); if (r.color) k.style.background = r.color; row.appendChild(k);
    const v = document.createElement("b"); v.textContent = r.value; row.appendChild(v);
    const nm = document.createElement("span"); nm.textContent = r.name; row.appendChild(nm);
    tip.appendChild(row);
  });
}
const focusVis = el => { try { return el.matches(":focus-visible"); } catch (e) { return false; } };   // ältere Browser kennen den Selektor nicht
/* Fadenkreuz (Linien) bzw. Spalten-Hervorhebung (Säulen) + Tooltip; Maus, Finger und Pfeiltasten */
function vzBind(root){
  root.querySelectorAll("[data-vz]").forEach(el => {
    const cfg = VZ[el.dataset.vz]; if (!cfg || el.vzBound) return; el.vzBound = true;
    const svg = el.querySelector("svg"), tip = el.querySelector(".vz-tip"), cross = svg.querySelector(".vz-cross"), band = svg.querySelector(".vz-band"), dots = [...svg.querySelectorAll(".vz-dot")];
    let cur = -1;
    const show = i => {
      i = Math.max(0, Math.min(cfg.n - 1, i)); cur = i;
      const k = el.clientWidth / cfg.W, x = cfg.x(i);
      if (cross){ cross.setAttribute("x1", x); cross.setAttribute("x2", x); cross.style.display = ""; }
      if (band){ band.setAttribute("x", cfg.bx(i)); band.style.display = ""; }
      dots.forEach(d => { const y = cfg.series[+d.dataset.s].y(i); if (y == null) d.style.display = "none"; else { d.style.display = ""; d.setAttribute("cx", x); d.setAttribute("cy", y); } });
      fillTip(tip, cfg.tip(i)); tip.hidden = false;
      const tw = tip.offsetWidth, full = el.clientWidth; let left = x * k + 12, top = 2;
      if (left + tw > full) left = x * k - 12 - tw;
      if (left < 0){ left = Math.max(0, Math.min(full - tw, x * k - tw / 2)); top = -tip.offsetHeight - 6; }
      tip.style.left = left + "px"; tip.style.top = top + "px";
    };
    const hide = () => { cur = -1; tip.hidden = true; if (cross) cross.style.display = "none"; if (band) band.style.display = "none"; dots.forEach(d => { d.style.display = "none"; }); };
    const at = e => { const r = svg.getBoundingClientRect(); return cfg.idx((e.clientX - r.left) * (cfg.W / r.width)); };
    el.addEventListener("pointerdown", e => show(at(e)));
    el.addEventListener("pointermove", e => { if (e.pointerType !== "touch" || e.buttons || cur >= 0) show(at(e)); });
    el.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") hide(); });
    el.addEventListener("focus", () => { if (cur < 0 && focusVis(el)) show(cfg.start != null ? cfg.start : cfg.n - 1); });
    el.addEventListener("blur", hide);
    el.addEventListener("keydown", e => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight"){ show(cur < 0 ? (cfg.start != null ? cfg.start : cfg.n - 1) : cur + (e.key === "ArrowLeft" ? -1 : 1)); e.preventDefault(); }
      else if (e.key === "Escape") hide();
    });
    vzHiders.push(hide);
  });
}
/* Segmentleiste (Aufteilung nach Gruppen): Tooltip je Segment, die übrigen treten zurück */
function partBind(root){
  root.querySelectorAll(".pt-wrap").forEach(w => {
    const tip = w.querySelector(".vz-tip"), bar = w.querySelector(".pt"), segs = [...bar.children], parts = REP.parts;
    const show = i => {
      segs.forEach((sg, j) => { sg.style.opacity = j === i ? 1 : .35; });
      fillTip(tip, { title: parts[i].name, rows: [{ color: parts[i].color, value: eur(parts[i].value), name: parts[i].share + " % витрат" }] }); tip.hidden = false;
      const r = segs[i].getBoundingClientRect(), wr = w.getBoundingClientRect();
      tip.style.left = Math.max(0, Math.min(wr.width - tip.offsetWidth, r.left - wr.left + r.width / 2 - tip.offsetWidth / 2)) + "px"; tip.style.top = (-tip.offsetHeight - 4) + "px";
    };
    const hide = () => { segs.forEach(sg => { sg.style.opacity = 1; }); tip.hidden = true; };
    segs.forEach((sg, i) => {
      sg.tabIndex = 0; sg.setAttribute("role", "img"); sg.setAttribute("aria-label", parts[i].name + ": " + eur(parts[i].value) + ", " + parts[i].share + " %");
      sg.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") show(i); });
      sg.addEventListener("pointerdown", () => show(i));
      sg.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") hide(); });
      sg.addEventListener("focus", () => { if (focusVis(sg)) show(i); });
      sg.addEventListener("blur", hide);
    });
    vzHiders.push(hide);
  });
}
/* Кругова діаграма (кільце): частини ≤ 6, розриви 2px, у центрі — сума або вибрана частина; список під нею — легенда й таблиця */
function donutHtml(parts, total, sub, N, after){
  const id = REP.dn.push({ parts, total, sub }) - 1, r = 68, C = 2 * Math.PI * r, gap = parts.length > 1 ? 2.5 : 0;
  let off = 0, segs = "";
  parts.forEach((p, i) => {
    const len = p.value / total * C, L = Math.max(.6, len - gap);
    segs += '<circle class="dn-s" data-i="' + i + '" cx="88" cy="88" r="' + r + '" style="stroke:' + p.color + '" stroke-dasharray="' + L.toFixed(2) + " " + (C - L).toFixed(2) + '" stroke-dashoffset="' + (-(off + gap / 2)).toFixed(2) + '"/>';
    off += len;
  });
  return '<div class="dn-wrap" data-dn="' + id + '"><div class="dn" tabindex="0" role="img" aria-label="' + esc(sub + ": " + parts.map(p => p.name + " " + p.share + " %").join(", ")) + '">' +
    '<svg viewBox="0 0 176 176" width="176" height="176" aria-hidden="true"><g transform="rotate(-90 88 88)">' + segs + '</g></svg>' +
    '<div class="dn-c"><small>' + esc(sub) + '</small><b class="num">' + eur0(total) + '</b><span></span></div></div>' +
    parts.map((p, i) => '<button type="button" class="pt-row dn-r" data-i="' + i + '"><i class="sw" style="background:' + p.color + '"></i><span class="n">' + N(p.name) + '</span><span class="num">' + eur(p.value) + '</span><span class="s num">' + p.share + ' %</span></button>' + (after ? '<div class="dn-sub">' + after(i) + '</div>' : "")).join("") + '</div>';
}
function donutBind(root){
  root.querySelectorAll(".dn-wrap").forEach(w => {
    const D = REP.dn[+w.dataset.dn]; if (!D || w.dnBound) return; w.dnBound = true;
    const segs = [...w.querySelectorAll(".dn-s")], rows = [...w.querySelectorAll(".dn-r")], dn = w.querySelector(".dn"), [sm, b, sp] = w.querySelector(".dn-c").children;
    let sel = -1;                                  // sel — закріплена частина (тап/клік), показ мишею — тимчасовий
    const show = i => {
      segs.forEach((s, j) => { s.style.opacity = i < 0 || i === j ? 1 : .28; });
      rows.forEach((r, j) => r.classList.toggle("on", i === j));
      if (i < 0){ sm.textContent = D.sub; b.textContent = eur0(D.total); sp.textContent = ""; }
      else { const p = D.parts[i]; sm.textContent = p.name; b.textContent = eur0(p.value); sp.textContent = p.share + " %"; }
    };
    const set = i => { sel = i; show(i); };
    const at = e => {                              // яка частина під пальцем: за кутом, лише на самому кільці
      const r = dn.getBoundingClientRect(), k = 176 / r.width, x = (e.clientX - r.left) * k - 88, y = (e.clientY - r.top) * k - 88, d = Math.hypot(x, y);
      if (d < 48 || d > 88) return -1;
      let a = Math.atan2(y, x) * 180 / Math.PI + 90; if (a < 0) a += 360;
      let acc = 0; for (let i = 0; i < D.parts.length; i++){ acc += D.parts[i].value / D.total * 360; if (a <= acc) return i; }
      return D.parts.length - 1;
    };
    dn.addEventListener("pointerdown", e => { const i = at(e); set(i === sel ? -1 : i); });
    dn.addEventListener("pointermove", e => { if (e.pointerType === "mouse"){ const i = at(e); show(i < 0 ? sel : i); } });
    dn.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") show(sel); });
    rows.forEach((r, i) => r.addEventListener("click", () => set(i === sel ? -1 : i)));
    dn.addEventListener("keydown", e => {
      const n = D.parts.length;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft"){ set(sel < 0 ? 0 : (sel + (e.key === "ArrowRight" ? 1 : n - 1)) % n); e.preventDefault(); }
      else if (e.key === "Escape") set(-1);
    });
  });
}
function groupParts(bc, max, lost){                         // витрати за групами: колір іде за групою, з 6-ї групи — «Інше»
  const total = Object.keys(bc).reduce((s, k) => s + Math.max(0, bc[k]), 0), parts = [], fg = []; let known = 0, folded = 0;
  S.meta.groups.filter(g => !g.debts && g.cats.some(c => !c.pay)).forEach((g, gi) => {
    let v = 0; g.cats.forEach(c => { if (!c.pay) v += Math.max(0, bc[c.id] || 0); });
    known += v; if (v <= 0) return;
    if (gi < (max || 5)) parts.push({ name: g.name, value: v, color: "var(--g" + (gi + 1) + ")", gids:[g.id] }); else { folded += v; fg.push(g.id); }
  });
  const other = Math.max(0, total - known) + folded + (lost || 0), all = total + (lost || 0);
  if (other > 0) parts.push({ name: lost && other === lost ? L("Без запису") : L("Інше"), value: other, color: "var(--v-other)", gids: fg.length ? fg : lost && other === lost ? [] : null, lost: lost || 0 });
  parts.forEach(p => { p.share = Math.round(p.value / all * 100); });
  return { parts, total: all };
}
function bindRep(root, names){
  root.querySelectorAll("[data-n]").forEach(el => { el.textContent = names[+el.dataset.n]; });   // Namen als Text, nie als HTML
  vzBind(root); partBind(root); donutBind(root);
}

/* ---------- Звіти: дані за місяць, 3 місяці або рік ----------
   Дохід (зарплата наприкінці місяця — на наступний), витрати за групами й категоріями, борги окремо,
   операції без категорії видно й можна розібрати. Історія з виписки входить. */
const REP_N = { m:1, q:3, y:12 };
/* ---------- Невідомі витрати ----------
   Коригування при звірці = гроші, що зникли (або з’явились) без запису. У звіті вони окремим рядком, тож підсумок збігається з банком.
   Якщо дати їм категорію, стають звичайною витратою. */
const isAdj = t => t.sys === "adj" && !t.hist && !t.to && (!t.cat || t.cat === "rta") && !debtAcc(t.acc);
let dupC = null;
function dupAdj(t){                            // коригування рівно на суму доходу, записаного двічі (у початковому залишку й окремо): це не витрата
  if (t.amt >= 0) return null; dupC = dupC || {}; if (t.id in dupC) return dupC[t.id];
  return dupC[t.id] = allTx().find(x => x.cat === "rta" && !x.sys && !x.hist && x.acc === t.acc && x.amt === -t.amt && x.date <= t.date && x.date >= addDays(t.date, -62) && (x.amt % 1000 || Math.abs((x.ts || 0) - (t.ts || 0)) < 1728e5)) || null;
}
const isTech = t => !!t.sys && !(t.sys === "adj" && t.cat && t.cat !== "rta" && !debtAcc(t.acc));      // стартові залишки, коригування — не операції
function lostSheet(ms){
  const today = todayStr(), L2 = allTx().filter(t => isAdj(t) && t.date <= today && ms.includes(t.date.slice(0, 7))).sort((a, b) => a.date < b.date ? 1 : -1);
  if (!L2.length) return closeSheet();
  const twice = t => t.amt < 0 ? allTx().filter(x => x.cat === "rta" && !x.sys && !x.hist && x.acc === t.acc && x.amt === -t.amt && x.date <= t.date && x.date >= addDays(t.date, -62))[0] : null;   // дохід на таку саму суму — можливо, записаний двічі
  openSheet("Невідомі витрати", '<p class="muted" style="margin-top:0">Під час звірки залишок у програмі не збігся з банком на ці суми. Згадаєте, що це було, — виберіть категорію, і витрата стане звичайною.</p>' +
    L2.map(t => { const d = twice(t); return '<div class="card lost-c" data-id="' + t.id + '"><div class="lost-h"><div><b>' + dayLabel(t.date) + '</b><small data-noi18n>' + esc((accById(t.acc) || {}).name || "") + '</small></div><b class="num">' + (t.amt > 0 ? "+" : "") + eur(t.amt) + '</b></div>' +
      (d ? '<p class="lost-p">Рівно стільки ж було в доході «<span data-noi18n>' + esc(d.payee || "—") + '</span>» ' + shortDate(d.date) + '. ' + L("Схоже, його записано двічі: у стартовому залишку й окремо.") + '</p><button type="button" class="btn sec wide" data-twice="' + d.id + '">Прибрати зайвий дохід</button>' : "") +
      (t.amt < 0 ? '<select data-cat aria-label="Категорія">' + catOptions("", false) + '</select>' : "") + '</div>'; }).join("") +
    '<p class="muted" style="font-size:12.5px;margin:4px 4px 0">Не пам’ятаєте — нічого не робіть: сума просто лишиться у звіті. Якщо записувати витрати того ж дня, таких рядків майже не буде.</p>', el => {
    const again = () => { refresh(); if (allTx().some(t => isAdj(t) && ms.includes(t.date.slice(0, 7)))) lostSheet(ms); else closeSheet(); };
    el.querySelectorAll("[data-cat] option").forEach(o => { const c = catById(o.value); if (c && c.pay) o.remove(); });
    el.querySelectorAll("[data-cat]").forEach(sl => sl.onchange = () => { const f = findTx(sl.closest(".lost-c").dataset.id), c = catById(sl.value); if (!f || !c) return;
      const n = clone(f.t); delete n.sys; n.cat = c.id; if (/^Коригування/.test(n.payee || "")) n.payee = ""; putTx(n); note("Коригування → " + c.name + " " + eur(Math.abs(n.amt))); haptic(); again(); toast("Записано: " + c.name + " " + eur(Math.abs(n.amt))); });
    el.querySelectorAll("[data-twice]").forEach(b => b.onclick = () => { const f = findTx(b.closest(".lost-c").dataset.id), d = findTx(b.dataset.twice); if (!f || !d) return; const s = eur(d.t.amt);
      confirmSheet("Прибрати дохід " + s + " (" + shortDate(d.t.date) + ") і коригування (" + shortDate(f.t.date) + ")? Залишок рахунку не зміниться, бо вони взаємно знищуються.", "Прибрати", () => { delTx(d.t.id); delTx(f.t.id); note("Прибрано зайвий дохід " + s); again(); toast("Прибрано. Залишок не змінився"); }); });
  });
}
/* ---------- Темп витрат: цей місяць проти звичного на той самий день (середнє за 3 попередні місяці) ---------- */
function paceData(m){
  const today = todayStr(), nowM = curMonth(), D = daysIn(m), till = m === nowM ? +today.slice(8, 10) : D, prev = [1, 2, 3].map(k => addMonth(m, -k)), by = {}, pay = new Set(allCats().filter(debtCat).map(c => c.id));
  [m].concat(prev).forEach(x => { by[x] = new Array(32).fill(0); });
  for (const t of allTx()){ const a = by[t.date.slice(0, 7)]; if (!a || isTech(t) || t.to || !t.cat || t.cat === "rta" || t.date > today) continue; tparts(t).forEach(x => { if (!pay.has(x.cat)) a[+t.date.slice(8, 10)] -= x.amt; }); }
  const use = prev.filter(x => by[x].some(v => v > 0)); if (!use.length || m > nowM) return null;
  const cum = x => { let s = 0; return by[x].slice(1).map(v => s += v); }, cu = cum(m), pr = use.map(x => [cum(x), daysIn(x)]);
  const cur = Array.from({ length: D }, (_, i) => i < till ? cu[i] : null), us = Array.from({ length: D }, (_, i) => Math.round(pr.reduce((s, [c, n]) => s + c[i === D - 1 ? n - 1 : Math.min(i, n - 1)], 0) / pr.length));
  return { m, D, till, cur, us, now: cu[till - 1], usual: us[till - 1], n: use.length, on: m === nowM && till < D };
}
function paceChart(P, W){
  const m = P.m, dn = k => shortDate(m + "-" + pad2(k + 1));
  return '<div class="vz-lg"><span><i class="line" style="background:var(--v1)"></i>' + capMonth(m) + '</span><span><i class="line" style="background:var(--v-ctx)"></i>Зазвичай</span></div>' + vzBox("pace", lineVz("pace", { W, n: P.D, series: [{ color: "var(--v1)", vals: P.cur }, { color: "var(--v-ctx)", vals: P.us }], xLab: i => i === 0 || i === P.D - 1 || (i + 1) % 7 === 1 ? String(i + 1) : "", start: P.till - 1, label: "Темп витрат", mark: { i: P.till - 1, s: 0, text: eur0(P.now) },
    tip: i => ({ title: dn(i), rows: (P.cur[i] == null ? [] : [{ color: "var(--v1)", value: eur(P.cur[i]), name: lc(MONTHS[+m.slice(5, 7) - 1]) }]).concat([{ color: "var(--v-ctx)", value: eur(P.us[i]), name: L("зазвичай") }]) }) }));
}
function paceSheet(m){
  const P = paceData(m); if (!P) return;
  const d = P.now - P.usual, dn = k => shortDate(m + "-" + pad2(k + 1));
  openSheet("Темп витрат", '<div class="card vzc"><div class="vz-h"><div><h3>' + capMonth(m) + '</h3><div class="vz-sub">' + (P.on ? L("Станом на") + " " + dn(P.till - 1) + ": " : "") + '<b class="num">' + eur(P.now) + '</b>, ' + L("зазвичай") + ' <b class="num">' + eur(P.usual) + '</b> (<b class="num ' + (d > 0 ? "neg" : "pos") + '">' + (d > 0 ? "+" : "−") + eur(Math.abs(d)) + '</b>)</div></div></div>' +
    '<div id="pcBox"></div></div><div id="pcTb"></div>' +
    '<p class="muted" style="font-size:12.5px;margin:10px 4px 0">Витрати на життя, складені день за днем, без боргів. «Зазвичай» — середнє за ' + P.n + ' ' + plural(P.n, "попередній місяць", "попередні місяці", "попередніх місяців") + '.</p>', el => {
    const box = q(el, "#pcBox"); box.innerHTML = paceChart(P, Math.max(240, Math.floor(box.clientWidth))); vzBind(box);
    q(el, "#pcTb").innerHTML = vzTable(["До числа", capMonth(m), "Зазвичай"], [7, 14, 21, P.D].map(x => [String(x), P.cur[x - 1] == null ? "—" : eur(P.cur[x - 1]), eur(P.us[x - 1])]));
  });
}
/* Вік грошей: скільки днів у середньому лежали гроші, витрачені за останні 10 витрат (черга: перші прийшли — перші пішли) */
function moneyAge(){
  const today = todayStr(), cash = new Set(S.meta.accounts.filter(a => !debtAcc(a.id)).map(a => a.id)), Q = [], ages = []; let qi = 0;
  const day = d => Math.round(Date.parse(d + "T12:00:00Z") / 864e5);
  allTx().filter(t => !t.hist && t.date <= today).map(t => [t.date, (cash.has(t.acc) ? t.amt : 0) - (t.to && cash.has(t.to) ? t.amt : 0)]).filter(x => x[1]).sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : b[1] - a[1]).forEach(([d, v]) => {
    if (v > 0){ Q.push([d, v]); return; }
    let need = -v, sum = 0, got = 0; while (need > 0 && qi < Q.length){ const k = Math.min(need, Q[qi][1]); sum += k * (day(d) - day(Q[qi][0])); got += k; need -= k; Q[qi][1] -= k; if (!Q[qi][1]) qi++; }
    if (got) ages.push(sum / got);
  });
  const L2 = ages.slice(-10); return L2.length >= 10 ? Math.round(L2.reduce((x, y) => x + y, 0) / L2.length) : null;
}
function repPeriod(){ const n = REP_N[S.repP] || 1, end = S.month, ms = []; for (let k = n - 1; k >= 0; k--) ms.push(addMonth(end, -k)); return { n, end, ms }; }
function periodData(ms, dmax){            // dmax — лише дні 1…dmax кожного місяця (порівняння «на цю дату»)
  const set = new Set(ms), today = todayStr(), dm = dmax ? String(dmax).padStart(2, "0") : "", R = { inc:0, spend:0, bill:0, life:0, debt:0, credit:0, credBy:{}, lost:0, dup:0, debtBy:{}, byCat:{}, unc:{ n:0, sum:0 }, payees:{}, mon:{}, bank:{} }, K = catKinds();
  ms.forEach(m => { R.mon[m] = { inc:0, spend:0, bill:0, life:0, debt:0, lost:0 }; });
  for (const t of allTx()){
    if (dm && t.date.slice(8, 10) > dm) continue;
    if (t.sys && isTech(t)){ const k = t.date.slice(0, 7); if (set.has(k) && t.date <= today && isAdj(t)){ if (dupAdj(t)) R.dup -= t.amt; else { R.lost -= t.amt; R.mon[k].lost -= t.amt; } } continue; }
    const tm = t.date.slice(0, 7), here = set.has(tm), fromDebt = debtAcc(t.acc);
    if (here && t.date <= today) [[t.acc, t.amt], [t.to, -t.amt]].forEach(([id, v]) => {            // для звірки з банком: усе, що вже пройшло по грошових рахунках
      if (!id || !v || debtAcc(id)) return; const b = R.bank[id] = R.bank[id] || { inN:0, inS:0, outN:0, outS:0 };
      if (v > 0){ b.inN++; b.inS += v; } else { b.outN++; b.outS -= v; }
    });
    if (t.to){ const toD = debtAcc(t.to); if (here && toD !== fromDebt){ const v = toD ? -t.amt : t.amt, k = toD ? t.to : t.acc; R.debt += v; R.mon[tm].debt += v; R.debtBy[k] = (R.debtBy[k] || 0) + v; } continue; }   // між своїми рахунками — не витрати; гроші з боргу на рахунок (повернення, позика) зменшують «погашено»
    if (t.cat === "rta"){ const im = incomeMonth(t); if (t.amt > 0 && !fromDebt && set.has(im)){ R.inc += t.amt; R.mon[im].inc += t.amt; } continue; }
    if (!here) continue;
    if (!t.cat){ if (!fromDebt){ R.unc.n++; if (t.amt < 0) R.unc.sum -= t.amt; } continue; }
    let live = 0, liveL = 0;
    tparts(t).forEach(x => { const c = catById(x.cat);
      if (debtCat(c)){ R.debt -= x.amt; R.mon[tm].debt -= x.amt; const da = c.pay && S.meta.accounts.find(a => a.payCat === c.id), k = da ? da.id : c.id; R.debtBy[k] = (R.debtBy[k] || 0) - x.amt; return; }       // платіж за боргом: з історії виписки або з категорії «Борги»
      const kd = K[x.cat] === "bill" ? "bill" : "life"; R.spend -= x.amt; R.mon[tm].spend -= x.amt; R[kd] -= x.amt; R.mon[tm][kd] -= x.amt; R.byCat[x.cat] = (R.byCat[x.cat] || 0) - x.amt; live += x.amt; if (kd === "life") liveL += x.amt; });
    if (fromDebt){ R.credit -= t.amt; R.credBy[t.acc] = (R.credBy[t.acc] || 0) - t.amt; R.debt += t.amt; R.mon[tm].debt += t.amt; R.debtBy[t.acc] = (R.debtBy[t.acc] || 0) + t.amt; }      // куплено в борг: витрата вже врахована, а гроші підуть платежем — двічі не рахуємо
    if (!live) continue;
    const k = merchKey(t) || normTxt(t.payee) || "—", p = R.payees[k] = R.payees[k] || { sum:0, life:0, n:0, names:{} };   // місця — з тієї ж бази, що й витрати
    p.sum -= live; p.life -= liveL; if (live < 0){ p.n++; const nm = t.payee || t.memo || "—"; p.names[nm] = (p.names[nm] || 0) + 1; }
  }
  return R;
}
const monShort = m => MSHORT[+m.slice(5, 7) - 1] + " " + m.slice(2, 4);
/* ---------- Підсумок місяця ---------- */
function monthSum(m){
  const R = periodData([m]), Pv = periodData([addMonth(m, -1)]);
  if (!R.inc && !R.spend && !R.debt) return null;
  const left = R.inc - R.spend - R.debt - R.lost, top = Object.keys(R.byCat).filter(id => catById(id) && R.byCat[id] > 0).sort((a, b) => R.byCat[b] - R.byCat[a]).slice(0, 3);
  const owed = S.meta.accounts.filter(a => !a.closed && a.payCat && catById(a.payCat)).reduce((x, a) => x + Math.max(0, -accBalance(a.id)), 0);
  return { m, R, prev: Pv.spend, left, top, owed };
}
function monthSumHtml(D){
  const { m, R, prev, left, top, owed } = D;
  const d = prev ? Math.round((R.spend - prev) / prev * 100) : null;
  return '<div class="ms-grid"><div><small>Дохід</small><b class="num">' + eur(R.inc) + '</b></div><div><small>Витрати</small><b class="num">' + eur(R.spend) + '</b></div>' +
      '<div><small>На борги</small><b class="num">' + eur(R.debt) + '</b></div><div class="' + (left < 0 ? "neg" : "pos") + '"><small>' + (left < 0 ? "Не вистачило" : "Залишилось") + '</small><b class="num">' + eur(Math.abs(left)) + '</b></div></div>' +
    '<ul class="ms-l">' +
      (top.length ? '<li>Найбільше: ' + top.map(id => catIcon(catById(id)) + " " + esc(catById(id).name) + " " + eur0(R.byCat[id])).join(" · ") + '</li>' : "") +
      (d !== null && prev > 0 ? '<li>Витрати ' + (d === 0 ? "такі самі, як у " + MONTHS_LOC[+addMonth(m, -1).slice(5, 7) - 1] : (d < 0 ? "менші на " : "більші на ") + Math.abs(d) + " %, ніж у " + MONTHS_LOC[+addMonth(m, -1).slice(5, 7) - 1] + " (" + (d < 0 ? "−" : "+") + eur0(Math.abs(R.spend - prev)).replace("−", "") + ")") + '</li>' : "") +
      (R.inc > 0 && left > 0 ? '<li>Ви зберегли ' + Math.round(left / R.inc * 100) + ' % доходу</li>' : "") +
      (owed ? '<li>Боргів залишилось: ' + eur(owed) + '</li>' : (R.debt ? '<li>Боргів більше немає 🎉</li>' : "")) +
      (R.unc.n ? '<li class="w">' + R.unc.n + ' ' + plural(R.unc.n, "операція", "операції", "операцій") + ' без категорії — у підсумок не ввійшли</li>' : "") +
      (Math.abs(R.lost) >= 100 ? '<li>' + (R.lost > 0 ? "Без запису пішло" : "Без запису прийшло") + ' ' + eur(Math.abs(R.lost)) + ' ' + L("(різниця під час звірки)") + '</li>' : "") +
    '</ul>' +
    '<div class="ms-b">' + (storyIds().includes(m) ? '<button class="btn small" data-act="story" data-id="' + m + '">▶ Історія</button>' : "") + '<button class="btn sec small" data-act="sumOpen" data-id="' + m + '">Детальний звіт</button><button class="btn sec small" data-act="sumHide" data-id="' + m + '">Сховати</button></div>';
}
function monthSumCard(){            // перші 10 днів місяця — підсумок попереднього
  const nowM = curMonth(), pm = addMonth(nowM, -1);
  if (S.month !== nowM || +todayStr().slice(8, 10) > 10 || S.meta.sumSeen === pm || budgetStart() > pm) return "";
  const D = monthSum(pm); if (!D) return "";
  return '<div class="card ms-card"><div class="ms-h">📅 Підсумок ' + MONTHS_GEN[+pm.slice(5, 7) - 1] + '</div>' + monthSumHtml(D) + '</div>';
}
/* ---------- Історії: рік або місяць у грошах ----------
   Повноекранні картки: торкнутися — далі, утримувати — пауза, потягнути вниз — закрити. Лише те, що вже було, без прогнозів. */
const SY_COL = ["#4aa3ff", "#ff9b30", "#3ad68a", "#ff6a94", "#b48bff", "#77857f"], SY_VIA = /(^| )(paypal|klarna|monobank|bargeld|geldautomat|sparkasse|western union|kasse)( |$)/;
const sySeen = () => { try { return JSON.parse(localStorage.getItem("budget-stories") || "[]"); } catch(_){ return []; } };
const sySee = id => { try { localStorage.setItem("budget-stories", JSON.stringify([...new Set(sySeen().concat(id))].slice(-60))); } catch(_){} };
const plL = (n, a, b, c) => L(plural(n, a, b, c));      // історії показуються без автоперекладу
const syName = id => id.length === 4 ? id : capMonth(id) + (id.slice(0, 4) === todayStr().slice(0, 4) ? "" : " " + id.slice(0, 4));
function storyIds(){
  const n = {}, today = todayStr(), nowM = curMonth(), y = +nowM.slice(0, 4);
  for (const t of allTx()) if (!t.to && !t.sys && t.amt < 0 && t.cat && t.cat !== "rta" && t.date <= today){ const m = t.date.slice(0, 7); n[m] = (n[m] || 0) + 1; }
  const ms = Object.keys(n).filter(m => n[m] >= 8 && m <= nowM && (m < nowM || +today.slice(8, 10) >= 10)).sort().reverse(), Y = yy => ms.filter(m => +m.slice(0, 4) === yy).length;
  const ys = (+nowM.slice(5, 7) <= 2 && Y(y - 1) >= 3 ? [y - 1] : []).concat(Y(y) >= 3 ? [y] : []);
  return ys.map(String).concat(ms.slice(0, 11));
}
function storyRow(){
  const ids = storyIds(); if (!ids.length) return ""; const seen = new Set(sySeen());
  return '<div class="sy-row" data-noi18n>' + ids.map(id => { const top = id.length === 7 ? topCat(id) : null;
    return '<button type="button" class="sy-b' + (seen.has(id) ? " seen" : "") + '" data-act="story" data-id="' + id + '" aria-label="' + esc(LT("Історія: {x}", { x: syName(id) })) + '"><i>' + (id.length === 4 ? "<b>" + id.slice(2) + "</b>" : top ? catIcon(top) : "🪙") + '</i><span>' + (id.length === 4 ? LT("{y} рік", { y: id }) : capMonth(id).slice(0, 9)) + '</span></button>'; }).join("") + '</div>';
}
function topCat(m){ const R = periodData([m]), k = Object.keys(R.byCat).filter(x => { const c = catById(x); return c && !debtCat(c) && catKinds()[x] !== "bill"; }).sort((a, b) => R.byCat[b] - R.byCat[a])[0]; return k ? catById(k) : null; }
function storyData(id){
  const yr = id.length === 4, today = todayStr(), nowM = curMonth(), ms = yr ? Array.from({ length:12 }, (_, i) => id + "-" + pad2(i + 1)).filter(m => m <= nowM) : [id], inM = new Set(ms);
  const R = periodData(ms), F = flowParts(R), K = catKinds(), own = ownNames(), C = {}, nice = s => C[s] || (C[s] = own(rawName(s) || s.length > 22 ? prettyShop(s) : s)), buys = [], days = {}, P = {};
  for (const t of allTx()){
    const m = t.date.slice(0, 7); if (t.to || !(t.amt < 0) || !t.cat || t.cat === "rta" || t.date > today || !inM.has(m) || isTech(t)) continue;
    const c = catById(tparts(t).slice().sort((a, b) => a.amt - b.amt)[0].cat); if (!c || debtCat(c)) continue;
    const bill = K[c.id] === "bill", nm = t.payee ? nice(t.payee) : "", b = { t, c, v:-t.amt, m, nm, bill }; buys.push(b); if (bill) continue;
    const d = days[t.date] = days[t.date] || { v:0, n:0 }; d.v += b.v; d.n++;
    if (nm && !SY_VIA.test(normTxt(nm))){ const k = flatNm(nm), o = P[k] = P[k] || { nm, n:0, v:0, c }; o.n++; o.v += b.v; }
  }
  const cats = Object.keys(R.byCat).map(k => ({ c:catById(k), v:R.byCat[k], n:buys.filter(b => b.c.id === k).length })).filter(x => x.c && x.v > 0).sort((a, b) => b.v - a.v);
  const places = Object.values(P).sort((a, b) => b.n - a.n || b.v - a.v), dk = Object.keys(days), top = dk.slice().sort((a, b) => days[b].v - days[a].v)[0], big = buys.filter(b => !b.bill).sort((a, b) => b.v - a.v).slice(0, 5);
  const act = ms.filter(m => flowHas(R.mon[m])), debts = S.meta.accounts.filter(a => a.payCat), closed = debts.filter(a => a.closed && a.closedAt && inM.has(a.closedAt.slice(0, 7))), owed = debts.reduce((s, a) => s + (a.closed ? 0 : Math.max(0, -accBalance(a.id))), 0);
  let hours = 0; if (WK.on()) buys.forEach(b => { const r = workRate(b.m); if (r) hours += b.v / r; });
  // 100 монет: частки, які разом дають рівно 100
  const left = Math.max(0, F.inc - F.out), base = Math.max(1, F.out + left), prt = FL.map(([k, nm, col]) => ({ k, nm, v:F[k] })).concat([{ k:"left", nm:"Лишилось", v:left }]).filter(x => x.v > 0); let sum = 0;
  prt.forEach(x => { x.e = x.v / base * 100; x.n = Math.floor(x.e); sum += x.n; }); prt.slice().sort((a, b) => (b.e - b.n) - (a.e - a.n)).slice(0, 100 - sum).forEach(x => { x.n++; }); prt.sort((a, b) => b.n - a.n);
  // місяць проти попереднього: що виросло й що зменшилось (поточний — за ті самі дні)
  let ch = null; if (!yr){ const pm = addMonth(id, -1), dd = id === nowM ? +today.slice(8, 10) : 0, A = dd ? periodData([id], dd) : R, B = periodData([pm], dd); if (B.spend > 0){ const L2 = [...new Set(Object.keys(A.byCat).concat(Object.keys(B.byCat)))].map(k => ({ c:catById(k), d:(A.byCat[k] || 0) - (B.byCat[k] || 0) })).filter(x => x.c && !debtCat(x.c) && Math.abs(x.d) >= 1000).sort((a, b) => b.d - a.d);
    ch = { pm, now:A.spend, was:B.spend, up:L2.filter(x => x.d > 0).slice(0, 2), dn:L2.filter(x => x.d < 0).reverse().slice(0, 2), same:!!dd }; } }
  const via = cats.length ? buys.filter(b => b.c.id === cats[0].c.id && realShop(b.t)).reduce((s, b) => s + b.v, 0) : 0;
  return { id, yr, ms, R, F, buys, cats, via, places, days, top, big, act, closed, owed, paid:Math.max(0, R.debt + R.credit), hours, prt, left, ch, live: ms.includes(nowM), cards:dk.length };
}
/* «Ваш тип»: найсильніша риса за частками витрат */
function storyType(D){
  const F = D.F, out = Math.max(1, F.out), life = Math.max(1, D.R.spend), sh = re => D.cats.filter(x => re.test(x.c.name)).reduce((s, x) => s + x.v, 0) / life, v = D.buys.filter(b => !b.bill).map(b => b.v).sort((a, b) => a - b), med = v[Math.floor(v.length / 2)] || 0, p100 = x => Math.round(x * 100);
  const T = [[F.debt / out / .3, "⚔️", "Борець із боргами", LT("{n} із кожних 100 € ви віддали на борги. Це найважча частина, і ви її робите.", { n:p100(F.debt / out) })],
    [D.F.inc > 0 ? D.left / D.F.inc / .15 : 0, "🐿️", "Білочка", LT("Із кожних 100 € доходу ви зберегли {n}. На зиму вистачить.", { n:p100(D.left / Math.max(1, D.F.inc)) })],
    [sh(SHOP_CAT.eat) / .22, "🍜", "Гурман", LT("Кафе й обіди — це {n} % ваших витрат.", { n:p100(sh(SHOP_CAT.eat)) })],
    [sh(SHOP_CAT.food) / .3, "🧑‍🍳", "Домашній кухар", LT("Продукти — це {n} % ваших витрат: холодильник повний.", { n:p100(sh(SHOP_CAT.food)) })],
    [(sh(SHOP_CAT.travel) + sh(SHOP_CAT.move)) / .25, "🧭", "Мандрівник", LT("Дорога забрала {n} % витрат. Удома не всидіти.", { n:p100(sh(SHOP_CAT.travel) + sh(SHOP_CAT.move)) })],
    [sh(SHOP_CAT.fun) / .18, "🎉", "Душа компанії", LT("Розваги — це {n} % ваших витрат.", { n:p100(sh(SHOP_CAT.fun)) })],
    [sh(Q_KCAT.kin) / .12, "💛", "Опора родини", LT("{n} % витрат — для рідних.", { n:p100(sh(Q_KCAT.kin)) })],
    [v.length >= 20 && med < 700 ? 1.02 : 0, "🪙", "Майстер дрібниць", LT("Половина ваших покупок дешевша за {x}.", { x:eur0(Math.ceil(med / 100) * 100) })]].sort((a, b) => b[0] - a[0]);
  return T[0][0] >= .9 ? T[0] : [1, "⚖️", "Майстер рівноваги", L("Жодна категорія не перетягнула все на себе.")];
}
/* Кулька — покупка, площа — сума. Легка фізика: гравітація, зіткнення, поштовх пальцем, нахил телефона */
function ballPit(cv, items, topY){
  const n = items.length, dpr = Math.min(2.5, window.devicePixelRatio || 1), c = cv.getContext("2d"), X = new Float32Array(n), Y = new Float32Array(n), PX = new Float32Array(n), PY = new Float32Array(n), RR = new Float32Array(n);
  const W = cv.clientWidth, H = cv.clientHeight, L2 = items.slice().sort((a, b) => b.v - a.v), amp = L2.map(b => Math.sqrt(b.v)); cv.width = W * dpr; cv.height = H * dpr;
  let k = 1, gx = 0, gy = 1, raf = 0, dead = false, calm = 0, seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, want = W * (H - topY) * .56, rOf = a => Math.max(n > 500 ? 3.6 : 5, Math.min(W * .16, a * k));
  for (let i = 0; i < 30; i++) k *= Math.sqrt(want / amp.reduce((s, a) => s + Math.PI * rOf(a) * rOf(a), 0));
  for (let i = 0; i < n; i++){ RR[i] = rOf(amp[i]); X[i] = PX[i] = RR[i] + rnd() * Math.max(1, W - 2 * RR[i]); Y[i] = PY[i] = -RR[i] - rnd() * H * 1.5; }
  let nb = 0; const rc = Math.max(5, RR[Math.min(n - 1, Math.floor(n * .1))] || 5); while (nb < n && RR[nb] > rc) nb++;
  const cs = rc * 2, gw = Math.ceil(W / cs) + 1, gh = Math.ceil(H * 2.7 / cs) + 2, head = new Int32Array(gw * gh), next = new Int32Array(n), yo = H * 1.6;
  const cell = i => { const a = Math.max(0, Math.min(gw - 1, X[i] / cs | 0)), b = Math.max(0, Math.min(gh - 1, (Y[i] + yo) / cs | 0)); return b * gw + a; };
  const hit = (i, j) => { const dx = X[j] - X[i], dy = Y[j] - Y[i], s = RR[i] + RR[j], d2 = dx * dx + dy * dy; if (d2 >= s * s || d2 < 1e-6) return; const d = Math.sqrt(d2), o = (s - d) / d, mi = RR[i] * RR[i], mj = RR[j] * RR[j], a = mj / (mi + mj), ax = dx * o * a, ay = dy * o * a, bx = dx * o * (1 - a), by = dy * o * (1 - a);
    X[i] -= ax; Y[i] -= ay; X[j] += bx; Y[j] += by; PX[i] -= ax * .62; PY[i] -= ay * .62; PX[j] += bx * .62; PY[j] += by * .62; };
  const step = () => {
    let e = 0; for (let i = 0; i < n; i++){ let vx = (X[i] - PX[i]) * .996, vy = (Y[i] - PY[i]) * .996; const m = 9, sp = Math.abs(vx) + Math.abs(vy); e += sp; if (vx > m) vx = m; else if (vx < -m) vx = -m; if (vy > m) vy = m; else if (vy < -m) vy = -m; PX[i] = X[i]; PY[i] = Y[i]; X[i] += vx + gx * .15; Y[i] += vy + gy * .15; }
    for (let it = 0; it < 3; it++){
      head.fill(-1); for (let i = nb; i < n; i++){ const q0 = cell(i); next[i] = head[q0]; head[q0] = i; }
      for (let i = 0; i < nb; i++) for (let j = i + 1; j < n; j++) if (Math.abs(X[j] - X[i]) < RR[i] + RR[j]) hit(i, j);
      for (let b = 0; b < gh; b++) for (let a = 0; a < gw; a++) for (let i = head[b * gw + a]; i >= 0; i = next[i]){
        for (let j = next[i]; j >= 0; j = next[j]) hit(i, j);
        if (a + 1 < gw) for (let j = head[b * gw + a + 1]; j >= 0; j = next[j]) hit(i, j);
        if (b + 1 < gh) for (let d = -1; d <= 1; d++) if (a + d >= 0 && a + d < gw) for (let j = head[(b + 1) * gw + a + d]; j >= 0; j = next[j]) hit(i, j); }
      for (let i = 0; i < n; i++){ const r = RR[i]; if (X[i] < r) X[i] = r; else if (X[i] > W - r) X[i] = W - r; if (Y[i] > H - r){ Y[i] = H - r; PX[i] += (X[i] - PX[i]) * .06; } else if (Y[i] < r && gy < 0) Y[i] = r; }
    }
    return e / n;
  };
  const SP = {}, mix = (h, t, p) => { const f = i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - p) + t * p); return "rgb(" + f(1) + "," + f(3) + "," + f(5) + ")"; };
  const sprite = (col, em, r) => { const s = r > 13 ? 64 : r > 7 ? 20 : 9, key = col + s + (s === 64 ? em : ""); if (SP[key]) return SP[key]; const z = document.createElement("canvas"), R = s * dpr, g = z.getContext("2d"); z.width = z.height = R * 2 + 2; g.translate(R + 1, R + 1);
    const q0 = g.createRadialGradient(-R * .35, -R * .4, R * .08, 0, 0, R); q0.addColorStop(0, mix(col, 255, .5)); q0.addColorStop(.45, col); q0.addColorStop(1, mix(col, 0, .28)); g.fillStyle = q0; g.beginPath(); g.arc(0, 0, R, 0, 6.2832); g.fill();
    if (s === 64){ g.font = R * .95 + "px -apple-system,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(em, 0, R * .08); } return SP[key] = z; };
  const draw = () => { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); for (let i = n - 1; i >= 0; i--){ const r = RR[i]; if (Y[i] < -r) continue; c.drawImage(sprite(L2[i].col, L2[i].em, r), X[i] - r, Y[i] - r, r * 2, r * 2); } };
  let last = 0, acc = 0; const loop = t => { raf = 0; if (dead) return; acc += Math.min(34, last ? t - last : 16); last = t; let e = 0; while (acc >= 8){ e = step(); acc -= 8; } draw(); calm = e < .035 ? calm + 1 : 0; if (calm < 90) raf = requestAnimationFrame(loop); else last = 0; };
  const wake = () => { calm = 0; if (!raf && !dead) raf = requestAnimationFrame(loop); };
  return { start: wake, stop: () => { dead = true; cancelAnimationFrame(raf); }, settle: k0 => { for (let i = 0; i < k0; i++) step(); draw(); }, tilt: (a, b) => { gx = a; gy = b; wake(); },
    push: (mx, my, vx, vy) => { for (let i = 0; i < n; i++){ const dx = X[i] - mx, dy = Y[i] - my, d = Math.sqrt(dx * dx + dy * dy), q0 = 78 + RR[i]; if (d < q0){ const w = 1 - d / q0; PX[i] -= vx * w * .55 + dx / (d + 1) * w * 2.2; PY[i] -= vy * w * .55 + dy / (d + 1) * w * 2.2; } } wake(); } };
}
function coinGrid(cv, prt, cols, still){          // 100 монет перевертаються й фарбуються: видно, куди пішли кожні 100 €
  const dpr = Math.min(3, window.devicePixelRatio || 1), W = cv.clientWidth, s = W / 10, r = s * .43, c = cv.getContext("2d"), of = prt.flatMap(x => Array(x.n).fill(x.k)), t0 = performance.now(); cv.width = cv.height = W * dpr;
  const coin = (x, y, sx, col, gold) => { c.save(); c.translate(x, y); c.scale(Math.max(.04, sx), 1); c.fillStyle = col; c.beginPath(); c.arc(0, 0, r, 0, 6.2832); c.fill(); c.strokeStyle = gold ? "rgba(120,72,0,.45)" : "rgba(255,255,255,.35)"; c.lineWidth = Math.max(1, r * .1); c.beginPath(); c.arc(0, 0, r * .76, 0, 6.2832); c.stroke(); if (gold){ c.fillStyle = "#8a5200"; c.font = "800 " + r * 1.02 + "px -apple-system,Inter,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("€", 0, r * .06); } c.restore(); };
  (function f(t){ if (!cv.isConnected) return; const el = still ? 1e6 : t - t0; let live = false; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, W);
    for (let i = 0; i < 100; i++){ const a = i % 10, b = Math.floor(i / 10), p = Math.min(1, Math.max(0, (el - 650 - i * 16) / 420)), q0 = Math.min(1, Math.max(0, (el - (a + b) * 24) / 320)); if (p < 1) live = true; if (!q0) continue; const e = 1 - Math.pow(1 - q0, 3); c.globalAlpha = e; coin(a * s + s / 2, b * s + s / 2 - (1 - e) * 26, Math.abs(Math.cos(Math.PI * p)), p < .5 ? "#ffcb52" : cols[of[i]], p < .5); }
    c.globalAlpha = 1; if (live) requestAnimationFrame(f); })(t0);
}
const syCount = (el, to, fmt, still) => { if (HIDE || still){ el.textContent = fmt(to); return; } const t0 = performance.now(), d = 1300; el.textContent = fmt(0); (function f(t){ if (!el.isConnected) return; const p = Math.min(1, Math.max(0, (t - t0) / d)), e = 1 - Math.pow(2, -10 * p); el.textContent = fmt(Math.round(to * (p >= 1 ? 1 : e))); if (p < 1) requestAnimationFrame(f); })(t0); };
const syInt = n => nsp(NF0.format(n)), syAdd = (s, i, tag) => '<' + (tag || "p") + ' class="in" style="--i:' + i + '">' + s + '</' + (tag || "p") + '>';
function storySlides(D){
  const Y = D.yr, nm = syName(D.id), SL = [], e = esc, per = Y ? L("року") : L("місяця"), nB = D.buys.length, cx = i => D.cats[i], col = {}; D.cats.slice(0, 5).forEach((x, i) => { col[x.c.id] = SY_COL[i]; });
  const add = o => SL.push(o), N = v => '<b class="num" data-n="' + v + '" data-f="eur"></b>';
  // 1 обкладинка
  add({ k:"cover", bg:"#0a5c4c", fg:"#fff6dc", dur:5200, html:'<div class="sy-coin" aria-hidden="true"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="98" fill="#f2a91c"/><circle cx="100" cy="96" r="96" fill="#ffd25e"/><circle cx="100" cy="96" r="77" fill="none" stroke="#e39a12" stroke-width="5"/><text x="100" y="104" text-anchor="middle" dominant-baseline="central" font-family="-apple-system,Inter,sans-serif" font-weight="800" font-size="112" fill="#a86100">€</text></svg></div>' +
    '<div class="sy-t"><h2 class="sy-big' + (Y ? " yr" : "") + '" style="--n:' + Math.max(4, nm.replace(/ \d+$/, "").length) + '">' + (Y ? D.id : capMonth(D.id)).split("").map((ch, i) => '<span style="--i:' + i + '">' + e(ch) + '</span>').join("") + '</h2>' + syAdd(Y ? L("Ваш рік у грошах") : L("Ваш місяць у грошах"), 7, "h3") + syAdd(syInt(nB) + " " + plL(nB, "покупка", "покупки", "покупок") + (Y ? " · " + D.act.length + " " + plL(D.act.length, "місяць", "місяці", "місяців") : D.live ? " · " + L("місяць ще триває") : ""), 9) + '</div><p class="sy-tip in" style="--i:14">' + L("Торкніться — далі. Утримуйте — пауза.") + '</p>' });
  // 2 кульки
  if (nB >= 8) add({ k:"balls", bg:"#0b1512", fg:"#ffffff", dur:11000, pit:true, html:'<canvas class="sy-pit" aria-hidden="true"></canvas><div class="sy-t"><h2><b class="num" data-n="' + nB + '" data-f="int"></b> ' + plL(nB, "покупка", "покупки", "покупок") + '</h2>' + syAdd(L("Кожна кулька — одна з них. Більша сума — більша кулька."), 2) + '<div class="sy-lg in" style="--i:5">' + D.cats.slice(0, 5).map((x, i) => '<span><i style="background:' + SY_COL[i] + '"></i>' + e(x.c.name) + ' <b class="num">' + x.n + '</b></span>').join("") + '</div></div><button type="button" class="sy-pill" data-tilt hidden>📱 ' + L("Нахиляйте телефон") + '</button><p class="sy-tip sy-mv in" style="--i:12">' + L("Проведіть пальцем — кульки розлетяться") + '</p>' });
  // 3 сто монет
  const CC = { bill:"#4aa3ff", debt:"#b48bff", life:"#ff9b30", lost:"#93a19b", left:"#3ad68a" }; if (D.prt.length > 1) add({ k:"coins", bg:"#0d3b33", fg:"#ffffff", dur:8200, html:'<div class="sy-t"><h2>' + L("З кожних 100 €") + '</h2>' + syAdd(D.left > 0 ? L("Так розійшлися гроші, що прийшли") : L("Так розійшлися гроші, які ви витратили"), 1) + '</div><div class="sy-cg"><canvas aria-hidden="true"></canvas></div><div class="sy-rows">' + D.prt.filter(x => x.n > 0).map((x, i) => '<div class="in" style="--i:' + (6 + i * 2) + '"><i style="background:' + CC[x.k] + '"></i><span>' + L(x.nm) + '</span><b class="num">' + x.n + ' €</b></div>').join("") + '</div>', on:(el, still) => coinGrid(q(el, "canvas"), D.prt, CC, still) });
  // 4 подіум
  if (D.cats.length >= 3){ const T = [cx(1), cx(0), cx(2)], mx = cx(0).v; add({ k:"podium", bg:"#ff7a3d", fg:"#2b0f02", dur:7200, html:'<div class="sy-t"><h2>' + L("Куди пішло найбільше") + '</h2></div><div class="sy-pod">' + T.map((x, i) => '<div class="p' + i + '"><em class="in" style="--i:' + [6, 10, 3][i] + '">' + catIcon(x.c) + '</em><div class="bar" style="--h:' + Math.max(26, Math.round(x.v / mx * 100)) + '%;--d:' + [260, 620, 0][i] + 'ms"><b>' + [2, 1, 3][i] + '</b></div><span>' + e(x.c.name) + '</span>' + N(x.v) + '</div>').join("") + '</div>' + (D.cats[3] ? syAdd(L("Далі:") + " " + D.cats.slice(3, 5).map(x => e(catIcon(x.c) + "\u00a0" + x.c.name) + "\u00a0" + eur0(x.v)).join(" · "), 14) : "") }); }
  if (D.via >= 10000 && D.via >= D.cats[0].v * .25){ const s = SL[SL.length - 1]; if (s && s.k === "podium") s.html += '<button type="button" class="sy-pill in" style="--i:17" data-tidy>' + LT("«{c}»: {x} з них — PayPal без розбору. Розкласти ›", { c:esc(D.cats[0].c.name), x:eur0(D.via) }) + '</button>'; }
  // 5 зміни до попереднього місяця
  if (D.ch && (D.ch.up.length || D.ch.dn.length)){ const d = D.ch.now - D.ch.was, rw = (x, up, i) => '<div class="in" style="--i:' + (4 + i * 2) + '"><em>' + catIcon(x.c) + '</em><span>' + e(x.c.name) + '</span><b class="num">' + (up ? "▲" : "▼") + " " + eur0(Math.abs(x.d)) + '</b></div>'; let i = 0;
    add({ k:"change", bg:d <= 0 ? "#1f7a4a" : "#6d2348", fg:"#ffffff", dur:7000, html:'<div class="sy-t"><h2>' + (d <= 0 ? L("Менше, ніж місяць тому") : L("Більше, ніж місяць тому")) + '</h2><p class="sy-num">' + (d > 0 ? "+" : "−") + N(Math.abs(d)) + '</p>' + syAdd(LT(D.ch.same ? "Порівняно з {m}, за ті самі дні" : "Порівняно з {m}", { m:MONTHS_INS(D.ch.pm) }), 2) + '</div><div class="sy-rows sy-chg">' + D.ch.up.map(x => rw(x, true, i++)).join("") + D.ch.dn.map(x => rw(x, false, i++)).join("") + '</div>' }); }
  // 6 улюблене місце
  const pl = D.places[0]; if (pl && pl.n >= (Y ? 8 : 3)){ const span = D.act.reduce((s, m) => s + (m === curMonth() ? +todayStr().slice(8, 10) : daysIn(m)), 0), ev = span / pl.n; add({ k:"place", bg:"#ffd84a", fg:"#1f1700", dur:7600, html:'<div class="sy-t">' + syAdd(Y ? L("Ваше місце року") : L("Ваше місце місяця"), 0) + '<h2 class="sy-pl" style="--n:' + Math.max(5, pl.nm.length) + '">' + e(pl.nm) + '</h2><h3 class="in" style="--i:2"><span class="num" data-n="' + pl.n + '" data-f="int"></span> ' + plL(pl.n, "раз", "рази", "разів") + '</h3></div><div class="sy-tl">' + tally(pl.n) + '</div>' + syAdd(LT("Разом {x}, у середньому {y} за раз", { x:'<b class="num">' + eur0(pl.v) + '</b>', y:'<b class="num">' + eur(Math.round(pl.v / pl.n)) + '</b>' }) + (ev >= 1.5 && Y ? ". " + (ev < 10 ? LT("Це раз на {n} дня", { n:nf(ev, 1) }) : LT("Це раз на {n}", { n:nf(ev) + " " + plL(Math.round(ev), "день", "дні", "днів") })) : ""), 8) + (D.places[1] && D.places[1].n > 2 ? syAdd(L("Далі:") + " " + D.places.slice(1, 4).map(x => e(x.nm) + " " + x.n + "×").join(" · "), 11) : "") }); }
  // 7 календар
  if (D.top && D.cards >= 6) add({ k:"cal", bg:"#0d2b63", fg:"#ffffff", dur:7000, html:'<div class="sy-t">' + syAdd(L("Найдорожчий день"), 0) + '<h2>' + e(dayLabel(D.top).replace(/,.*$/, "").replace(/ \d{4}$/, "")) + '</h2><h3 class="in" style="--i:2">' + N(D.days[D.top].v) + '</h3></div>' + (Y ? yearHeat(D) : monHeat(D)) + syAdd(Y ? L("Кожна клітинка — день. Світліша — більше витрат на життя.") : L("Світліший день — більше витрат на життя."), 9) });
  // 8 чек
  if (D.big.length >= 3) add({ k:"receipt", bg:"#b8322a", fg:"#ffffff", dur:7800, html:'<div class="sy-t"><h2>' + L("Найбільші покупки") + '</h2></div><div class="sy-slot"><div class="sy-rc"><p class="hd">' + e(nm) + '</p>' + D.big.map(b => '<div><span>' + e(b.nm || b.c.name) + '<small>' + shortDate(b.t.date) + ' · ' + e(b.c.name) + '</small></span><b class="num">' + eur(b.v) + '</b></div>').join("") + '<div class="tt"><span>' + L("Разом") + '</span><b class="num">' + eur(D.big.reduce((s, b) => s + b.v, 0)) + '</b></div><svg class="bc" viewBox="0 0 200 34" preserveAspectRatio="none" aria-hidden="true">' + barCode(D.id) + '</svg></div></div>' });
  // 9 борги
  if (D.paid >= 5000){ const tot = D.paid + D.owed, sh = Math.round(D.paid / tot * 100); add({ k:"debt", bg:"#4a1f86", fg:"#ffffff", dur:7600, conf:D.closed.length > 0 || !D.owed, html:'<div class="sy-t">' + syAdd(Y ? L("На борги цього року пішло") : L("На борги цього місяця пішло"), 0) + '<h2>' + N(D.paid) + '</h2></div><div class="sy-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" class="bgc"/><circle cx="60" cy="60" r="50" class="fgc" style="--p:' + (314.16 * (1 - sh / 100)).toFixed(1) + '"/></svg><div><b class="num">' + (D.owed ? eur0(D.owed) : "0 €") + '</b><small>' + L("лишилось сьогодні") + '</small></div></div>' + (D.closed.length ? '<div class="sy-rows">' + D.closed.slice(0, 3).map((a, i) => '<div class="in" style="--i:' + (7 + i * 2) + '"><em>✓</em><span>' + e(a.name) + '</span><b>' + L("закрито") + '</b></div>').join("") + '</div>' : syAdd(D.owed ? L("Кожен платіж робить це коло повнішим.") : L("Боргів більше немає!"), 7)) }); }
  // 10 години роботи
  if (D.hours >= 5 && !HIDE){ const wd = D.hours / (((WK.cfg() || {}).hpw || 40) / 5), H = D.cats.slice(0, 3).map(x => ({ x, h:D.buys.filter(b => b.c.id === x.c.id).reduce((s, b) => s + (workRate(b.m) ? b.v / workRate(b.m) : 0), 0) })); add({ k:"hours", bg:"#1a2340", fg:"#fff6dc", dur:7000, html:'<div class="sy-t">' + syAdd(L("Щоб це оплатити, ви працювали"), 0) + '<h2><b class="num" data-n="' + Math.round(D.hours) + '" data-f="int"></b> ' + plL(Math.round(D.hours), "годину", "години", "годин") + '</h2>' + syAdd(LT("Це {n} робочих днів. Без боргів, лише покупки", { n:syInt(Math.round(wd)) }), 2) + '</div><div class="sy-clk" aria-hidden="true"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="#fff6dc"/>' + Array.from({ length:12 }, (_, i) => '<rect x="97.5" y="12" width="5" height="' + (i % 3 ? 10 : 18) + '" rx="2.5" fill="#1a2340" transform="rotate(' + i * 30 + ' 100 100)"/>').join("") + '<rect class="hh" x="96" y="52" width="8" height="52" rx="4" fill="#1a2340"/><rect class="mh" x="97.5" y="28" width="5" height="76" rx="2.5" fill="#e0662f"/><circle cx="100" cy="100" r="7" fill="#1a2340"/></svg></div><div class="sy-rows">' + H.map((o, i) => '<div class="in" style="--i:' + (7 + i * 2) + '"><em>' + catIcon(o.x.c) + '</em><span>' + e(o.x.c.name) + '</span><b class="num">' + syInt(Math.round(o.h)) + ' ' + L("год") + '</b></div>').join("") + '</div>' }); }
  // 11 тип
  const T = storyType(D); add({ k:"type", bg:"#0f6e58", fg:"#ffffff", dur:6400, html:'<div class="sy-t sy-c">' + syAdd(Y ? L("Ваш тип року") : L("Ваш тип місяця"), 0) + '<div class="sy-em" aria-hidden="true">' + T[1] + '</div><h2 class="in" style="--i:5">' + L(T[2]) + '</h2>' + syAdd(T[3], 8) + '</div>' });
  // 12 картка
  add({ k:"end", bg:"#0a5c4c", fg:"#fff6dc", dur:0, conf:Y, html:'<div class="sy-end"><canvas class="sy-card" width="1080" height="1920" role="img" aria-label="' + e(LT("Історія: {x}", { x:nm })) + '"></canvas><div class="sy-btns"><button type="button" class="sy-go" data-share>' + L("Поділитися") + '</button><div><button type="button" data-sums></button><button type="button" data-again>↺ ' + L("Ще раз") + '</button></div></div></div>' });
  return SL;
}
const MONTHS_INS = m => LANG === "uk" ? ["січнем","лютим","березнем","квітнем","травнем","червнем","липнем","серпнем","вереснем","жовтнем","листопадом","груднем"][+m.slice(5, 7) - 1] : MONTHS[+m.slice(5, 7) - 1];
function tally(n){                             // риски п’ятірками, ніби в зошиті
  const g = Math.ceil(n / 5), w = 34, h = 40, cols = g <= 4 ? Math.max(2, g) : g <= 10 ? 5 : g <= 24 ? 6 : g <= 40 ? 8 : 10, rows = Math.ceil(g / cols), W = cols * w, H = rows * (h + 10); let seed = 11, s = "", k = 0; const r = a => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647 - .5) * a; }, st = Math.min(26, 2200 / n);
  for (let i = 0; i < g; i++){ const x = (i % cols) * w + 4, y = Math.floor(i / cols) * (h + 10) + 4, m = Math.min(5, n - i * 5);
    for (let j = 0; j < m; j++){ const d = j < 4 ? "M" + (x + j * 5.6 + 2 + r(1.6)).toFixed(1) + " " + (y + r(4)).toFixed(1) + "L" + (x + j * 5.6 + 2 + r(1.6)).toFixed(1) + " " + (y + 32 + r(4)).toFixed(1) : "M" + (x - 2.5).toFixed(1) + " " + (y + 25 + r(4)).toFixed(1) + "L" + (x + 24).toFixed(1) + " " + (y + 7 + r(4)).toFixed(1); s += '<path d="' + d + '" pathLength="1" style="--t:' + Math.round(500 + k++ * st) + 'ms"/>'; } }
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="max-height:min(44vh,' + Math.round(H * 2) + 'px)" aria-hidden="true">' + s + '</svg>';
}
const barCode = s => { let x = 0, h = 0, o = ""; for (const ch of s + "budget") h = (h * 31 + ch.charCodeAt(0)) >>> 0; while (x < 196){ h = (h * 1103515245 + 12345) >>> 0; const w = 1 + (h >>> 8) % 4; o += '<rect x="' + x + '" width="' + w + '" height="34"/>'; x += w + 1 + (h >>> 16) % 4; } return o; };
const heatA = (v, mx) => v > 0 ? (.22 + .78 * Math.sqrt(v / mx)).toFixed(2) : 0;
function yearHeat(D){ const mx = D.days[D.top].v; return '<div class="sy-heat in" style="--i:3">' + Array.from({ length:12 }, (_, i) => { const m = D.id + "-" + pad2(i + 1); return '<div><small>' + MSHORT[i] + '</small>' + Array.from({ length:31 }, (_, d) => { if (d + 1 > daysIn(m)) return '<i class="no"></i>'; const k = m + "-" + pad2(d + 1), v = (D.days[k] || {}).v || 0, a = heatA(v, mx); return '<i' + (k === D.top ? ' class="mx"' : "") + (a ? ' style="background:rgba(143,214,255,' + a + ')"' : "") + '></i>'; }).join("") + '</div>'; }).join("") + '</div>'; }
function monHeat(D){ const m = D.id, mx = D.days[D.top].v, lead = (new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, 1).getDay() + 6) % 7; return '<div class="sy-mh in" style="--i:3">' + WD.slice(1).concat(WD[0]).map(w => '<small>' + esc(w) + '</small>').join("") + '<i class="no"></i>'.repeat(lead) + Array.from({ length:daysIn(m) }, (_, d) => { const k = m + "-" + pad2(d + 1), v = (D.days[k] || {}).v || 0, a0 = +heatA(v, mx), a = a0 < .55 ? Math.min(a0, .42) : Math.max(a0, .7); return '<i' + (k === D.top ? ' class="mx"' : "") + ' style="background:rgba(143,214,255,' + (a || .08) + ');color:' + (a > .55 ? "#0d2b63" : "#fff") + '">' + (d + 1) + '</i>'; }).join("") + '</div>'; }
/* Картка, якою можна поділитися: 1080 × 1920 */
function storyCard(cv, D, sums){
  const c = cv.getContext("2d"), W = 1080, H = 1920, F = 'ui-rounded,"SF Pro Rounded",-apple-system,Inter,"Segoe UI",sans-serif', cream = "#fff6dc", soft = "rgba(255,246,220,.74)", money = v => sums && !HIDE ? eur0(v) : null;
  const tx = (s, x, y, size, w, col, al) => { c.fillStyle = col || cream; c.textAlign = al || "left"; c.textBaseline = "alphabetic"; c.font = (w || 700) + " " + size + "px " + F; c.fillText(s, x, y); }, fit = (s, mw, size, w) => { let z = size; do { c.font = w + " " + z + "px " + F; } while (c.measureText(s).width > mw && (z -= 4) > 24); return z; };
  const box = (x, y, w, h, r, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.fill(); };
  c.fillStyle = "#0a5c4c"; c.fillRect(0, 0, W, H);
  c.save(); c.translate(905, 118); c.scale(.86, .86); c.fillStyle = "#f2a91c"; c.beginPath(); c.arc(0, 12, 330, 0, 6.2832); c.fill(); c.fillStyle = "#ffd25e"; c.beginPath(); c.arc(0, 0, 326, 0, 6.2832); c.fill(); c.strokeStyle = "#e39a12"; c.lineWidth = 16; c.beginPath(); c.arc(0, 0, 262, 0, 6.2832); c.stroke(); c.fillStyle = "#a86100"; c.font = "800 380px " + F; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("€", 0, 22); c.restore();
  const nm = D.yr ? D.id : capMonth(D.id), z = fit(nm, 900, D.yr ? 330 : 210, 800); tx(nm, 76, 660, z, 800); tx(D.yr ? L("мій рік у грошах") : L("мій місяць у грошах"), 84, D.yr ? 742 : 760, 54, 600, soft);
  // три найбільші категорії
  const T = D.cats.slice(0, 3), mx = T.length ? T[0].v : 1, all = Math.max(1, D.cats.reduce((s, x) => s + x.v, 0)); let y = 830;
  T.forEach((x, i) => { const bw = Math.max(136, 928 * x.v / mx), lab = money(x.v) || Math.round(x.v / all * 100) + " %", s2 = fit(x.c.name, 480, 46, 700), txt = col => { tx(x.c.name, 190, y + 72, s2, 700, col); tx(lab, 976, y + 73, 50, 800, col, "right"); };
    box(76, y, 928, 110, 32, "rgba(255,255,255,.1)"); txt(cream); c.save(); box(76, y, bw, 110, 32, ["#ffcb52", "#ff9b30", "#6db6ff"][i]); c.clip(); txt("#1f1700"); c.restore(); tx(catIcon(x.c), 104, y + 75, 56, 400, "#1f1700"); y += 128; });
  // чотири факти
  const pl = D.places[0], ty = storyType(D), facts = [[syInt(D.buys.length), plL(D.buys.length, "покупка", "покупки", "покупок")]]; if (pl) facts.push([pl.nm, pl.n + " " + plL(pl.n, "раз", "рази", "разів")]); if (D.paid >= 5000) facts.push([money(D.paid) || Math.round(D.F.debt / Math.max(1, D.F.out) * 100) + " %", sums && !HIDE ? L("віддано на борги") : L("витрат — на борги")]); if (facts.length < 4 && D.hours >= 5) facts.push([syInt(Math.round(D.hours)), L("годин роботи")]);
  if (facts.length % 2) facts.push([ty[1], L(ty[2])]); y += 22; facts.slice(0, 4).forEach((f, i) => { const x = 76 + (i % 2) * 474, yy = y + Math.floor(i / 2) * 236; box(x, yy, 454, 216, 40, "rgba(255,255,255,.1)"); tx(f[0], x + 36, yy + 112, fit(f[0], 382, 78, 800), 800); tx(f[1], x + 36, yy + 172, fit(f[1], 382, 40, 600), 600, soft); });
  y += Math.ceil(Math.min(4, facts.length) / 2) * 236; if (y < 1770){ const s = ty[1] + " " + L(ty[2]); if (facts.length < 5 && !facts.some(f => f[0] === ty[1])) tx(s, W / 2, Math.min(1786, y + 84), fit(s, 900, 56, 700), 700, cream, "center"); }
  tx(L("Мій бюджет"), W / 2, 1868, 40, 600, soft, "center");
}
let story = null;
function openStory(id, from){
  if (story) return; const D = storyData(id); if (!D.buys.length) return toast("За цей період записів немає"); closeSheet();
  const SL = storySlides(D), still = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches), ov = document.createElement("div"), metas = [...document.querySelectorAll('meta[name="theme-color"]')].map(m => [m, m.content]); let at = -1, bar = null, paused = false, pit = null, sums = false, P = null, onTilt = null;
  ov.className = "sy" + (still ? " still" : ""); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", LT("Історія: {x}", { x:syName(id) })); ov.setAttribute("data-noi18n", ""); ov.tabIndex = -1;
  ov.innerHTML = '<div class="sy-top"><div class="sy-bars">' + SL.map(() => '<i><b></b></i>').join("") + '</div><div class="sy-hd"><span>' + esc(syName(id)) + '</span><button type="button" data-pause aria-label="' + esc(L("Пауза")) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button><button type="button" data-close aria-label="' + esc(L("Закрити")) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></div></div><div class="sy-s" aria-live="polite"></div><canvas class="sy-cf" aria-hidden="true"></canvas>';
  document.body.appendChild(ov); document.documentElement.classList.add("sheet-open"); const box = q(ov, ".sy-s"), bars = [...ov.querySelectorAll(".sy-bars b")], FM = { eur:eur0, int:syInt };
  const untilt = () => { if (onTilt){ window.removeEventListener("devicemotion", onTilt); onTilt = null; } };
  const tiltOn = () => { if (onTilt || !pit) return; const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ? 1 : -1; onTilt = e => { const a = e.accelerationIncludingGravity; if (a && a.x != null && pit) pit.tilt(Math.max(-1.6, Math.min(1.6, ios * a.x / 9.8 * 1.25)), Math.max(-1.6, Math.min(1.6, -ios * a.y / 9.8))); }; window.addEventListener("devicemotion", onTilt); const b = q(box, "[data-tilt]"); if (b) b.hidden = true; };
  const pause = on => { paused = on; ov.classList.toggle("hold", on); if (bar) try { on ? bar.pause() : bar.play(); } catch(_){} };
  const go = i => {
    if (i >= SL.length) return; i = Math.max(0, i); at = i; const s = SL[i]; if (pit){ pit.stop(); pit = null; } untilt(); if (bar){ bar.onfinish = null; try { bar.cancel(); } catch(_){} bar = null; }
    ov.style.setProperty("--bg", s.bg); ov.style.setProperty("--fg", s.fg); ov.classList.toggle("lite", /^#(2|1f)/.test(s.fg)); metas.forEach(([m]) => { m.content = s.bg; }); bars.forEach((b, j) => { b.style.transform = "scaleX(" + (j < i ? 1 : 0) + ")"; });
    box.innerHTML = '<div class="sy-c0 k-' + s.k + '">' + s.html + '</div>'; const el = box.firstChild; el.querySelectorAll("[data-n]").forEach(x => syCount(x, +x.dataset.n, FM[x.dataset.f] || syInt, still));
    if (s.pit){ const col = {}; D.cats.slice(0, 5).forEach((x, k) => { col[x.c.id] = SY_COL[k]; }); const t = q(el, ".sy-t"), pcv = q(el, ".sy-pit"); pit = ballPit(pcv, D.buys.map(b => ({ v:b.v, col:col[b.c.id] || SY_COL[5], em:catIcon(b.c) })), t.offsetTop + t.offsetHeight); if (still) pit.settle(900); else pit.start();
      const DM = window.DeviceMotionEvent, touch = window.matchMedia && matchMedia("(pointer:coarse)").matches; if (DM && touch && window.top === window && !still){ const b = q(el, "[data-tilt]"); if (typeof DM.requestPermission === "function"){ b.hidden = false; b.onclick = () => DM.requestPermission().then(r => { if (r === "granted") tiltOn(); else b.hidden = true; }).catch(() => { b.hidden = true; }); } else tiltOn(); } }
    if (s.on) s.on(el, still); if (s.k === "end") endCard(el); if (s.conf && !still) confetti(q(ov, ".sy-cf"));
    if (still || !s.dur) bars[i].style.transform = "scaleX(1)"; else { bar = bars[i].animate([{ transform:"scaleX(0)" }, { transform:"scaleX(1)" }], { duration:s.dur, fill:"forwards" }); bar.onfinish = () => go(at + 1); if (paused) bar.pause(); }
  };
  const endCard = el => { const cv = q(el, ".sy-card"), bs = q(el, "[data-sums]"), pt = () => { storyCard(cv, D, sums); bs.textContent = sums ? "🙈 " + L("Без сум") : "👁 " + L("Із сумами"); }; pt(); bs.hidden = HIDE; bs.onclick = () => { sums = !sums; haptic(); pt(); }; q(el, "[data-again]").onclick = () => { haptic(); go(0); };
    q(el, "[data-share]").onclick = () => cv.toBlob(b => { if (b) saveFile("budget-" + D.id + ".png", b, "image/png"); }, "image/png"); };
  const close = () => { if (!story) return; story = null; if (pit) pit.stop(); untilt(); if (bar){ bar.onfinish = null; } document.removeEventListener("keydown", keys, true); metas.forEach(([m, v]) => { m.content = v; }); document.documentElement.classList.remove("sheet-open"); const end = () => { ov.remove(); refresh(); if (from && from.focus){ const b = document.querySelector('[data-act="story"][data-id="' + id + '"]'); if (b) b.focus({ preventScroll:true }); } }; if (still || !ov.animate) return end(); ov.animate([{ transform:ov.style.transform || "none", opacity:1 }, { transform:"translateY(34%) scale(.86)", opacity:0 }], { duration:240, easing:"ease-in" }).onfinish = end; };
  const keys = e => { if (e.key === "Escape") close(); else if (e.key === "ArrowRight") go(at + 1); else if (e.key === "ArrowLeft") go(at - 1); else if (e.key === " "){ pause(!paused); } else return; e.preventDefault(); e.stopPropagation(); };
  document.addEventListener("keydown", keys, true);
  ov.addEventListener("click", e => { if (e.target.closest("[data-close]")) close(); else if (e.target.closest("[data-tidy]")){ close(); setTimeout(tidySheet, 300); } else if (e.target.closest("[data-pause]")) pause(!paused); });
  ov.addEventListener("pointerdown", e => { if (e.target.closest("button") || P) return; P = { x:e.clientX, y:e.clientY, lx:e.clientX, ly:e.clientY, t:Date.now(), id:e.pointerId, was:paused, mode:"" }; pause(true); try { ov.setPointerCapture(e.pointerId); } catch(_){} });
  ov.addEventListener("pointermove", e => { if (!P || e.pointerId !== P.id) return; const dx = e.clientX - P.x, dy = e.clientY - P.y; if (!P.mode && Math.abs(dx) + Math.abs(dy) > 10) P.mode = pit && P.y > 150 ? "pit" : dy > Math.abs(dx) ? "down" : "side";
    if (P.mode === "pit") pit.push(e.clientX, e.clientY - ov.getBoundingClientRect().top, e.clientX - P.lx, e.clientY - P.ly); else if (P.mode === "down"){ const k = Math.max(0, dy); ov.style.transform = "translateY(" + k * .6 + "px) scale(" + (1 - Math.min(.12, k / 2600)) + ")"; ov.style.borderRadius = Math.min(38, k / 3) + "px"; } P.lx = e.clientX; P.ly = e.clientY; });
  const up = e => { if (!P || e.pointerId !== P.id) return; const p = P, dx = e.clientX - p.x, dy = e.clientY - p.y, w = ov.clientWidth; P = null; if (p.mode === "down" && dy > 110 && e.type === "pointerup") return close(); ov.style.transform = ""; ov.style.borderRadius = ""; pause(p.was);
    if (e.type !== "pointerup") return; if (p.mode === "side" && Math.abs(dx) > 46){ haptic(); return dx < 0 ? go(at + 1) : go(at - 1); } if (!p.mode && Date.now() - p.t < 320){ if (SL[at].k === "end" && e.clientX > w * .3) return; haptic(); e.clientX < w * .3 ? go(at - 1) : go(at + 1); } };
  ov.addEventListener("pointerup", up); ov.addEventListener("pointercancel", up); ov.addEventListener("contextmenu", e => e.preventDefault());
  story = { D, SL, go, close, pause, at: () => at, ov, pit: () => pit }; sySee(id); go(0); ov.focus({ preventScroll:true });
  if (!still && ov.animate && from){ const r = from.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + 34; try { ov.animate([{ clipPath:"circle(30px at " + x + "px " + y + "px)" }, { clipPath:"circle(150vmax at " + x + "px " + y + "px)" }], { duration:460, easing:"cubic-bezier(.35,.1,.2,1)" }); } catch(_){} }
}
/* ---------- Порівняння двох місяців за категоріями ---------- */
function cmpSheet(a, b){
  const nowM = curMonth(), today = todayStr();
  a = a || (S.repP === "m" || !S.repP ? S.month : nowM); b = b || addMonth(a, -1);
  let same = a === nowM && +today.slice(8, 10) < daysIn(a);
  const opts = sel => { let h = ""; for (let k = 0; k < 24; k++){ const m = addMonth(nowM, -k); h += '<option value="' + m + '"' + (m === sel ? " selected" : "") + '>' + capMonth(m) + (m.slice(0, 4) === nowM.slice(0, 4) ? "" : " " + m.slice(0, 4)) + '</option>'; } return h; };
  openSheet("Порівняння місяців", '<div class="cmp-sel"><select id="cA" aria-label="Місяць">' + opts(a) + '</select><span>проти</span><select id="cB" aria-label="Порівняти з">' + opts(b) + '</select></div>' +
    '<label class="chk" id="cSameF"><input type="checkbox" id="cSame"><span id="cSameL"></span></label><div id="cRes"></div>', el => {
    const paint = () => {
      a = q(el,"#cA").value; b = q(el,"#cB").value;
      const canSame = (a === nowM || b === nowM) && +today.slice(8, 10) < daysIn(nowM), dd = canSame && same ? +today.slice(8, 10) : 0;
      q(el,"#cSameF").hidden = !canSame; q(el,"#cSame").checked = !!dd; q(el,"#cSameL").textContent = L("Однаковий період: 1–") + today.slice(8, 10).replace(/^0/, "") + " " + L("число кожного місяця");
      const A = periodData([a], dd), B = periodData([b], dd);
      const ids = [...new Set(Object.keys(A.byCat).concat(Object.keys(B.byCat)))].filter(id => catById(id) && ((A.byCat[id] || 0) > 0 || (B.byCat[id] || 0) > 0));
      const rows = ids.map(id => ({ c: catById(id), x: A.byCat[id] || 0, y: B.byCat[id] || 0 })).map(r => Object.assign(r, { d: r.x - r.y })).filter(r => Math.abs(r.d) >= 100).sort((p, q2) => Math.abs(q2.d) - Math.abs(p.d));
      const same0 = ids.length - rows.length, mx = Math.max(1, ...rows.map(r => Math.abs(r.d)));
      const tot = (lab, x, y, inv) => { const d = x - y, cls = !d ? "" : (d > 0) !== !!inv ? " neg" : " pos";
        return '<div class="cmp-t"><span>' + lab + '</span><b class="num">' + eur0(x) + '</b><b class="num">' + eur0(y) + '</b><b class="num' + cls + '">' + (d > 0 ? "+" : d < 0 ? "−" : "") + eur0(Math.abs(d)) + '</b></div>'; };
      const row = r => '<div class="cmp-r" data-act="repCat" data-id="' + r.c.id + '"><div class="cmp-n"><span data-noi18n>' + esc(catIcon(r.c) + " " + r.c.name) + '</span><b class="num ' + (r.d > 0 ? "neg" : "pos") + '">' + (r.d > 0 ? "+" : "−") + eur0(Math.abs(r.d)) + (r.y > 0 ? ' <small>' + (r.d > 0 ? "+" : "−") + Math.round(Math.abs(r.d) / r.y * 100) + ' %</small>' : "") + '</b></div>' +
        '<div class="cmp-b"><i class="' + (r.d > 0 ? "neg" : "pos") + '" style="width:' + Math.max(2, Math.round(Math.abs(r.d) / mx * 100)) + '%"></i></div><div class="cmp-v num">' + eur0(r.x) + ' <span>проти</span> ' + eur0(r.y) + '</div></div>';
      const up = rows.filter(r => r.d > 0), dn = rows.filter(r => r.d < 0);
      q(el,"#cRes").innerHTML = a === b ? '<div class="card empty">Виберіть два різні місяці.</div>' :
        '<div class="card cmp-tot"><div class="cmp-t cmp-th"><span></span><b>' + esc(capMonth(a)) + '</b><b>' + esc(capMonth(b)) + '</b><b>Різниця</b></div>' +
        tot(L("Дохід"), A.inc, B.inc, true) + tot(L("Витрати"), A.spend, B.spend) + (A.debt || B.debt ? tot(L("Борги"), A.debt, B.debt, true) : "") + (A.lost || B.lost ? tot(L("Невідомі витрати"), A.lost, B.lost) : "") + tot(L("Залишилось"), A.inc - A.spend - A.debt - A.lost, B.inc - B.spend - B.debt - B.lost, true) + '</div>' +
        (up.length ? '<h3 class="cmp-h">Більше витратили (' + up.length + ')</h3><div class="card">' + up.map(row).join("") + '</div>' : "") +
        (dn.length ? '<h3 class="cmp-h">Менше витратили (' + dn.length + ')</h3><div class="card">' + dn.map(row).join("") + '</div>' : "") +
        (!rows.length ? '<div class="card empty">' + (ids.length ? "За категоріями витрати майже однакові." : "У цих місяцях немає витрат за категоріями.") + '</div>' : same0 ? '<p class="muted" style="font-size:12.5px;margin:10px 4px">Без змін: ' + same0 + ' ' + plural(same0, "категорія", "категорії", "категорій") + '</p>' : "") +
        (dd ? '<p class="muted" style="font-size:12.5px;margin:10px 4px">Порівнюються лише дні 1–' + dd + ' обох місяців, щоб неповний місяць не здавався дешевшим.</p>' : "");
    };
    q(el,"#cA").onchange = () => { if (q(el,"#cB").value === q(el,"#cA").value) q(el,"#cB").value = addMonth(q(el,"#cA").value, -1); paint(); };
    q(el,"#cB").onchange = paint; q(el,"#cSame").onchange = e => { same = e.target.checked; paint(); };
    paint();
  });
}
/* ---------- Звіти: огляд, витрати, борги ----------
   Огляд — скільки прийшло, куди пішло і чому; Витрати — категорії, магазини, темп; Борги — помічник із погашення.
   Кольори за змістом, однакові всюди: зелений — дохід і залишок, синій — обов’язкове, фіолетовий — борги, помаранчевий — життя, сірий — без запису. */
const LT = (s, o) => L(s).replace(/\{(\w+)\}/g, (_, k) => o[k]);
const mLong = m => lc(MONTHS[+m.slice(5, 7) - 1]) + (m.slice(0, 4) === curMonth().slice(0, 4) ? "" : " " + m.slice(0, 4));      // «червень 2027», поточний рік — без року
const FL = [["bill", "Обов’язкове", "var(--v1)"], ["debt", "Борги", "var(--g5)"], ["life", "Життя", "var(--v2)"], ["lost", "Без запису", "var(--v-ctx)"]];
function flowParts(o){                         // o — періодичні суми (R або R.mon[m]); повернення грошей можуть зробити частину від’ємною — тоді її забирає сусідня
  let bill = o.bill || 0, life = o.life || 0; if (bill < 0){ life += bill; bill = 0; } if (life < 0){ bill = Math.max(0, bill + life); life = 0; }
  const debt = Math.max(0, o.debt), lost = Math.max(0, o.lost), loan = Math.max(0, -o.debt);      // loan — взято в борг більше, ніж віддано
  return { loan, inc: o.inc + Math.max(0, -o.lost) + loan, bill, debt, life, lost, out: bill + debt + life + lost, left: o.inc - o.spend - o.debt - o.lost };
}
const flowHas = o => !!(o.inc || o.spend || o.debt || o.lost);
/* Скільки насправді йде на місяць без боргів: усі категорії разом із тим, що пішло без запису (середнє за останні 3 місяці з даними) */
let realC = null;
function realMonth(){
  if (realC) return realC;
  const nowM = curMonth(), k = +todayStr().slice(8, 10) >= 20 ? nowM : addMonth(nowM, -1), ms = [k, addMonth(k, -1), addMonth(k, -2)], R = periodData(ms);
  const use = ms.filter(m => R.mon[m].spend > 0), v = m => Math.max(0, R.mon[m].spend + Math.max(0, R.mon[m].lost)), incs = use.map(m => R.mon[m].inc).filter(x => x > 0).sort((a, b) => a - b);
  return realC = { ms: use, n: use.length, avg: use.length ? Math.round(use.reduce((s, m) => s + v(m), 0) / use.length) : 0, inc: incs.length ? incs[Math.floor((incs.length - 1) / 2)] : 0, by: use.map(m => [m, v(m)]) };
}
function incFor(m){                            // дохід місяця m: записаний і регулярний, що ще прийде
  let s = 0; for (const t of allTx().concat(schedVirtual(planEnd()))) if (t.cat === "rta" && t.amt > 0 && !t.sys && !t.hist && !debtAcc(t.acc) && incomeMonth(t) === m) s += t.amt; return s;
}
function repHead(){
  const T = S.repT || "sum";
  return '<div class="seg rp-tabs" id="rpTabs">' + [["sum", "Огляд"], ["cat", "Витрати"], ["debt", "Борги"]].map(([k, l]) => '<button data-v="' + k + '"' + (T === k ? ' class="on"' : "") + '>' + L(l) + '</button>').join("") + '</div>';
}
function repPer(P){
  const title = P.n === 1 ? capMonth(P.end) + (P.end.slice(0, 4) === curMonth().slice(0, 4) ? "" : " " + P.end.slice(0, 4)) : monShort(P.ms[0]) + " – " + monShort(P.end);
  return '<div class="rp-per"><button class="mini" data-act="rpShift" data-id="-1" aria-label="Попередній період">‹</button><b>' + title + '</b><button class="mini" data-act="rpShift" data-id="1" aria-label="Наступний період">›</button>' +
    '<label class="tf rp-p"><span>' + (P.n === 1 ? "Місяць" : P.n === 3 ? "3 місяці" : "Рік") + '</span>' + CHEV_D + '<select id="rpSel" aria-label="Період">' + [["m", "Місяць"], ["q", "3 місяці"], ["y", "Рік"]].map(([k, l]) => '<option value="' + k + '"' + ((S.repP || "m") === k ? " selected" : "") + '>' + l + '</option>').join("") + '</select></label></div>';
}
function renderRep(){
  topBar("Звіти");
  vzLastW = $("view").clientWidth; for (const k in VZ) delete VZ[k];
  REP.parts = []; REP.payees = []; REP.dn = []; vzHiders = [];
  const names = [], N = s => '<span data-n="' + (names.push(String(s)) - 1) + '"></span>', tab = S.repT || "sum";
  if (tab === "debt"){ $("view").innerHTML = repHead() + '<div id="dt"></div>'; bindRepNav(); return debtTab($("dt")); }
  const P = repPeriod(), R = periodData(P.ms);
  let h = repHead() + (tab === "sum" ? storyRow() : "") + repPer(P);
  if (!flowHas(R) && !R.unc.n){
    $("view").innerHTML = h + '<div class="card empty" style="text-align:center"><b>За цей період записів немає.</b><br>Додайте витрату кнопкою ＋ або завантажте виписку з банку: ⚙ → «Імпорт виписки з банку».</div>'; bindRepNav(); return;
  }
  $("view").innerHTML = h + (tab === "cat" ? repCats(P, R, N) : repSum(P, R, N));
  bindRep($("view"), names); bindRepNav(); if (tab === "cat") bindCats(P); else bindFlow();
}
function bindRepNav(){
  segBind($("rpTabs"), v => { S.repT = v; refresh(); window.scrollTo(0, 0); });
  if ($("rpSel")) $("rpSel").onchange = e => { S.repP = e.target.value; refresh(); };
}
/* ----- Огляд ----- */
const uncRow = R => R.unc.n ? '<div class="rp-unc"><span>⚠ ' + R.unc.n + " " + plural(R.unc.n, "операція", "операції", "операцій") + ' без категорії' + (R.unc.sum ? " на " + eur(R.unc.sum) : "") + ' — ще не враховані</span><button class="chip on" data-act="triage">Розібрати</button></div>' : "";
const creditNote = R => R.credit >= 100 && R.debt > 0 ? '<p class="rp-note">' + LT("Покупки в борг ({x}) вже є у витратах, тому від платежів за боргами ({y}) їх віднято: двічі не рахуємо.", { x: eur(R.credit), y: eur(R.debt + R.credit) }) + '</p>' : "";
function flowCard(P, R, N){
  const F = flowParts(R), nowM = curMonth(), on = P.n === 1 && P.end === nowM && +todayStr().slice(8, 10) < daysIn(nowM), K = catKinds();
  const lo = Math.min(0, F.left), hi = Math.max(F.inc, 1), X = v => (v - lo) / (hi - lo) * 100, pc = v => F.inc > 0 ? Math.round(v / F.inc * 100) + " %" : "";
  const bar = (a, b, col) => '<span class="fl-b"><i style="left:' + X(Math.min(a, b)).toFixed(2) + '%;width:' + Math.max(.8, X(Math.max(a, b)) - X(Math.min(a, b))).toFixed(2) + '%;background:' + col + '"></i></span>';
  const row = (act, id, col, name, sub, p, val, b, cls) => (act ? '<button type="button" class="fl-r' + (cls || "") + '" data-act="' + act + '" data-id="' + id + '">' : '<div class="fl-r' + (cls || "") + '">') + '<span class="fl-h"><i style="background:' + col + '"></i><span class="fl-n">' + name + '</span><small class="num">' + p + '</small><b class="num">' + val + '</b></span>' + (sub ? '<span class="fl-s">' + sub + '</span>' : "") + b + (act ? '</button>' : '</div>');
  const topC = kd => allCats().filter(c => !debtCat(c) && (R.byCat[c.id] || 0) >= 100 && (K[c.id] === "bill") === (kd === "bill")).sort((a, b) => R.byCat[b.id] - R.byCat[a.id]).slice(0, 3).map(c => N(c.name)).join(", ");
  const topD = Object.keys(R.debtBy).filter(k => R.debtBy[k] > 0).sort((a, b) => R.debtBy[b] - R.debtBy[a]).slice(0, 3).map(k => N((accById(k) || {}).name || ((catById(k) || {}).name || "").replace(PAY_RE, ""))).join(", ");
  const sub = { bill: topC("bill"), debt: topD, life: topC("life"), lost: L("різниця між програмою і банком") }, act = { bill: ["repGo", "cat"], debt: ["repGo", "debt"], life: ["repGo", "cat"], lost: ["lost", P.ms.join(",")] };
  let at = F.inc, rows = F.inc > 0 ? row("incs", P.ms.join(","), "var(--g4)", "Прийшло", F.loan ? LT("з них {x} взято в борг", { x: eur0(F.loan) }) : "", "", "+" + eur(F.inc), bar(0, F.inc, "var(--g4)")) : "";
  FL.forEach(([k, n, col]) => { if (F[k] < 1) return; const to = at - F[k]; rows += row(act[k][0], act[k][1], col, L(n), sub[k], pc(F[k]), "−" + eur(F[k]), bar(to, at, col)); at = to; });
  rows += row("", "", F.left < 0 ? "var(--v-bad)" : "var(--g4)", F.left < 0 ? "Не вистачило" : on ? "Лишається" : "Лишилося", "", pc(Math.abs(F.left)), (F.left < 0 ? "−" : "+") + eur(Math.abs(F.left)), bar(0, F.left, F.left < 0 ? "var(--v-bad)" : "var(--g4)"), " fl-t");
  // простими словами: підсумок і що цього разу інакше, ніж зазвичай
  const say = F.left < 0 ? LT("Пішло на {x} більше, ніж прийшло.", { x: eur0(-F.left) }) : F.inc > 0 ? LT(on ? "З кожних 100 € поки що лишається {n} €." : "З кожних 100 € лишилося {n} €.", { n: Math.round(F.left / F.inc * 100) }) : "Доходу за цей період не записано.";
  let why = "";
  if (P.n === 1){
    const prev = [1, 2, 3].map(k => addMonth(P.end, -k)), MD = periodData(prev), use = prev.filter(m => flowHas(MD.mon[m])).map(m => flowParts(MD.mon[m]));
    if (use.length > 1){
      const d = FL.map(([k, n]) => { const av = use.reduce((s, x) => s + x[k], 0) / use.length; return { n, d: F[k] - av, av }; }), big = x => Math.abs(x.d) >= Math.max(3000, x.av * .15);
      const li = (a, t) => a.length ? '<span><b>' + L(t) + '</b> ' + a.map(x => lc(L(x.n)) + ' <span class="num">' + (x.d > 0 ? "+" : "−") + eur0(Math.abs(x.d)) + '</span>').join(", ") + '</span>' : "";
      why = li(d.filter(x => x.d > 0 && big(x)).sort((a, b) => b.d - a.d).slice(0, 2), "Більше, ніж зазвичай:") + (on ? "" : li(d.filter(x => x.d < 0 && big(x)).sort((a, b) => a.d - b.d).slice(0, 2), "Менше, ніж зазвичай:"));
    }
  }
  const act2 = P.ms.filter(m => flowHas(R.mon[m])).length || 1;
  // доказ: залишки рахунків на початку й у кінці місяця (лише коли збігаються з підсумком)
  let cashL = ""; if (P.n === 1 && P.end > budgetStart() && P.end <= nowM){ const a0 = P.end + "-01", b0 = P.end === nowM ? todayStr() : monthEnd(P.end); let c0 = 0, c1 = 0;
    for (const t of allTx()){ if (t.hist || t.date > b0) continue; const v = (debtAcc(t.acc) ? 0 : t.amt) - (t.to && !debtAcc(t.to) ? t.amt : 0); c1 += v; if (t.date < a0) c0 += v; }
    if (Math.abs(c1 - c0 - F.left) < 100) cashL = LT(P.end === nowM ? "На рахунках на початку місяця було {a}, зараз {b}." : "На рахунках на початку місяця було {a}, наприкінці {b}.", { a: '<b class="num">' + eur(c0) + '</b>', b: '<b class="num">' + eur(c1) + '</b>' }); }
  return '<div class="card fl"><div class="rp-big"><small>' + (P.n === 1 ? (on ? LT("{m} ще триває", { m: capMonth(P.end) }) : F.left < 0 ? "Не вистачило" : "Лишилося") : F.left < 0 ? "Не вистачило за період" : "Лишилося за період") + '</small><b class="num' + (F.left < 0 ? " neg" : "") + '">' + (F.left > 0 ? "+" : "") + eur(F.left) + '</b><span>' + say +
      (P.n > 1 ? " " + LT("У середньому {x} на місяць.", { x: (F.left > 0 ? "+" : "") + eur0(F.left / act2) }) : "") + '</span></div>' + (why ? '<div class="fl-w">' + why + '</div>' : "") +
    '<div class="fl-rs" style="--z:' + X(0).toFixed(2) + '%">' + (F.inc > 0 ? '<div class="fl-c">% від доходу</div>' : "") + rows + '</div>' + (cashL ? '<p class="rp-note fl-cash">' + cashL + '</p>' : "") + uncRow(R) + creditNote(R) +
    (R.dup ? '<p class="rp-note">' + LT("{x} під час звірки — це дохід, записаний двічі, а не витрата, тому тут його немає.", { x: eur(R.dup) }) + '</p>' : "") +
    (S.meta.incNext ? '<p class="rp-note">Дохід з ' + S.meta.incNext + '-го числа рахується на наступний місяць.</p>' : "") + '</div>';
}
/* Стовпчики за місяцями: знизу вгору обов’язкове, борги, життя, без запису; зелена риска — дохід. Вище риски — жили в мінус */
function flowChart(ms, PP, W, sel){
  const n = ms.length, sc = niceScale(Math.max(100, ...PP.map(p => Math.max(p.inc, p.out))), 3), H = 200, mg = [leftPad(sc), 4, 12, 26], pw = W - mg[0] - mg[1], ph = H - mg[2] - mg[3], y0 = mg[2] + ph, band = pw / n, bw = Math.max(9, Math.min(30, Math.floor(band * .5)));
  const Y = v => mg[2] + ph - v / sc.top * ph, cx = i => mg[0] + band * i + band / 2, f = v => v.toFixed(1);
  let s = '<rect class="vz-band" x="' + f(mg[0] + band * sel + 2) + '" y="' + (mg[2] - 8) + '" width="' + f(band - 4) + '" height="' + (ph + 33) + '" rx="8"/>' + vzGrid(W, H, mg, sc);
  ms.forEach((m, i) => {
    const x = cx(i) - bw / 2, segs = FL.filter(([k]) => PP[i][k] >= 1); let a = 0;
    segs.forEach(([k, , col], j) => { const yb = Y(a) - (j ? 2 : 0), yt = Y(a + PP[i][k]); a += PP[i][k]; if (yb - yt < .6) return;
      s += j === segs.length - 1 && yb - yt > 4 ? '<path d="' + vzCol(x, yt, bw, yb) + '" style="fill:' + col + '"/>' : '<rect x="' + f(x) + '" y="' + f(yt) + '" width="' + bw + '" height="' + f(yb - yt) + '" style="fill:' + col + '"/>'; });
    if (PP[i].inc > 0){ const y = Math.round(Y(PP[i].inc)), p = ' x1="' + f(x - 5) + '" x2="' + f(x + bw + 5) + '" y1="' + y + '" y2="' + y + '"'; s += '<line' + p + ' class="fl-h1"/><line' + p + ' class="fl-h2"/>'; }
    s += '<text x="' + f(cx(i)) + '" y="' + (H - 8) + '" text-anchor="middle" class="tk' + (i === sel ? " on" : "") + '">' + MSHORT[+m.slice(5, 7) - 1] + '</text>';
  });
  return { svg: vzSvg(W, H, s, "Дохід і витрати за місяцями"), at: px => Math.max(0, Math.min(n - 1, Math.floor((px - mg[0]) / band))) };
}
let FLOW = null;
function flowMonths(P){
  const len = P.n === 12 ? 12 : 6, all = []; for (let k = len - 1; k >= 0; k--) all.push(addMonth(P.end, -k));
  const MD = periodData(all), i0 = all.findIndex(m => flowHas(MD.mon[m])); if (i0 < 0) return "";
  const ms = all.slice(i0); if (ms.length < 2) return "";
  const nowM = curMonth(), PP = ms.map(m => flowParts(MD.mon[m])), full = ms.map((m, i) => [m, PP[i]]).filter(([m, p]) => m < nowM && p.out > 0), av = k => Math.round(full.reduce((s, x) => s + x[1][k], 0) / full.length);
  FLOW = { ms, PP, sel: ms.length - 1, tbl: false };
  return '<div class="card vzc" id="flM"><div class="vz-h"><div><h3>По місяцях</h3><div class="vz-sub">' + (full.length > 1 ? LT("У середньому за місяць прийшло {a}, пішло {b}.", { a: '<b class="num">' + eur0(av("inc")) + '</b>', b: '<b class="num">' + eur0(av("out")) + '</b>' }) : "Торкніться місяця, щоб побачити суми.") + '</div></div><button type="button" class="vz-tg" id="flTg">Таблиця</button></div><div id="flBox"></div><div id="flD"></div></div>';
}
function bindFlow(){
  const box = $("flBox"); if (!box || !FLOW) return; const X = FLOW, det = $("flD");
  const paint = () => {
    if (X.tbl){ box.innerHTML = vzTable(["Місяць", "Прийшло", L("Борги"), "Решта", "Різниця"], X.ms.map((m, i) => { const p = X.PP[i]; return [monShort(m), eur0(p.inc), eur0(p.debt), eur0(p.out - p.debt), (p.left > 0 ? "+" : "") + eur0(p.left)]; }).reverse()); det.innerHTML = ""; }
    else {
      const G = flowChart(X.ms, X.PP, Math.max(240, box.clientWidth), X.sel); box.innerHTML = '<div class="vz" tabindex="0" role="group" aria-label="Графік: стрілки вліво і вправо показують значення">' + G.svg + '</div>'; X.at = G.at;
      const m = X.ms[X.sel], p = X.PP[X.sel], one = (col, t, v, line) => '<div><i class="' + (line ? "line" : "box") + '" style="background:' + col + '"></i><span>' + t + '</span><b class="num">' + eur0(v) + '</b></div>';
      det.innerHTML = '<div class="fl-dh"><b>' + monthLabel(m) + '</b><b class="num ' + (p.left < 0 ? "neg" : "pos") + '">' + (p.left > 0 ? "+" : "") + eur0(p.left) + '</b></div><div class="fl-dg">' + one("var(--g4)", "Прийшло", p.inc, true) + FL.map(([k, t, col]) => one(col, L(t), p[k])).join("") + '</div>' +
        (S.repP && S.repP !== "m" || m !== S.month ? '<button type="button" class="linkbtn" data-act="rpMonth" data-id="' + m + '">' + LT("Відкрити {m}", { m: mLong(m) }) + ' ›</button>' : "");
    }
    $("flTg").textContent = X.tbl ? "Графік" : "Таблиця";
  };
  paint(); $("flTg").onclick = () => { X.tbl = !X.tbl; paint(); };
  box.addEventListener("click", e => { const v = box.querySelector("svg.vz-svg"); if (X.tbl || !v) return; const r = v.getBoundingClientRect(), i = X.at((e.clientX - r.left) * (v.viewBox.baseVal.width / r.width)); if (i !== X.sel){ X.sel = i; haptic(); paint(); } });
  box.addEventListener("keydown", e => { if (X.tbl || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return; e.preventDefault(); X.sel = Math.max(0, Math.min(X.ms.length - 1, X.sel + (e.key === "ArrowLeft" ? -1 : 1))); paint(); const f = box.querySelector(".vz"); if (f) f.focus(); });
}
function changeCard(P, R, N){                  // що змінилося: місяць проти середнього за три попередні
  if (P.n !== 1) return "";
  const PR = [1, 2, 3].map(k => periodData([addMonth(P.end, -k)])).filter(x => x.spend > 0); if (!PR.length) return "";
  const avg = id => Math.max(0, PR.reduce((s, x) => s + (x.byCat[id] || 0), 0) / PR.length);
  const ch = allCats().filter(c => !debtCat(c)).map(c => ({ c, cur: Math.max(0, R.byCat[c.id] || 0), av: avg(c.id) })).map(x => Object.assign(x, { d: x.cur - x.av }))
    .filter(x => Math.abs(x.d) >= 1000 && Math.abs(x.d) >= x.av * .15).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 4);
  return ch.length ? '<div class="card"><div class="vz-h"><div><h3>Що змінилося</h3><div class="vz-sub">Порівняно зі звичним: середнє за ' + PR.length + ' ' + plural(PR.length, "попередній місяць", "попередні місяці", "попередніх місяців") + (P.end === curMonth() ? "; місяць ще триває" : "") + '.</div></div></div>' +
    ch.map(x => '<div class="rp-chg" data-act="repCat" data-id="' + x.c.id + '"><span>' + N(catIcon(x.c) + " " + x.c.name) + '<small>' + (x.av < 100 ? eur0(x.cur) + ", раніше витрат не було" : x.cur < 100 ? "цього місяця нічого, зазвичай " + eur0(x.av) : eur0(x.cur) + " замість звичних " + eur0(x.av)) + '</small></span><b class="num ' + (x.d > 0 ? "bad" : "good") + '">' + (x.d > 0 ? "▲ +" : "▼ −") + eur0(Math.abs(x.d)) + '</b></div>').join("") + '</div>' : "";
}
const goRow = (act, id, ic, t, sub) => '<div class="row-i" data-act="' + act + '" data-id="' + id + '" role="button">' + avatar(ic, "#8b92a1") + '<div class="m"><div class="t">' + t + '</div>' + (sub ? '<div class="st">' + sub + '</div>' : "") + '</div><span class="chev">' + IC.chev + '</span></div>';
function repSum(P, R, N){
  const wh = worthHtml("worth", Math.max(240, vzLastW - 32)), SS = schedStats(), age = P.end === curMonth() ? moneyAge() : null;
  return flowCard(P, R, N) + flowMonths(P) + changeCard(P, R, N) + (wh ? '<div class="card vzc">' + wh + (age != null ? '<p class="rp-note">Вік грошей: ' + age + ' ' + plural(age, "день", "дні", "днів") + '. ' + (age >= 30 ? "Ви вже живете на гроші минулого місяця" : "Стільки вони лежать, перш ніж ви їх витратите; мета — 30") + '</p>' : "") + '</div>' : "") +
    '<h3 class="lh">Інші звіти</h3><div class="list">' + goRow("cmpMonths", P.end, "⇄", "Порівняти два місяці", "де витратили більше, де менше") + goRow("yearSum", P.end.slice(0, 4), "📅", LT("Підсумок {y} року", { y: P.end.slice(0, 4) }), "") +
    (SS.exp.length ? goRow("sched", "", "🔁", "Регулярні витрати", '<span class="num">' + eur(SS.mExp) + '</span> на місяць · <span class="num">' + eur(SS.mExp * 12) + '</span> на рік' + (SS.up.length ? ' · <span class="negl">' + SS.up.length + ' ' + plural(SS.up.length, "подорожчав", "подорожчали", "подорожчали") + '</span>' : "")) : "") +
    goRow("bankNums", P.ms.join(","), "🏦", "Числа для звірки з банком", "кількість і суми за ті самі дати") + '</div>';
}
function incSheet(ms){                         // звідки прийшли гроші
  const L2 = allTx().filter(t => t.cat === "rta" && t.amt > 0 && !t.sys && !debtAcc(t.acc) && ms.includes(incomeMonth(t))).sort((a, b) => a.date < b.date ? 1 : -1), by = {}; let tot = 0;
  L2.forEach(t => { const k = t.payee || "—"; (by[k] = by[k] || { v:0, n:0 }).v += t.amt; by[k].n++; tot += t.amt; });
  const top = Object.keys(by).sort((a, b) => by[b].v - by[a].v);
  openSheet("Звідки прийшли гроші", '<div class="card fr-top"><small>' + (ms.length > 1 ? monShort(ms[0]) + " – " + monShort(ms[ms.length - 1]) : monthLabel(ms[0])) + '</small><b class="num">' + eur(tot) + '</b></div>' +
    (top.length > 1 ? '<div class="card">' + top.slice(0, 8).map(k => '<div class="rp-c" style="cursor:default"><div class="rp-ch"><span data-noi18n>' + esc(k) + '</span><b class="num">' + eur(by[k].v) + ' <small>' + Math.round(by[k].v / tot * 100) + ' %</small></b></div><div class="rp-cb"><i style="width:' + Math.max(2, by[k].v / by[top[0]].v * 100).toFixed(1) + '%;background:var(--g4)"></i></div></div>').join("") + '</div>' : "") +
    (L2.length ? '<div class="list">' + L2.slice(0, 60).map(t => '<div class="row-i" data-act="editTx" data-id="' + t.id + '">' + avatar("💰", "#2fd480") + '<div class="m"><div class="t" data-noi18n>' + esc(t.payee || "—") + '</div><div class="st">' + dayLabel(t.date) + '</div></div><div class="r"><div class="v num pos">+' + eur(t.amt) + '</div></div></div>').join("") + '</div>' : '<div class="empty">За цей період записів немає.</div>'));
}
function bankSheet(ms){                        // числа для звірки з банком: ті самі дати, кількість і суми
  const R = periodData(ms), today = todayStr(), dmy = d => d.slice(8, 10) + "." + d.slice(5, 7) + "." + d.slice(0, 4), pA = ms[0] + "-01", pB0 = monthEnd(ms[ms.length - 1]), pB = pB0 > today ? today : pB0, banks = Object.keys(R.bank).filter(id => accById(id));
  const allOf = id => { const o = { inN:0, inS:0, outN:0, outS:0, a:"", b:"" };
    for (const t of allTx()){ if (t.sys || t.date > today) continue; const v = t.acc === id ? t.amt : t.to === id ? -t.amt : 0; if (!v) continue;
      if (v > 0){ o.inN++; o.inS += v; } else { o.outN++; o.outS -= v; } if (!o.a || t.date < o.a) o.a = t.date; if (!o.b || t.date > o.b) o.b = t.date; }
    return o; };
  const bk = o => '<div class="rp-bkr"><span>Надходження</span><span class="num">' + o.inN + '</span><b class="num">+' + eur(o.inS) + '</b></div><div class="rp-bkr"><span>Списання</span><span class="num">' + o.outN + '</span><b class="num">−' + eur(o.outS) + '</b></div>';
  openSheet("Для звірки з банком", '<p class="muted" style="margin-top:0">Виберіть у банку ті самі дати й порівняйте кількість і суми (у німецьких банках — «Gutschriften» і «Abbuchungen»). Якщо щось не збігається, якоїсь операції бракує або є зайва.</p>' + (banks.length ? banks.map(id => { const W = allOf(id), more = W.a && (W.a < pA || W.b > pB);
    return '<div class="card rp-bank"><b data-noi18n>' + esc(accById(id).name) + '</b><div class="rp-bkd">' + dmy(pA) + ' – ' + dmy(pB) + '</div>' + bk(R.bank[id]) + (more ? '<div class="rp-bkd">Усе в програмі: ' + dmy(W.a) + ' – ' + dmy(W.b) + '</div>' + bk(W) : "") + '</div>'; }).join("") : '<div class="empty">За цей період записів немає.</div>'));
}
/* ----- Витрати ----- */
function repCats(P, R, N){
  const K = catKinds(), F = flowParts(R), act = P.ms.filter(m => flowHas(R.mon[m])).length || 1, nowM = curMonth(), today = todayStr(); let h = "";
  const days = P.ms.reduce((s, m) => s + (m === nowM ? +today.slice(8, 10) : m > nowM ? 0 : flowHas(R.mon[m]) ? daysIn(m) : 0), 0);
  h += tidyCard();
  // 1 Кільце: групи, борги, без запису; під групою — її категорії
  const lost = Math.max(0, R.lost), G = groupParts(R.byCat, R.debt > 0 ? 4 : 5, lost), known = new Set(G.parts.flatMap(p => p.gids || [])); REP.parts = G.parts;
  if (R.debt > 0){ G.parts.push({ name: L("Погашення боргів"), value: R.debt, color: "var(--g5)", debt: true }); G.total += R.debt; G.parts.forEach(p => { p.share = Math.round(p.value / G.total * 100); }); }
  const sub = (name, v, act2, id) => '<div class="rp-c dn-c1"' + (act2 ? ' data-act="' + act2 + '" data-id="' + id + '"' : ' style="cursor:default"') + '><div class="rp-ch"><span>' + name + '</span><b class="num">' + eur(v) + '</b></div></div>';
  const catsOf = p => allCats().filter(c => !debtCat(c) && (R.byCat[c.id] || 0) > 0 && (p.gids ? p.gids.includes(groupOf(c.id)) : !known.has(groupOf(c.id)))).sort((a, b) => R.byCat[b.id] - R.byCat[a.id]);
  const inner = i => { const p = G.parts[i]; if (p.debt) return Object.keys(R.debtBy).filter(k => R.debtBy[k] > 0).sort((a, b) => R.debtBy[b] - R.debtBy[a]).map(k => { const a = accById(k), c = catById(k); return sub(N(a ? a.name : c ? c.name.replace(PAY_RE, "") : "—"), R.debtBy[k], a ? "openDebt" : "repCat", k); }).join("");
    return catsOf(p).map(c => sub(N(catIcon(c) + " " + c.name), R.byCat[c.id], "repCat", c.id)).join("") + (p.lost ? sub("Без запису", p.lost, "lost", P.ms.join(",")) : ""); };
  if (G.total > 0) h += '<div class="card"><div class="vz-h"><div><h3>Куди пішли гроші</h3><div class="vz-sub">' + (days > 0 && F.life > 0 ? LT("На життя йде ≈ {x} на день.", { x: '<b class="num">' + eur0(F.life / days) + '</b>' }) + " " : "") + 'Торкніться частини, щоб побачити, що в ній.</div></div></div>' + donutHtml(G.parts, G.total, "разом", N, inner).replace('class="dn-wrap"', 'class="dn-wrap dn-acc"') + uncRow(R) + creditNote(R) + '</div>';
  // 2 Категорії: смужки зі звичним рівнем або таблиця за місяцями
  h += '<div id="ctC">' + catsCard(P, R, act, K) + '</div>';
  // 3 Темп
  const T = P.n === 1 ? paceData(P.end) : null;
  if (T){ const d = T.now - T.usual; h += '<div class="card vzc"><div class="vz-h"><div><h3>Темп витрат</h3><div class="vz-sub">' + LT(T.on ? "До {d}: {a}, зазвичай {b}" : "За місяць {a}, зазвичай {b}", { d: shortDate(T.m + "-" + pad2(T.till)), a: '<b class="num">' + eur0(T.now) + '</b>', b: '<b class="num">' + eur0(T.usual) + '</b>' }) + ' (<b class="num ' + (d > 0 ? "neg" : "pos") + '">' + (d > 0 ? "+" : "−") + eur0(Math.abs(d)) + '</b>)</div></div><button type="button" class="vz-tg" data-act="pace" data-id="' + T.m + '">Таблиця</button></div>' + paceChart(T, Math.max(240, vzLastW - 32)) + '</div>'; }
  // 4 Де саме: магазини з кількістю візитів і середнім чеком
  const py = Object.values(R.payees).filter(o => o.n && o.life > 0).sort((a, b) => b.life - a.life).slice(0, 6);
  if (py.length){ const mx = py[0].life; REP.payees = py.map(o => Object.keys(o.names).sort((a, b) => o.names[b] - o.names[a])[0]);
    h += '<div class="card"><div class="vz-h"><div><h3>Де саме</h3><div class="vz-sub">Витрати на життя: скільки разів і скільки в середньому за раз.</div></div></div>' + py.map((o, i) => '<div class="rp-c" data-act="repPayee" data-id="' + i + '"><div class="rp-ch"><span>' + N(REP.payees[i]) + '</span><b class="num">' + eur(o.life) + '</b></div><div class="rp-cb"><i style="width:' + Math.max(2, Math.round(o.life / mx * 100)) + '%;background:var(--v2)"></i></div><div class="rp-cs num">' + o.n + " " + plural(o.n, "раз", "рази", "разів") + (o.n > 1 ? ' · ' + LT("≈ {x} за раз", { x: eur0(o.life / o.n) }) : "") + '</div></div>').join("") + '</div>'; }
  // 5 Найбільші покупки
  const big = allTx().filter(t => !t.to && !t.sys && t.amt < 0 && t.cat && t.cat !== "rta" && t.date <= today && P.ms.includes(t.date.slice(0, 7)) && !debtCat(catById(t.cat)) && K[t.cat] !== "bill").sort((a, b) => a.amt - b.amt).slice(0, 5);
  if (big.length > 2) h += '<h3 class="lh">Найбільші покупки</h3><div class="list">' + big.map(t => { const c = catById(t.cat); return '<div class="row-i" data-act="editTx" data-id="' + t.id + '">' + avatar(c ? catIcon(c) : "✂️", c ? hue(c.id) : "#8b92a1") + '<div class="m"><div class="t">' + N(t.payee || t.memo || (c ? c.name : "—")) + '</div><div class="st">' + shortDate(t.date) + (c ? " · " + N(c.name) : "") + '</div></div><div class="r"><div class="v num">' + eur(-t.amt) + '</div></div></div>'; }).join("") + '</div>';
  return h;
}
function catsCard(P, R, act, K){
  const cats = allCats().filter(c => !debtCat(c) && (R.byCat[c.id] || 0) >= 50).sort((a, b) => R.byCat[b.id] - R.byCat[a.id]); if (!cats.length) return "";
  const seg = '<div class="seg ct-s" id="ctS"><button data-v="bar"' + (S.repTbl ? "" : ' class="on"') + '>Смужки</button><button data-v="tbl"' + (S.repTbl ? ' class="on"' : "") + '>По місяцях</button></div>', nm = c => '<span data-noi18n>' + esc(catIcon(c) + " " + c.name) + '</span>';
  if (S.repTbl){
    const ms = [3, 2, 1, 0].map(k => addMonth(P.end, -k)), MD = ms.map(m => periodData([m])), all = allCats().filter(c => !debtCat(c)).map(c => ({ c, v: MD.map(D => D.byCat[c.id] || 0) })).filter(x => x.v.some(y => Math.abs(y) >= 100)).sort((a, b) => b.v.reduce((s, y) => s + y, 0) - a.v.reduce((s, y) => s + y, 0));
    const cell = (v, i) => '<td class="num' + (i === 3 ? " on" : "") + '">' + (Math.abs(v) >= 50 ? (v < 0 ? "−" : "") + k0(Math.abs(v)) : '<span class="z">·</span>') + '</td>', tot = MD.map(D => D.spend);
    return '<div class="card"><div class="vz-h"><div><h3>Категорії</h3><div class="vz-sub">Суми в євро, найбільші зверху.</div></div></div>' + seg + '<div class="ct-w"><table class="ct-t"><thead><tr><th></th>' + ms.map((m, i) => '<th' + (i === 3 ? ' class="on"' : "") + '>' + MSHORT[+m.slice(5, 7) - 1] + '</th>').join("") + '</tr></thead><tbody>' +
      all.map(x => '<tr data-act="repCat" data-id="' + x.c.id + '"><td>' + nm(x.c) + '</td>' + x.v.map(cell).join("") + '</tr>').join("") + '</tbody><tfoot><tr><td>Разом</td>' + tot.map(cell).join("") + '</tr></tfoot></table></div></div>';
  }
  const PR = P.n === 1 ? [1, 2, 3].map(k => periodData([addMonth(P.end, -k)])).filter(x => x.spend > 0) : [], us = c => PR.length ? Math.max(0, PR.reduce((s, x) => s + (x.byCat[c.id] || 0), 0) / PR.length) : 0;
  const show = S.repAll || cats.length <= 9 ? cats : cats.slice(0, 7), mx = Math.max(1, ...cats.map(c => Math.max(R.byCat[c.id], us(c)))), rest = cats.slice(show.length).reduce((s, c) => s + R.byCat[c.id], 0);
  return '<div class="card"><div class="vz-h"><div><h3>Категорії</h3></div></div>' + seg + '<div class="vz-lg"><span><i class="box" style="background:var(--v2)"></i>Життя</span><span><i class="box" style="background:var(--v1)"></i>Обов’язкове</span>' + (PR.length ? '<span><i class="tick"></i>Зазвичай</span>' : "") + '</div>' +
    show.map(c => { const v = R.byCat[c.id], u = us(c), d = v - u, wk = WK.show() && workRateOf(P.ms) ? '<span>⏱ ' + workStr(v, P.ms).replace(/\s*\(.*\)/, "") + '</span>' : "";
      const s = P.n > 1 ? LT("≈ {x} на місяць", { x: eur0(v / act) }) : !PR.length ? "" : u < 100 ? "раніше не було" : Math.abs(d) < Math.max(300, u * .1) ? "як зазвичай" : LT(d > 0 ? "на {x} більше, ніж зазвичай" : "на {x} менше, ніж зазвичай", { x: eur0(Math.abs(d)) });
      return '<div class="rp-c" data-act="repCat" data-id="' + c.id + '"><div class="rp-ch">' + nm(c) + '<b class="num">' + eur(v) + '</b></div><div class="rp-cb ct-b"><i style="width:' + Math.max(1.5, v / mx * 100).toFixed(1) + '%;background:var(' + (K[c.id] === "bill" ? "--v1" : "--v2") + ')"></i>' + (u >= 100 ? '<u style="left:' + Math.min(99.4, u / mx * 100).toFixed(1) + '%"></u>' : "") + '</div><div class="rp-cs num">' + (s ? '<span>' + s + '</span>' : "") + wk + '</div></div>'; }).join("") +
    (show.length < cats.length ? '<button type="button" class="linkbtn ct-m" id="ctM">' + LT("Ще {n} на {x}", { n: (cats.length - show.length) + " " + plural(cats.length - show.length, "категорія", "категорії", "категорій"), x: eur0(rest) }) + '</button>' : "") + '</div>';
}
function bindCats(P){
  const box = $("ctC"); if (!box) return;
  const again = () => { const R = periodData(P.ms); box.innerHTML = catsCard(P, R, P.ms.filter(m => flowHas(R.mon[m])).length || 1, catKinds()); on(); };
  const on = () => { if ($("ctS")) segBind($("ctS"), v => { S.repTbl = v === "tbl"; again(); }); if ($("ctM")) $("ctM").onclick = () => { S.repAll = true; again(); }; };
  on();
}
/* ----- Борги: помічник із погашення -----
   payPlan: щомісяця за всіма боргами йде мінімум, решта суми — на один борг (найменший або найдорожчий); гроші закритого боргу переходять далі.
   S.meta.snow = { on, total, order }: коли план увімкнено, програма щомісяця сама відкладає ці суми (див. mandatoryFor). */
const snowOn = () => !!(S.meta.snow && S.meta.snow.on);
function payPlan(total, order){
  const F = debtForecast(); if (!F) return null;
  const now = curMonth(), per = compute(now).per, ds = F.debts.filter(d => d.owed > 0 && !d.a.needsCheck).map(d => ({ d, a: d.a, left: d.owed, min: d.plan ? d.plan.amt : 0, from: d.plan ? d.plan.from : now, first: d.plan ? d.plan.first : 0, have: Math.max(0, (per[d.a.payCat] || {}).available || 0), end: null, rate: +d.a.rate || 0 }));
  const minSum = ds.reduce((s, x) => s + x.min, 0), budget = Math.max(minSum, total || 0), tiny = x => x.left <= Math.min(100, Math.max(5, Math.round(x.min * .02))), sum = () => ds.reduce((s, x) => s + x.left, 0);
  const rank = order === "rate" ? (a, b) => b.rate - a.rate || a.left - b.left : (a, b) => a.left - b.left, series = [{ m: now, v: sum() }], months = []; let wait = [], k = now;
  const pay = (x, v, row) => { v = Math.min(v, x.left); x.left -= v; if (tiny(x)){ v += x.left; x.left = 0; } if (v) row.set(x, (row.get(x) || 0) + v); if (!x.left){ x.end = k; wait.push(x); } return v; };
  for (let i = 0; i < 360 && ds.some(x => x.left > 0); i++){
    k = addMonth(now, i); const row = new Map();
    if (!i) ds.forEach(x => { const v = Math.max(x.first != null ? x.first : x.min, snowOn() ? x.have : 0); if (x.left > 0 && k >= x.from && v > 0) x.have = Math.max(0, x.have - pay(x, v, row)); });      // цей місяць: що за планом ще не сплачено (план діє — і все, що вже відкладено)
    else {
      if (budget <= 0) break;
      let pool = budget; ds.forEach(x => { if (x.left > 0 && k >= x.from && x.min) pool -= pay(x, x.min, row); });
      while (pool > 0){ const t = ds.filter(x => x.left > 0).sort(rank)[0]; if (!t) break; pool -= pay(t, pool, row); }
      series.push({ m: k, v: sum() });
    }
    const nxt = ds.filter(x => x.left > 0).sort(rank)[0]; if (nxt){ wait.forEach(x => { x.to = nxt; }); wait = []; }
    months.push({ m: k, pays: [...row], left: sum() });
  }
  return { F, ds, series, months, budget, minSum, end: ds.length && ds.every(x => x.end) ? ds.reduce((m, x) => x.end > m ? x.end : m, "") : null, skip: F.debts.filter(d => d.a.needsCheck) };
}
function snowAlloc(m){                         // скільки за планом відкласти на кожен борг у місяці m
  if (!snowOn() || m <= curMonth()) return null; const P = payPlan(S.meta.snow.total, S.meta.snow.order), r = P && P.months.find(x => x.m === m); if (!r) return null;
  const o = {}; r.pays.forEach(([x, v]) => { o[x.a.id] = Math.max(0, v - x.have); }); return o;
}
function snowSync(force){                      // план діє: суми наступного місяця тримаємо свіжими, поки їх не змінили вручну
  const m = maxMonth(), SA = snowAlloc(m); if (!SA) return false;
  const D = ((S.meta.autoDone = S.meta.autoDone || {})[m] = S.meta.autoDone[m] || {}); let ch = false;
  S.meta.accounts.forEach(a => { const id = a.payCat; if (!id || !catById(id)) return; const cur = (S.meta.assigned[m] || {})[id] || 0, want = SA[a.id] || 0;
    if (cur === want ? !(force && want) : !force && (id in D ? D[id] !== cur : cur)) return; if (cur !== want){ setAssigned(m, id, want); ch = true; } D[id] = want; });
  return ch;
}
function debtMoney(min){                       // гроші наступного місяця: дохід, борги за планом, звичні витрати
  const nx = addMonth(curMonth(), 1), RM = realMonth(), i1 = incFor(nx), plan = i1 > 0 && i1 >= RM.inc * .6, inc = plan ? i1 : RM.inc;
  return { nx, inc, plan, usual: RM.avg, n: RM.n, by: RM.by, days: daysIn(nx), free: inc - min - RM.avg };
}
const debtNew = m => allTx().filter(t => debtAcc(t.acc) && t.amt < 0 && !t.hist && t.sys !== "start" && t.date.slice(0, 7) === m && t.date <= todayStr() && !(t.to && debtAcc(t.to)));      // нові покупки в борг і донараховане під час звірки
function debtSteps(F, P0, M, T0){                  // що зробити далі: лише те, що справді треба, найважливіше зверху
  const now = curMonth(), nx = M.nx, C = compute(now), Cn = compute(nx), D = [], T = [], ml = m => lc(MONTHS[+m.slice(5, 7) - 1]), loc = m => MONTHS_LOC[+m.slice(5, 7) - 1], nm = a => '«<span data-noi18n>' + esc(a.name) + '</span>»';
  const step = (ic, t, s, b, act, id) => T.push('<div class="st-r"><span class="st-i">' + ic + '</span><div class="st-m"><b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : "") + '</div>' + (b ? '<button type="button" class="chip" data-act="' + act + '" data-id="' + (id || "") + '">' + b + '</button>' : "") + '</div>');
  let due = 0; const seen = new Set();
  F.debts.forEach(d => { if (d.a.needsCheck) return step("🔎", LT("Звірте суму боргу {n}", { n: nm(d.a) }), L("Без точної суми цей борг не входить у план."), "Звірити", "openAcc", d.a.id);
    if (!(d.owed > 0) || !d.plan || d.plan.from > now || d.plan.auto) return; const v = Math.min(d.owed, d.plan.first != null ? d.plan.first : d.plan.amt); if (v <= 0) return; due++; seen.add(d.a.id);
    const st = debtMonthStatus(d.a, d, C.per); step("💳", LT("Заплатіть {x} за {n}", { x: '<span class="num">' + eur(v) + '</span>', n: nm(d.a) }), st ? st.txt : "", "Записати", "payDebt", d.a.id); });
  const RD = periodData([now]), paid = Object.keys(RD.debtBy).reduce((s, k) => s + (accById(k) ? RD.debtBy[k] + (RD.credBy[k] || 0) : 0), 0); if (!due && paid > 0) D.push(LT("Платежі за {m} зроблено: {x}", { m: ml(now), x: '<b class="num">' + eur(paid) + '</b>' }));
  if (snowOn()) F.debts.forEach(d => { const v = Math.min(d.owed, Math.max(0, (C.per[d.a.payCat] || {}).available || 0)); if (v >= 100 && !seen.has(d.a.id) && !d.a.needsCheck && !(d.plan && d.plan.auto)) step("💳", LT("Заплатіть {x} за {n}", { x: '<span class="num">' + eur(v) + '</span>', n: nm(d.a) }), L("Ці гроші вже відкладено за планом."), "Записати", "payDebt", d.a.id); });
  let under = 0, have = 0; F.debts.forEach(d => { const p = Cn.per[d.a.payCat]; if (!p) return; under += p.under; have += p.assigned; });
  if (under > 0) step("📅", LT("Відкладіть на {m} {x}", { m: ml(nx), x: '<span class="num">' + eur(under) + '</span>' }), L("Це платежі за планом. Краще зробити це одразу, як прийде дохід."), "Відкласти", "dtReserve", nx);
  else if (have > 0) D.push(LT("На {m} уже відкладено {x}", { m: ml(nx), x: '<b class="num">' + eur(have) + '</b>' }));
  const inPlan = snowOn() ? new Set(payPlan(S.meta.snow.total, S.meta.snow.order).ds.filter(x => x.end).map(x => x.a.id)) : new Set();      // план діє — він дійде й до боргів без власного платежу
  F.debts.filter(d => d.owed > 0 && !d.plan && !d.a.needsCheck && !inPlan.has(d.a.id)).forEach(d => step("🧭", LT("{n} без плану: {x}", { n: nm(d.a), x: '<span class="num">' + eur(d.owed) + '</span>' }), L("Поки плану немає, програма не відкладає на нього гроші."), "Скласти план", "dtPlan", d.a.id));
  if (M.inc && M.n){
    const q0 = P0.ds.filter(x => x.d.plan).map(x => ({ a: x.a, rest: x.d.owed, min: x.min })).sort((a, b) => a.rest - b.rest)[0], Pq = q0 && Cn.per[q0.a.payCat];
    if (M.free < -2000) step("⚖️", LT("У {m} за звичних витрат не вистачить {x}", { m: loc(nx), x: '<span class="num">' + eur0(-M.free) + '</span>' }), LT("Прийде {a}, на борги {b}, а зазвичай ви витрачаєте ще {c}.", { a: eur0(M.inc), b: eur0(T0), c: eur0(M.usual) }), "Спланувати", "planNext");
    else if (q0 && q0.rest - q0.min <= M.free && Pq && Pq.assigned < q0.rest - 100) step("🏁", LT("{n} можна закрити вже в {m}", { n: nm(q0.a), m: loc(nx) }), LT("Лишилося {x}. Далі щомісяця звільниться {y}.", { x: eur(q0.rest), y: eur(q0.min) }), "Запланувати", "dtClose", q0.a.id);
  }
  const nd = debtNew(now), ndS = nd.reduce((s, t) => s - t.amt, 0);
  if (ndS >= 1000) step("🛒", LT("У {m} додалося нових боргів: {x}", { m: loc(now), x: '<span class="num">' + eur(ndS) + '</span>' }), paid > 0 ? (paid > ndS ? LT("Погашено {a}, тому борг зменшився лише на {b}.", { a: eur0(paid), b: eur0(paid - ndS) }) : LT("Погашено {a}, тож борг виріс на {b}.", { a: eur0(paid), b: eur0(ndS - paid) })) : L("Поки додаються нові, старі закриваються довше."), "Показати", "dtNew", now);
  // платежі з категорії «Борги»: назва збігається з боргом зі списку — запропонувати зарахувати, решта — борги поза списком
  const off = {}, same = p => F.debts.find(d => normTxt(d.a.name).split(" ").some(w => w.length >= 4 && !/^(кредит|розстрочка|борг|kredit|rate|raten|loan|card|karte)$/.test(w) && !/\d/.test(w) && normTxt(p).split(" ").includes(w)));
  let offS = 0; allTx().forEach(t => { if (t.to || t.sys || t.hist || t.amt >= 0 || !t.cat || t.date.slice(0, 7) !== now || t.date > todayStr()) return; const sd = !t.split && t.cat !== "rta" && debtCat(catById(t.cat)) && !debtAcc(t.acc) ? same(t.payee || "") : null;
    if (sd && sd.owed > 0 && !allTx().some(x => x.acc === sd.a.id && x.sys === "adj" && x.ts > t.ts)) return step("🔗", LT("{x} «{p}» — це платіж за {n}?", { x: '<span class="num">' + eur(-t.amt) + '</span>', p: '<span data-noi18n>' + esc(t.payee) + '</span>', n: nm(sd.a) }), L("Зараз це звичайна витрата, тому борг не зменшився."), "Зарахувати", "dtCredit", t.id + "," + sd.a.id);
    tparts(t).forEach(x => { const c = catById(x.cat); if (c && !c.pay && debtCat(c)){ off[t.payee || "—"] = (off[t.payee || "—"] || 0) - x.amt; offS -= x.amt; } }); });
  if (offS >= 1000) step("📋", LT("Є борги поза списком: у {m} пішло {x}", { m: loc(now), x: '<span class="num">' + eur(offS) + '</span>' }), '<span data-noi18n>' + Object.keys(off).sort((a, b) => off[b] - off[a]).slice(0, 3).map(esc).join(", ") + '</span>. ' + L("Додайте їх, щоб бачити залишок і врахувати в плані."), "Додати борг", "addDebt");
  const lost = periodData([now]).lost; if (lost >= 5000) step("❓", LT("{x} пішло без запису", { x: '<span class="num">' + eur(lost) + '</span>' }), L("Згадайте, на що: можливо, тут є гроші для боргів."), "Розібрати", "lost", now);
  return { D, T };
}
function payChart(P, W){                       // загальний борг: з цим планом і як зараз
  const base = P.F.series.slice(P.F.nowIdx).map(p => ({ m: p.m, v: p.parts.reduce((s, x, j) => s + (P.F.debts[j].a.needsCheck ? 0 : x), 0) })), pl = P.series, n = Math.max(base.length, pl.length), ms = (base.length >= pl.length ? base : pl).map(p => p.m), at = (A, i) => i < A.length ? A[i].v : A[A.length - 1].v;
  const sc = niceScale(Math.max(100, base[0].v, pl[0].v), 3), H = 168, mg = [leftPad(sc), 14, 12, 24], pw = W - mg[0] - mg[1], ph = H - mg[2] - mg[3], y0 = mg[2] + ph, X = i => mg[0] + (n > 1 ? i / (n - 1) : .5) * pw, Y = v => mg[2] + ph - v / sc.top * ph, f = v => v.toFixed(1), line = A => A.map((p, i) => f(X(i)) + "," + f(Y(p.v))).join(" ");
  let s = vzGrid(W, H, mg, sc) + '<polygon points="' + f(X(0)) + "," + y0 + " " + line(pl) + " " + f(X(pl.length - 1)) + "," + y0 + '" style="fill:var(--g5);opacity:.1"/>';
  const placed = [], e1 = pl.length - 1, e2 = base.length - 1; [0, e1, e2].concat([...Array(n).keys()]).forEach(i => { if (i >= 0 && i < n && !placed.some(j => Math.abs(X(i) - X(j)) < 52)) placed.push(i); });
  placed.forEach(i => { s += '<text x="' + f(X(i)) + '" y="' + (H - 6) + '" text-anchor="' + (i === 0 ? "start" : i === n - 1 ? "end" : "middle") + '" class="tk' + (i === e1 ? " on" : "") + '">' + MSHORT[+ms[i].slice(5, 7) - 1] + " " + ms[i].slice(2, 4) + '</text>'; });
  s += '<polyline points="' + line(base) + '" class="ln" style="stroke:var(--v-ctx)"/><polyline points="' + line(pl) + '" class="ln" style="stroke:var(--g5)"/><circle cx="' + f(X(e1)) + '" cy="' + f(Y(pl[e1].v)) + '" r="5" class="dot" style="fill:var(--g5)"/>' +
    '<line class="vz-cross" y1="' + mg[2] + '" y2="' + y0 + '" style="display:none"/><circle class="vz-dot" data-s="1" r="5" style="fill:var(--v-ctx);display:none"/><circle class="vz-dot" data-s="0" r="5" style="fill:var(--g5);display:none"/>';
  VZ.pay = { W, n, x: X, idx: xp => Math.round((xp - mg[0]) / pw * (n - 1)), start: 0, series: [{ y: i => Y(i > e1 ? 0 : pl[i].v) }, { y: i => Y(at(base, i)) }],
    tip: i => ({ title: monthLabel(ms[i]), rows: [{ color: "var(--g5)", value: eur(i > e1 ? 0 : pl[i].v), name: L("з цим планом") }, { color: "var(--v-ctx)", value: eur(at(base, i)), name: L("як зараз") }] }) };
  return vzSvg(W, H, s, "Загальний борг: з цим планом і як зараз");
}
function debtTab(box){
  const F = debtForecast(), open = F ? F.debts.filter(d => d.owed > 0 || d.a.needsCheck) : [];
  if (!open.length){ box.innerHTML = '<div class="card empty" style="text-align:center"><b>' + (S.meta.accounts.some(a => a.payCat) ? "Боргів немає 🎉" : "Боргів ще не додано") + '</b><br>' + "Кредит, розстрочка чи Klarna: додайте борг, і програма порахує, коли він закриється." + '<br><button type="button" class="btn sec" data-act="addDebt" style="margin-top:12px">Додати борг</button></div>'; return; }
  const sv = S.meta.snow || {}; let order = sv.order || "small";
  const P0 = payPlan(0, order), minSum = P0.minSum, T0 = sv.on ? Math.max(minSum, sv.total) : minSum, M = debtMoney(T0), hasRate = P0.ds.some(x => x.rate > 0), top = Math.max(Math.ceil((M.inc || 0) / 500) * 500, minSum + 20000), clampT = t => Math.max(minSum, Math.min(top, t));
  let base = clampT(sv.on ? sv.total : minSum + (sv.extra || 0)); const cuts = new Set(), ends = F.debts.filter(d => d.end && d.owed > 0).map(d => d.end), endNow = ends.length ? ends.reduce((m, x) => x > m ? x : m) : null, noPlan = P0.ds.filter(x => !x.d.plan);
  // звідки взяти: найбільші витрати «на життя», у середньому за останні місяці
  const K = catKinds(), RM = realMonth(), RR = periodData(RM.ms), av = c => (RR.byCat[c.id] || 0) / Math.max(1, RM.n), flex = allCats().filter(c => !debtCat(c) && K[c.id] === "life" && av(c) >= 1500).sort((a, b) => av(b) - av(a)).slice(0, 5).map(c => ({ c, av: av(c), cut: Math.max(500, Math.round(av(c) * .25 / 500) * 500) }));
  const total = () => clampT(base + flex.filter(x => cuts.has(x.c.id)).reduce((s, x) => s + x.cut, 0));
  const since = budgetStartDate() || todayStr(), nd = allTx().filter(t => !t.hist && t.date <= todayStr()), paidAll = nd.reduce((s, t) => s - (t.to && debtAcc(t.to) !== debtAcc(t.acc) ? (debtAcc(t.to) ? t.amt : -t.amt) : 0), 0), newAll = nd.reduce((s, t) => s - (debtAcc(t.acc) && !t.to && !(t.sys === "start") ? t.amt : 0), 0);
  const gain0 = endNow && P0.end ? monthDiff(P0.end, endNow) : 0, ST = debtSteps(F, P0, M, T0), mf = m => m ? MONTHS_LOC[+m.slice(5, 7) - 1] + " " + m.slice(0, 4) : "";
  box.innerHTML = '<div class="card dt-h"><div class="rp-big"><small>Лишилося віддати</small><b class="num">' + eur(F.total) + '</b><span>' + (snowOn() ? LT("За вашим планом останній борг закриється в {m}.", { m: mf(payPlan(sv.total, order).end) }) : endNow ? LT("Якщо платити як зараз, останній борг закриється в {m}.", { m: mf(endNow) }) + (noPlan.length ? " " + L("Без плану:") + ' <span data-noi18n>' + noPlan.map(x => esc(x.a.name)).join(", ") + '</span>.' : "") + (gain0 > 0 ? ' <strong>' + LT("Можна на {n} раніше за ті самі гроші — див. «Мій план».", { n: gain0 + " " + plural(gain0, "місяць", "місяці", "місяців") }) + '</strong>' : "") : "Складіть план — і тут буде дата, коли боргів не стане.") + '</span></div>' +
      (paidAll > 0 ? '<div class="dt-l">' + LT("Що змінилося з {d}", { d: dayLabel(since).split(",")[0] }) + '</div><div class="stats dt-s"><div><small>Сплачено</small><b class="num">−' + eur0(paidAll) + '</b></div><div><small>Нові борги</small><b class="num">+' + eur0(Math.max(0, newAll)) + '</b></div><div><small>Разом</small><b class="num ' + (paidAll >= newAll ? "pos" : "neg") + '">' + (paidAll >= newAll ? "−" : "+") + eur0(Math.abs(paidAll - newAll)) + '</b></div></div>' : "") + '</div>' +
    arenaCard() +
    (ST.T.length || ST.D.length ? '<h3 class="lh">Що зробити далі</h3><div class="card st-c">' + ST.D.map(x => '<div class="st-ok"><i>✓</i><span>' + x + '</span></div>').join("") + ST.T.slice(0, 5).join("") + '</div>' : "") +
    '<h3 class="lh">Мій план</h3><div class="card sl"><div class="sl-2"><div><small><i style="background:var(--g5)"></i>На борги щомісяця</small><b class="num" id="slD"></b></div><div><small><i style="background:var(--v2)"></i>Лишиться на все інше</small><b class="num" id="slL"></b><span id="slDay"></span></div></div>' +
      '<div class="sl-w"><input type="range" id="slR" min="0" max="' + top + '" step="500" aria-label="Скільки на борги щомісяця">' + (M.inc && M.usual && M.inc - M.usual > 0 && M.usual > 0 ? '<i class="sl-u" style="left:calc(14px + (100% - 28px) * ' + (Math.max(0, M.inc - M.usual) / top).toFixed(4) + ')"></i>' : "") + '</div>' +
      '<div class="sl-lab"><span>' + LT("мінімум {x}", { x: '<b class="num">' + eur0(minSum) + '</b>' }) + '</span>' + (M.inc && M.usual && M.inc > M.usual ? '<span>▲ ' + L("далі — менше, ніж зазвичай") + '</span>' : "") + '</div>' +
      '<div class="sl-r"><small>Без боргів</small><b id="slE"></b><span id="slG"></span></div><p class="sl-t" id="slT"></p>' +
      '<div class="vz-lg"><span><i class="line" style="background:var(--g5)"></i>З цим планом</span><span><i class="line" style="background:var(--v-ctx)"></i>Як зараз</span></div><div id="slC"></div>' +
      '<button type="button" class="btn wide" id="slGo"></button><p class="rp-note" id="slN" style="text-align:center"></p></div>' +
    (flex.length ? '<h3 class="lh">Де взяти більше на борги</h3><div class="card"><p class="muted dt-p">Найбільші витрати на життя, у середньому за місяць. Торкніться суми, щоб перекинути чверть на борги й одразу побачити дату.</p>' + flex.map(x => '<div class="fx-r"><span class="n" data-noi18n>' + esc(catIcon(x.c) + " " + x.c.name) + '</span><small class="num">≈ ' + eur0(x.av) + '</small><button type="button" class="chip" data-cut="' + x.c.id + '" aria-pressed="false">−' + eur0(x.cut) + '</button></div>').join("") + '<p class="dt-p" id="cutT"></p></div>' : "") +
    '<h3 class="lh">Коли закриється кожен борг</h3><div class="card">' + (P0.ds.length > 1 ? '<div class="dt-ol">Зайві гроші йдуть спершу на борг, який</div><div class="seg" id="dtO"><button data-v="small"' + (order === "small" ? ' class="on"' : "") + '>найменший</button><button data-v="rate"' + (order === "rate" ? ' class="on"' : "") + '>найдорожчий</button></div><p class="muted dt-p" id="dtOt"></p>' : "") + '<div id="dtG"></div>' + '<details class="dt-g"><summary>Графік за місяцями</summary><div id="dtM"></div></details>' + (P0.skip.length ? '<p class="rp-note">' + L("Не враховано, бо суму ще не звірено:") + ' <span data-noi18n>' + P0.skip.map(d => esc(d.a.name)).join(", ") + '</span></p>' : "") + '</div>' +
    factsHtml();
  miniBoss(box); const R$ = id => box.querySelector("#" + id), rng = R$("slR");
  const paint = () => {
    const T = total(), P = payPlan(T, order), life = Math.max(0, M.inc - T), gain = endNow && P.end ? monthDiff(P.end, endNow) : 0, same = T === minSum, on = snowOn(), cur = on && T === clampT(sv.total) && order === (sv.order || "small");
    rng.value = T; rng.style.setProperty("--r", (T / top).toFixed(4)); rng.setAttribute("aria-valuetext", eur0(T));
    R$("slD").textContent = eur0(T); R$("slL").textContent = M.inc ? eur0(life) : "—"; R$("slDay").textContent = M.inc ? LT("≈ {x} на день", { x: eur0(life / M.days) }) : "";
    R$("slE").textContent = P.end ? MONTHS[+P.end.slice(5, 7) - 1] + " " + P.end.slice(0, 4) : "—";
    R$("slG").textContent = !P.end ? L("Додайте щомісячну суму, щоб побачити дату.") : gain > 0 ? LT(same ? "на {n} раніше, хоча платите стільки ж: гроші закритих боргів ідуть на наступні" : "на {n} раніше, ніж якщо платити як зараз", { n: gain + " " + plural(gain, "місяць", "місяці", "місяців") }) : "";
    const gap = M.usual - life; R$("slT").innerHTML = !M.inc || !M.usual ? "" : gap > 1000 ? LT("Щоб це вийшло, у {m} треба витратити на {x} менше, ніж зазвичай ({u}).", { m: MONTHS_LOC[+M.nx.slice(5, 7) - 1], x: '<b class="num neg">' + eur0(gap) + '</b>', u: eur0(M.usual) }) : LT("Звичних витрат ({u}) це не зачіпає.", { u: eur0(M.usual) }) + (gap < -1000 ? " " + LT("Ще лишається {x}.", { x: '<b class="num pos">' + eur0(-gap) + '</b>' }) : "");
    const cb = R$("slC"); cb.innerHTML = P.series.length > 1 ? vzBox("pay", payChart(P, Math.max(230, Math.floor(cb.clientWidth)))) : ""; vzBind(cb);
    const go = R$("slGo"); go.textContent = cur ? "✓ План діє" : on ? LT("Змінити план: {x} на місяць", { x: eur0(T) }) : LT("Увімкнути план: {x} на місяць", { x: eur0(T) }); go.disabled = cur || !P.end;
    R$("slN").innerHTML = cur ? '<button type="button" class="linkbtn" id="slOff">Вимкнути план</button>' : L("Програма щомісяця сама відкладатиме цю суму, а гроші закритого боргу — на наступний."); if ($("slOff")) $("slOff").onclick = () => { S.meta.snow = Object.assign({}, S.meta.snow, { on: false }); markDirty("meta"); S.meta.accounts.forEach(a => { if (a.payCat) replanCat(a.payCat); }); note("Вимкнено план погашення"); refresh(); toast("План вимкнено"); };
    box.querySelectorAll("[data-cut]").forEach(b => { const o = cuts.has(b.dataset.cut); b.classList.toggle("on", o); b.setAttribute("aria-pressed", o); });
    if (R$("cutT")){ const cs = flex.filter(x => cuts.has(x.c.id)).reduce((s, x) => s + x.cut, 0), Pb = cs ? payPlan(clampT(base), order) : null, g2 = Pb && Pb.end && P.end ? monthDiff(P.end, Pb.end) : 0; R$("cutT").innerHTML = cs ? LT(g2 > 0 ? "Разом +{x} на місяць — без боргів ще на {n} раніше." : "Разом +{x} на місяць: дата та сама, але останній платіж менший.", { x: '<b class="num">' + eur0(cs) + '</b>', n: g2 + " " + plural(g2, "місяць", "місяці", "місяців") }) : ""; }
    if (R$("dtOt")) R$("dtOt").innerHTML = order === "rate" ? (hasRate ? L("Так менше переплачуєте відсотків.") : L("Щоб порівняти, впишіть відсотки з договорів.")) + ' <button type="button" class="linkbtn" id="dtR">' + L("Відсотки за боргами") + '</button>' : L("Перші борги закриються найшвидше: результат видно одразу.");
    if ($("dtR")) $("dtR").onclick = rateSheet;
    // смужки: до якого місяця тягнеться кожен борг
    const now = curMonth(), last = P.ds.reduce((m, x) => [x.end, x.d.end].filter(Boolean).reduce((a, b) => b > a ? b : a, m), now), Nn = Math.max(1, monthDiff(now, last)), X = m => Math.max(2.5, monthDiff(now, m) / Nn * 100), mid = addMonth(now, Math.round(Nn / 2)), lab = m => MSHORT[+m.slice(5, 7) - 1] + " " + m.slice(2, 4);
    R$("dtG").innerHTML = '<div class="gt-x"><span>' + lab(now) + '</span>' + (Nn > 3 ? '<span>' + lab(mid) + '</span>' : "") + '<span>' + lab(last) + '</span></div>' + P.ds.slice().sort((a, b) => (a.end || "9999").localeCompare(b.end || "9999") || a.d.owed - b.d.owed).map((x, i) => { const was = x.d.end;
      return '<div class="gt-r" data-act="openDebt" data-id="' + x.a.id + '" role="button"><div class="gt-h"><span data-noi18n>' + (i + 1) + ". " + esc(x.a.name) + '</span><b>' + (x.end ? lab(x.end) : "—") + '</b></div><div class="gt-b">' + (was && x.end && was > x.end ? '<i class="was" style="width:' + X(was).toFixed(1) + '%"></i>' : "") + (x.end ? '<i style="width:' + X(x.end).toFixed(1) + '%"></i>' : "") + '</div><div class="rp-cs"><span class="num">' + eur(x.d.owed) + '</span>' + (x.min ? '<span>' + LT("по {x} на місяць", { x: eur(x.min) }) + '</span>' : '<span>' + L("без плану") + '</span>') + (x.rate ? '<span class="num">' + String(x.rate).replace(".", DEC()) + ' %</span>' : "") + (was && x.end && was > x.end ? '<span>' + LT("зараз: {m}", { m: lab(was) }) + '</span>' : "") + '</div>' +
        (x.to && x.min ? '<div class="gt-to">↳ ' + LT("далі ці гроші йдуть на {n}", { n: '<span data-noi18n>«' + esc(x.to.a.name) + '»</span>' }) + '</div>' : "") + '</div>'; }).join("");
    R$("dtM").innerHTML = P.months.filter(x => x.pays.length).slice(0, 24).map(x => '<div class="gm"><div class="gm-h"><b>' + monthLabel(x.m) + '</b><b class="num">' + eur(x.pays.reduce((s, y) => s + y[1], 0)) + '</b></div>' + x.pays.slice().sort((a, b) => b[1] - a[1]).map(([y, v]) => '<div class="gm-r"><span data-noi18n>' + esc(y.a.name) + '</span>' + (y.end === x.m ? '<small>🏁 ' + L("закрито") + '</small>' : "") + '<span class="num">' + eur(v) + '</span></div>').join("") + '</div>').join("");
  };
  rng.addEventListener("input", () => { cuts.clear(); base = clampT(+rng.value || 0); if (base - minSum < 500) base = minSum; paint(); });
  rng.addEventListener("change", () => haptic());
  box.querySelectorAll("[data-cut]").forEach(b => b.onclick = () => { const i = b.dataset.cut; cuts.has(i) ? cuts.delete(i) : cuts.add(i); haptic(); paint(); });
  if (R$("dtO")) segBind(R$("dtO"), v => { order = v; paint(); });
  R$("slGo").onclick = () => snowApply(total(), order);
  paint();
}
function snowApply(T, order){                  // план діє: наступний місяць розкладаємо одразу, далі це робить автоплан
  const nx = maxMonth(), P = payPlan(T, order); if (!P || !P.end) return;
  S.meta.snow = { on: true, total: T, order }; markDirty("meta"); snowSync(true);
  const SA = snowAlloc(nx) || {}, sum = Object.values(SA).reduce((s, v) => s + v, 0);
  note("План погашення: " + eur(T) + "/міс, без боргів — " + monShort(P.end)); haptic(); refresh();
  const C2 = compute(nx), ml = lc(MONTHS[+nx.slice(5, 7) - 1]); toast(C2.rta < 0 ? LT("План діє. На {m} розподілено на {x} більше, ніж прийде: зменште інші категорії.", { m: ml, x: eur0(-C2.rta) }) : LT("План діє. На {m} уже відкладено {x}.", { m: ml, x: eur(sum) }));
}
function planQuick(id){                        // борг без плану: за скільки платежів закрити
  const a = accById(id), c = a && catById(a.payCat); if (!c) return; const owed = Math.max(0, -accBalance(id)), nx = addMonth(curMonth(), 1), lab = m => lc(MONTHS[+m.slice(5, 7) - 1]) + (m.slice(0, 4) === nx.slice(0, 4) ? "" : " " + m.slice(0, 4));
  const O = [1, 2, 3, 6, 12].map(n => ({ n, amt: Math.ceil(owed / n) })).filter(o => o.n === 1 || o.amt >= 1000);
  openSheet(LT("План для «{n}»", { n: a.name }), '<p class="muted" style="margin-top:0">' + LT("Лишилося {x}. Виберіть, за скільки платежів закрити борг: програма щомісяця відкладатиме гроші сама.", { x: eur(owed) }) + '</p><div class="list">' +
    O.map((o, i) => '<div class="row-i" data-o="' + i + '" role="button"><div class="m"><div class="t">' + (o.n === 1 ? LT("Одним платежем, {m}", { m: lab(nx) }) : LT("{n} по {x}", { n: o.n + " " + plural(o.n, "платіж", "платежі", "платежів"), x: eur(o.amt) })) + '</div><div class="st">' + (o.n === 1 ? L("і цей борг закрито") : LT("останній — {m}", { m: lab(addMonth(nx, o.n - 1)) })) + '</div></div><div class="r"><div class="v num">' + eur(o.amt) + '</div></div></div>').join("") + '</div><button type="button" class="btn sec wide" id="pqO" style="margin-top:12px">Інша сума</button>', el => {
    el.querySelectorAll("[data-o]").forEach(b => b.onclick = () => { const o = O[+b.dataset.o]; c.target = { type:"monthly", amt:o.amt, from:nx }; replanCat(c.id); markDirty("meta"); note("План погашення «" + a.name + "»: " + eur(o.amt) + "/міс"); haptic(); closeSheet(); refresh(); if (snowOn()) snowApply(S.meta.snow.total, S.meta.snow.order); else toast(LT("План є: з {m} по {x} на місяць", { m: MONTHS_GEN[+nx.slice(5, 7) - 1], x: eur(o.amt) })); });
    q(el, "#pqO").onclick = () => debtSheet(id);
  });
}
function rateSheet(){                          // відсоткові ставки: щоб спершу закривати найдорожчий борг
  const L2 = S.meta.accounts.filter(a => !a.closed && a.payCat && catById(a.payCat));
  openSheet("Відсотки за боргами", '<p class="muted" style="margin-top:0">Річна ставка є в договорі: «effektiver Jahreszins». Розстрочка без відсотків — 0.</p>' + L2.map(a => '<div class="f"><label for="rt' + a.id + '" data-noi18n>' + esc(a.name) + ' · ' + eur(Math.max(0, -accBalance(a.id))) + '</label><input type="text" inputmode="decimal" id="rt' + a.id + '" data-rt="' + a.id + '" value="' + (a.rate ? String(a.rate).replace(".", DEC()) : "") + '" placeholder="0 %"></div>').join("") + '<button type="button" class="btn wide" id="rtOk">Зберегти</button>', el => {
    q(el, "#rtOk").onclick = () => { let bad = false; const V = [...el.querySelectorAll("[data-rt]")].map(i => { const s = i.value.replace("%", "").trim().replace(",", "."), v = s ? parseFloat(s) : 0; if (isNaN(v) || v < 0 || v > 100) bad = true; return [i.dataset.rt, v]; }); if (bad) return toast("Перевірте відсотки: число від 0 до 100");
      V.forEach(([id, v]) => { const a = accById(id); if (v > 0) a.rate = Math.round(v * 100) / 100; else delete a.rate; }); if (V.some(x => x[1] > 0)) S.meta.snow = Object.assign({}, S.meta.snow, { order: "rate" }); markDirty("meta"); note("Відсотки за боргами"); closeSheet(); refresh(); toast("Збережено"); };
  });
}
function newDebtSheet(m){                      // що додало боргів цього місяця
  const L2 = debtNew(m).sort((a, b) => a.amt - b.amt), by = {}; L2.forEach(t => { by[t.acc] = (by[t.acc] || 0) - t.amt; });
  openSheet(LT("Нові борги в {m}", { m: MONTHS_LOC[+m.slice(5, 7) - 1] }), '<div class="card">' + Object.keys(by).sort((a, b) => by[b] - by[a]).map(k => '<div class="kv"><span data-noi18n>' + esc((accById(k) || {}).name || "") + '</span><b class="num">+' + eur(by[k]) + '</b></div>').join("") + '</div><div class="list">' +
    L2.slice(0, 60).map(t => { const c = catById(t.cat); return '<div class="row-i" data-act="editTx" data-id="' + t.id + '">' + avatar(c ? catIcon(c) : "🧾", c ? hue(c.id) : "#8b92a1") + '<div class="m"><div class="t">' + (t.sys ? "Додалося під час звірки" : '<span data-noi18n>' + esc(t.payee || (c ? c.name : "—")) + '</span>') + '</div><div class="st">' + shortDate(t.date) + (c ? ' · <span data-noi18n>' + esc(c.name) + '</span>' : "") + '</div></div><div class="r"><div class="v num">' + eur(-t.amt) + '</div></div></div>'; }).join("") + '</div><p class="muted" style="font-size:12.5px;margin:12px 4px 0">Покупки з рахунку боргу (наприклад, Klarna) збільшують борг, навіть якщо гроші на них уже відкладено в категорії.</p>');
}
const factsHtml = () => '<details class="card dt-f"><summary>Корисно знати (Німеччина)</summary><ul>' +
  '<li>Споживчий кредит можна достроково погасити повністю або частково будь-коли (§ 500 BGB). Банк може попросити компенсацію: не більше 1 % достроково сплаченої суми, а якщо до кінця лишилося до року — не більше 0,5 % (§ 502 BGB).</li>' +
  '<li>Перед достроковим платежем запитайте точну суму закриття («Ablösesumme») і попросіть підтвердження, що борг закрито.</li>' +
  '<li>Прострочений платіж у розстрочці коштує додаткових зборів. Відкладайте ці гроші одразу, як прийде зарплата.</li>' +
  '<li>Якщо платежі вже не тягнете, не чекайте: безкоштовно допомагає Schuldnerberatung вашого міста. У Мюнхені — 089 233-24353.</li></ul>' +
  '<p class="rp-note">Розрахунок не враховує майбутніх відсотків і зборів. Це підказка, а не фінансова консультація.</p></details>';
const groupOf = catId => { const g = S.meta.groups.find(x => x.cats.some(c => c.id === catId)); return g ? g.id : null; };

/* Eine Kategorie im Detail: 6 Monate, Durchschnitt, wo genau ausgegeben wurde */
function catTrendSheet(catId){
  const c = catById(catId); if (!c) return;
  const m = S.month, D = repData(m), p = compute(m).per[catId], nowM = curMonth(), ms = D.months;
  const val = k => Math.max(0, (D.byCat[k] || {})[catId] || 0), vals = ms.map(val);
  const live = ms.filter(k => (!D.first || k >= D.first) && k <= nowM), avg = live.length ? Math.round(live.reduce((s, k) => s + val(k), 0) / live.length) : 0;
  const py = {};
  for (const t of allTx()){ if (t.to || t.sys || !hasCat(t, catId) || t.date.slice(0, 7) !== m) continue; const v = catAmt(t, catId); if (v >= 0) continue; const k = t.payee || "Без назви"; (py[k] = py[k] || { sum:0, n:0 }).sum -= v; py[k].n++; }
  const top = Object.keys(py).map(k => [k, py[k]]).sort((a, b) => b[1].sum - a[1].sum).slice(0, 5);
  let tbl = false;
  openSheet(catIcon(c) + " " + c.name, `
    <div class="stats"><div><small>${capMonth(m)}</small>${eur(vals[vals.length - 1])}</div><div><small>У середньому</small>${eur(avg)}</div><div><small>Доступно</small><span${p.available < 0 ? ' style="color:var(--v-bad)"' : ""}>${eur(p.available)}</span></div></div>
    <div class="card vzc"><div class="vz-h"><div><h3>Витрати за 6 місяців</h3></div><button class="vz-tg" id="ctTg">Таблиця</button></div>
    <div class="vz-lg" id="ctLg"><span><i class="box" style="background:var(--v1)"></i>${capMonth(m)}</span><span><i class="box" style="background:var(--v-ctx)"></i>Інші місяці</span>${avg > 0 ? '<span><i class="dash" style="border-color:var(--muted)"></i>У середньому ' + eur(avg) + '</span>' : ""}</div>
    <div id="ctBox"></div></div>
    ${top.length ? '<div class="card vzc"><h3>Де саме у ' + MONTHS_LOC[+m.slice(5, 7) - 1] + '</h3><div id="ctPay"></div></div>' : ""}
    <div class="row"><button class="btn sec" id="ctTx">☰ Транзакції</button><button class="btn sec" id="ctBud">Бюджет категорії</button></div>`, el => {
    const box = q(el, "#ctBox");
    const draw = () => {
      if (tbl) box.innerHTML = vzTable(["Місяць", "Витрати"], ms.map((k, i) => [monthLabel(k), eur(vals[i])]));
      else { box.innerHTML = vzBox("cat", catChart(ms, vals, avg, Math.max(220, Math.floor(box.clientWidth)))); vzBind(box); }
      q(el, "#ctTg").textContent = tbl ? "Графік" : "Таблиця"; q(el, "#ctLg").hidden = tbl;
    };
    draw(); q(el, "#ctTg").onclick = () => { tbl = !tbl; draw(); };
    if (top.length){
      const host = q(el, "#ctPay"), mx = top[0][1].sum;
      top.forEach(([k, o]) => {                // Namen per textContent
        const r = document.createElement("div"); r.className = "rk"; r.style.cursor = "default";
        r.innerHTML = '<div class="rk-h"><span class="rk-n"></span><span class="rk-v"><span class="num">' + eur(o.sum) + '</span><span class="rk-s">' + o.n + " " + plural(o.n, "платіж", "платежі", "платежів") + '</span></span></div><div class="rk-b"><i style="width:' + Math.max(1.5, o.sum / mx * 100).toFixed(1) + '%"></i></div>';
        r.querySelector(".rk-n").textContent = k; host.appendChild(r);
      });
    }
    q(el, "#ctTx").onclick = () => { closeSheet(); txClear(); S.catFilter = catId; S.tab = "tx"; refresh(); window.scrollTo(0, 0); };
    q(el, "#ctBud").onclick = () => catSheet(catId);
  });
}

/* ---------- Geld zwischen beliebigen Kategorien verschieben ---------- */
function moveAnySheet(preset){
  const C = compute(S.month);
  const opts = sel => S.meta.groups.map(g => { const cs = g.cats.filter(c => !c.hidden); return cs.length ? '<optgroup label="' + esc(g.name) + '">' + cs.map(c => '<option value="' + c.id + '"' + (c.id === sel ? " selected" : "") + '>' + catIcon(c) + ' ' + esc(c.name) + ' · ' + eur(C.per[c.id].available) + '</option>').join("") + '</optgroup>' : ""; }).join("");
  const over = allCats().find(c => !c.hidden && C.per[c.id].available < 0);
  const toRta = !!(preset && preset.toRta), rich = allCats().filter(c => !c.hidden && C.per[c.id].available > 0).sort((a, b) => C.per[b.id].available - C.per[a.id].available)[0];
  const amt0 = toRta ? amtStr(preset.amt) : over ? amtStr(-C.per[over.id].available) : "";
  const from0 = toRta ? (rich ? rich.id : "") : over && C.rta <= 0 && rich ? rich.id : "";
  openSheet("Перемістити гроші", `
    <div class="f"><input class="amtin num" id="mAmt" type="text" inputmode="decimal" placeholder="0,00 €" value="${amt0}"></div>
    <div class="f"><label>Звідки</label><select id="mFrom"><option value="rta">💰 Готово до розподілу · ${eur(C.rta)}</option>${opts(from0)}</select></div>
    <div class="f"><label>Куди</label><select id="mTo"><option value="rta">💰 Готово до розподілу</option>${opts(!toRta && over ? over.id : "")}</select></div>
    <button class="btn wide" id="mGo">Перемістити</button>`, el => {
    q(el,"#mGo").onclick = () => {
      const a = parseAmt(q(el,"#mAmt").value), from = q(el,"#mFrom").value, to = q(el,"#mTo").value;
      if (!a || isNaN(a) || a <= 0) return toast("Введіть суму");
      if (from === to) return toast("Виберіть різні категорії");
      if (from !== "rta"){ const have = Math.max(0, C.per[from].available); if (a > have){ q(el,"#mAmt").value = have ? amtStr(have) : ""; return toast(have ? "Там лише " + eur(have) : "У цій категорії немає вільних грошей"); } }
      const get = id => (S.meta.assigned[S.month] || {})[id] || 0, nm = id => id === "rta" ? "Готово до розподілу" : (catById(id) || {}).name || "";
      if (from !== "rta") setAssigned(S.month, from, get(from) - a);
      if (to !== "rta") setAssigned(S.month, to, get(to) + a);
      note("Переміщено " + eur(a) + ": " + nm(from) + " → " + nm(to));
      closeSheet(); refresh(); toast("Переміщено " + eur(a));
    };
  });
}

/* =====================================================================
   Bottom-Sheets
   ===================================================================== */
let sheetEl = null;
function openSheet(title, html, onMount){
  $("toast").classList.remove("low");
  closeSheet();
  sheetEl = document.createElement("div"); sheetEl.className = "ov";
  sheetEl.innerHTML = '<div class="sheet" role="dialog"><div class="hd"><b>' + esc(title) + '</b><button class="mini" data-x>✕</button></div>' + html + '</div>';
  sheetEl.addEventListener("click", e => { if (e.target === sheetEl || e.target.closest("[data-x]")) closeSheet(); });
  document.body.appendChild(sheetEl); document.documentElement.classList.add("sheet-open");
  if (onMount) onMount(sheetEl.querySelector(".sheet"));
}
/* ---------- Екранна клавіатура ---------- */
function kbFit(see){
  const v = window.visualViewport, R = document.documentElement, a = document.activeElement; if (!v) return;
  const h = Math.round(R.clientHeight - v.height - v.offsetTop), on = v.scale < 1.02 && R.clientHeight - v.height > 120 && !!a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName), was = R.classList.contains("kbd");
  R.classList.toggle("kbd", on); if (!on) return;
  R.style.setProperty("--kbh", Math.max(0, h) + "px"); R.style.setProperty("--kbt", Math.max(0, Math.round(v.offsetTop)) + "px"); R.style.setProperty("--kbv", Math.round(v.height) + "px");
  if ((!was || see === true) && sheetEl && sheetEl.contains(a)) requestAnimationFrame(() => { const w = a.closest(".sheet"), f = w && w.querySelector(".txfoot:not([hidden])"); if (!w) return;
    const b = a.getBoundingClientRect(), c = w.getBoundingClientRect(), end = f && !f.contains(a) ? f.getBoundingClientRect().top : c.bottom; if (b.top < c.top || b.bottom > end) try { a.scrollIntoView({ block:"center" }); } catch(_){} });
}
if (window.visualViewport){ visualViewport.addEventListener("resize", kbFit); visualViewport.addEventListener("scroll", kbFit); document.addEventListener("focusin", () => setTimeout(() => kbFit(true), 50)); document.addEventListener("focusout", () => setTimeout(kbFit, 80)); }
function closeSheet(){ if (sheetEl){ sheetEl.remove(); sheetEl = null; } document.documentElement.classList.remove("sheet-open"); }
function rollDebt(id){          // погашений борг: його платіж іде на наступний найменший борг, сам рахунок — в архів
          // погашений борг: його платіж іде на наступний найменший борг
      if (snowOn()){ archiveAcc(id); return; }          // план погашення сам розподіляє звільнені гроші
      const a = accById(id); if (!a) return; const cat = catById(a.payCat), amt = (cat && cat.target && cat.target.amt) || 0;
      const F = debtForecast(), nx = F ? F.debts.filter(d => d.a.id !== id && d.owed > 0 && !d.a.needsCheck).sort((x, y) => x.owed - y.owed)[0] : null;
      if (nx && amt){ const nc = catById(nx.a.payCat), cur = nc.target && nc.target.type === "monthly" ? nc.target.amt : (nx.plan ? nx.plan.amt : 0); nc.target = Object.assign({ type:"monthly", amt: cur + amt }, nc.target && nc.target.from ? { from: nc.target.from } : {}); const au = debtSched(nx.a.id); if (au && au.freq === "monthly") au.amt = -(cur + amt); }
      let pillow = null;
      if (!nx && amt){                         // останній борг: платіж іде в заощадження — ціль «Подушка безпеки» (3 місяці витрат)
        pillow = allCats().find(c => !c.pay && /подушк/i.test(c.name));
        if (!pillow){ let g = S.meta.groups.find(x => !x.debts && /ціл|накопич|заощад/i.test(x.name)); if (!g){ g = { id:rid(), name:"Цілі та накопичення", cats:[] }; S.meta.groups.push(g); } pillow = { id:rid(), name:"Подушка безпеки", icon:"🛟" }; g.cats.push(pillow); }
        const R = repData(curMonth()), ms = [1, 2, 3].map(k => addMonth(curMonth(), -k)).filter(k => R.sp[k]), avg = ms.length ? ms.reduce((s, k) => s + Math.abs(R.sp[k]), 0) / ms.length : 0;
        const goal = Math.max(50000, Math.ceil(avg * 3 / 10000) * 10000);
        if (!pillow.target) pillow.target = { type:"date", amt:goal, month: addMonth(curMonth(), Math.max(1, Math.ceil(goal / amt))) };
      }
      if (accBalance(id, true) === 0){ a.closed = true; a.closedAt = todayStr(); if (cat) cat.hidden = true; S.meta.sched = S.meta.sched.filter(s => s.to !== id && s.acc !== id); }
      if (cat) delete cat.target;
      markDirty("meta"); note(nx && amt ? "Платіж «" + a.name + "» перенесено на «" + nx.a.name + "»" : pillow ? "Борги закрито, ціль «" + pillow.name + "»" : "В архів: «" + a.name + "»"); refresh();
      toast(nx && amt ? eur(amt) + "/міс тепер іде на «" + nx.a.name + "»" : pillow ? "Ціль «" + pillow.name + "»: " + eur(pillow.target.amt) : "Перенесено в архів"); 
    
}
/* ---------- Архів рахунків ----------
   Закритий рахунок (залишок 0 €) зникає з головного екрана й лежить в архіві. З архіву його можна відновити або видалити:
   видалення лише ховає сам рахунок — усі його операції лишаються в історії та звітах. */
function archiveAcc(id, quiet){
  const a = accById(id); if (!a) return false;
  if (accBalance(id, true)) { toast(a.payCat ? "Спочатку погасіть борг до 0 €" : "Спочатку переведіть залишок на інший рахунок (до 0 €)"); return false; }
  a.closed = true; a.closedAt = todayStr(); if (a.payCat && catById(a.payCat)) catById(a.payCat).hidden = true;
  S.meta.sched = S.meta.sched.filter(x => x.to !== id && x.acc !== id);
  if (S.accFilter === id) S.accFilter = "";
  markDirty("meta"); note("В архів: «" + a.name + "»"); refresh();
  if (!quiet) toast("«" + a.name + "» — в архіві", { label: L("Скасувати"), fn: () => restoreAcc(id) });
  return true;
}
function restoreAcc(id){
  const a = accById(id); if (!a) return;
  a.closed = false; delete a.closedAt; delete a.deleted; if (a.payCat && catById(a.payCat)) catById(a.payCat).hidden = false;
  markDirty("meta"); note("Відновлено «" + a.name + "»"); refresh(); toast("«" + a.name + "» знову на екрані");
}
function deleteAcc(id){
  const a = accById(id); if (!a) return;
  const n = allTx().filter(t => t.acc === id || t.to === id).length;
  confirmSheet("«" + a.name + "» " + L("буде видалено з архіву.") + (n ? " " + L("Операції") + " (" + n + ") " + L("лишаться в історії та звітах.") : ""), "Видалити", () => {
    a.closed = true; a.deleted = true; a.closedAt = a.closedAt || todayStr();
    markDirty("meta"); note("Видалено рахунок «" + a.name + "»"); refresh();
    toast("Рахунок видалено", { label: L("Скасувати"), fn: () => { delete a.deleted; markDirty("meta"); refresh(); } });
  });
}
function debtStats(id){                    // для привітання: скільки й як довго платили
  const P = allTx().filter(t => t.to === id && !t.sys && t.amt < 0).sort((x, y) => x.date < y.date ? -1 : 1);
  const paid = P.reduce((x, t) => x - t.amt, 0), first = P[0] ? P[0].date : null, months = first ? monthDiff(first.slice(0, 7), todayStr().slice(0, 7)) + 1 : 0;
  return { paid, n: P.length, months };
}
let celeOn = false;
function celebrate(id){
  const a = accById(id); if (!a || celeOn) return; celeOn = true; closeSheet();
  const st = debtStats(id), cat = catById(a.payCat), amt = (cat && cat.target && cat.target.amt) || 0;
  const F = debtForecast(), nx = F ? F.debts.filter(d => d.a.id !== id && d.owed > 0 && !d.a.needsCheck).sort((x, y) => x.owed - y.owed)[0] : null;
  const left = F ? F.debts.filter(d => d.a.id !== id && d.owed > 0).length : 0;
  const ov = document.createElement("div"); ov.className = "cele"; ov.setAttribute("role", "dialog");
  ov.innerHTML = '<canvas aria-hidden="true"></canvas><div class="cele-c"><canvas class="cele-b" data-boss="' + id + '" aria-hidden="true"></canvas><h2>Вітаю!</h2><p class="cele-t"><span data-noi18n>«' + esc(a.name) + '»</span> <span>закрито</span></p>' +
    (st.paid ? '<div class="cele-s"><div><b class="num">' + eur0(st.paid) + '</b><span>сплачено</span></div><div><b class="num">' + st.n + '</b><span>' + plural(st.n, "платіж", "платежі", "платежів") + '</span></div>' + (st.months > 1 ? '<div><b class="num">' + st.months + '</b><span>' + plural(st.months, "місяць", "місяці", "місяців") + '</span></div>' : "") + '</div>' : "") +
    '<p class="cele-m">' + (left ? L("Залишилось боргів:") + " " + left + "." + (snowOn() && amt ? " " + LT("Ці {x} на місяць план сам переведе на наступний.", { x: eur(amt) }) : "") : L("Це був останній борг — ви вільні від боргів! 🥳")) + '</p>' +
    (nx && amt && !snowOn() ? '<button class="btn wide" data-c="roll">' + L("Перенести") + " " + eur(amt) + L("/міс на") + ' «<span data-noi18n>' + esc(nx.a.name) + '</span>» ' + L("і в архів") + '</button><button class="btn sec wide" data-c="arch">' + L("Просто в архів") + '</button>'
      : '<button class="btn wide" data-c="arch">' + L("В архів") + '</button>') +
    '<button class="linkbtn" data-c="keep">Залишити на екрані</button></div>';
  document.body.appendChild(ov); haptic(); setTimeout(haptic, 180); setTimeout(haptic, 360);
  const end = () => { celeOn = false; ov.classList.add("out"); setTimeout(() => ov.remove(), 260); };
  ov.addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (!b) return; const c = b.dataset.c; end();
    if (c === "roll") rollDebt(id); else if (c === "arch") archiveAcc(id, true) && toast("«" + a.name + "» — в архіві"); });
  miniBoss(ov); confetti(q(ov, "canvas"));
}
function confetti(cv){                     // легке конфеті на canvas; без анімацій, якщо система просить менше руху
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr, c = cv.getContext("2d");
  const col = ["#34c759", "#0a84ff", "#ff9f0a", "#ff375f", "#bf5af2", "#ffd60a"], P = [];
  for (let i = 0; i < 140; i++) P.push({ x: W / 2 + (Math.random() - .5) * W * .2, y: H * .38, vx: (Math.random() - .5) * 22 * dpr, vy: (-Math.random() * 20 - 8) * dpr, s: (5 + Math.random() * 6) * dpr, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: col[i % col.length], sh: i % 3 });
  const t0 = performance.now();
  (function f(t){
    const k = (t - t0) / 1000; if (k > 4.5 || !cv.isConnected) return c.clearRect(0, 0, W, H);
    c.clearRect(0, 0, W, H); c.globalAlpha = Math.min(1, Math.max(0, 4.5 - k));
    for (const p of P){ p.vy += .55 * dpr; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.c;
      if (p.sh === 0) c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); else if (p.sh === 1){ c.beginPath(); c.arc(0, 0, p.s / 2.6, 0, 6.283); c.fill(); } else { c.beginPath(); c.moveTo(0, -p.s / 2); c.lineTo(p.s / 2, p.s / 2); c.lineTo(-p.s / 2, p.s / 2); c.fill(); }
      c.restore(); }
    requestAnimationFrame(f);
  })(t0);
}
/* ---------- Арена боргів: боси. Кожен борг — власне чудовисько з желе: дихає, стежить за пальцем, пружинить.
   Монети в череві = скільки ще винні. Форма, роги, щупальця й клешні малюються кодом, без картинок. */
const B_TAU = Math.PI * 2, bMix = (h, t, p) => { const f = i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - p) + t * p); return "rgb(" + f(1) + "," + f(3) + "," + f(5) + ")"; };
const bPow = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);
const BOSS = [      // c — тіло [світле, основне, темне], h — роги й лапи, bg — арена; f(a) — контур: a = 0 праворуч, за годинниковою
  { n:"Рогатий Відсоток", c:["#c8a6ff","#8a4df0","#4a1c9e"], h:["#fff1d6","#d9a866"], bg:["#2a1358","#0d0620"], eyes:1, mouth:"fang", f:a => { const y = Math.sin(a), k = .84 + .2 * (y + 1) / 2; return [Math.cos(a) * k, Math.min(.86, y * 1.02)]; } },
  { n:"Колючий Кредитор", c:["#ffc08a","#ff6a2b","#a82a06"], h:["#ffe3c2","#c2410c"], bg:["#4a1606","#180602"], eyes:2, mouth:"grin", f:a => [Math.cos(a) * .86, Math.sin(a) * .86] },
  { n:"Слизень Ненажера", c:["#b6ffe0","#22c58b","#066b4b"], h:["#d6fff0","#0e8f6d"], bg:["#053a2c","#02130f"], eyes:2, mouth:"smile", f:a => { const x = Math.cos(a), y = Math.sin(a); return [x * (.92 + .16 * Math.max(0, y)), Math.min(.74 + .05 * Math.sin(x * 9 + 1), y * .98)]; } },
  { n:"Грозова Рата", c:["#e3ecff","#7f9ae8","#33478f"], h:["#ffe45c","#ffb300"], bg:["#17224f","#060914"], eyes:2, mouth:"zig", fly:1, f:a => { const x = Math.cos(a), y = Math.sin(a), b = .9 + .13 * Math.abs(Math.sin(a * 2.5 + .35)); return [x * b * 1.1, Math.min(.5, y * b * .86)]; } },
  { n:"Спрут Сто Рахунків", c:["#ffc2ea","#ee4fae","#8d1467"], h:["#ffe0f4","#b31f83"], bg:["#470b36","#150410"], eyes:2, mouth:"o", fly:1, f:a => { const x = Math.cos(a), y = Math.sin(a); return [x * (y > 0 ? .86 - .2 * y : .86), y * (y > 0 ? .6 : .98)]; } },
  { n:"Голем Прострочка", c:["#e8dcc4","#a08a6a","#574630"], h:["#ffd36b","#ff9d2e"], bg:["#35281a","#100b06"], eyes:2, mouth:"rock", f:a => [bPow(Math.cos(a), .52) * .84, bPow(Math.sin(a), .52) * .84] },
  { n:"Краб Хапуга", c:["#ffb3a8","#f0453f","#8c1220"], h:["#ffd9d2","#c22b34"], bg:["#430a14","#140306"], eyes:2, mouth:"grin", f:a => [Math.cos(a) * 1.02, Math.sin(a) * .7 + .1] },
  { n:"Кудлатий Борг", c:["#fff0a8","#f2b51d","#96600a"], h:["#fff6df","#caa06a"], bg:["#40300a","#140e02"], eyes:2, mouth:"big", f:a => [Math.cos(a) * .92, Math.sin(a) * .92] }
];
const B_N = 48;
function bossSim(){                            // пружинний контур + стиснення, зсув і нахил усього тіла
  const u = new Float32Array(B_N), v = new Float32Array(B_N), s = { u, sq:0, vsq:0, x:0, y:0, vx:0, vy:0, r:0, vr:0, px:0, py:0 };
  s.step = dt => { dt = Math.min(.034, dt); for (let q0 = 0; q0 < 3; q0++){ const h = dt / 3;
      for (let i = 0; i < B_N; i++){ const a = u[(i + B_N - 1) % B_N], b = u[(i + 1) % B_N]; v[i] += (-150 * u[i] + 900 * (a + b - 2 * u[i]) - 5.2 * v[i]) * h; }
      for (let i = 0; i < B_N; i++) u[i] = Math.max(-.42, Math.min(.42, u[i] + v[i] * h));
      s.vsq += (-190 * s.sq - 7 * s.vsq) * h; s.sq = Math.max(-.5, Math.min(.4, s.sq + s.vsq * h));
      s.vx += (-120 * (s.x - s.px) - 8 * s.vx) * h; s.vy += (-120 * (s.y - s.py) - 8 * s.vy) * h; s.x += s.vx * h; s.y += s.vy * h;
      s.vr += (-90 * s.r - 6 * s.vr) * h; s.r += s.vr * h; } };
  s.poke = (ang, f, w) => { for (let i = 0; i < B_N; i++){ let d = Math.abs(i / B_N * B_TAU - ang) % B_TAU; if (d > Math.PI) d = B_TAU - d; v[i] -= f * Math.exp(-d * d / ((w || .5) * (w || .5))); } };
  s.live = () => { let e = Math.abs(s.vsq) + Math.abs(s.vx) + Math.abs(s.vy) + Math.abs(s.vr); for (let i = 0; i < B_N; i += 4) e += Math.abs(v[i]); return e; };
  return s;
}
function bossCoin(c, x, y, r, sp){ c.save(); c.translate(x, y); if (sp != null) c.scale(Math.max(.12, Math.abs(Math.cos(sp))), 1); const g = c.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r); g.addColorStop(0, "#fff2b8"); g.addColorStop(.55, "#ffc93c"); g.addColorStop(1, "#d98b06"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, B_TAU); c.fill();
  if (r > 3.2){ c.strokeStyle = "rgba(140,82,0,.5)"; c.lineWidth = Math.max(.6, r * .1); c.beginPath(); c.arc(0, 0, r * .74, 0, B_TAU); c.stroke(); c.fillStyle = "#95590a"; c.font = "800 " + r * 1.1 + "px -apple-system,Inter,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("€", 0, r * .07); } c.restore(); }
/* Малює боса: центр (0,0), R — радіус. o: { t, sim, hp 0…1, hurt 0…1, dead, look:[x,y] (−1…1), blink 0…1, talk 0…1 } */
function bossDraw(c, bi, R, o){
  const B = BOSS[bi], t = o.t || 0, S0 = o.sim, u = S0 ? S0.u : null, hp = o.hp == null ? 1 : o.hp, hurt = o.hurt || 0, dead = !!o.dead, lk = o.look || [0, 0], breath = dead ? 0 : Math.sin(t * 2.1) * .02, worry = dead ? 1 : Math.max(0, Math.min(1, (.62 - hp) / .5)), fly = B.fly && !dead ? Math.sin(t * 1.7) * .045 : 0;
  const sq = (S0 ? S0.sq : 0) + breath, kx = 1 - sq * .75, ky = 1 + sq, P = [], at = a => { const i = ((a / B_TAU * B_N) % B_N + B_N) % B_N, i0 = Math.floor(i), f = i - i0, e = u ? u[i0] * (1 - f) + u[(i0 + 1) % B_N] * f : 0, p = B.f(a); return [p[0] * (1 + e) * kx * R, p[1] * (1 + e) * ky * R]; };
  const n = bi === 7 ? 96 : B_N; for (let i = 0; i < n; i++){ const p = at(i / n * B_TAU); if (bi === 7){ const k = i % 2 ? 1.075 : .965; p[0] *= k; p[1] *= k; } P.push(p); }
  const blob = () => { c.beginPath(); if (bi === 7){ P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); return; } let a = P[n - 1], b = P[0]; c.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); for (let i = 0; i < n; i++){ a = P[i]; b = P[(i + 1) % n]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } c.closePath(); };
  const poly = (pts, fill) => { c.fillStyle = fill; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); }, ell = (x, y, a, b, fill, r) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, Math.max(.1, a), Math.max(.1, b), r || 0, 0, B_TAU); c.fill(); };
  const lin = (x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
  const glow = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col + "00"); c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, B_TAU); c.fill(); c.globalAlpha = 1; };
  const [cl, cm, cd] = B.c, [hl, hd] = B.h; c.save(); c.translate(0, fly * R); c.lineJoin = c.lineCap = "round";
  // ---- позаду тіла
  const limb = (pts, w0, w1, fill) => { c.beginPath(); const L2 = [], Rr = []; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = w0 + (w1 - w0) * i / (pts.length - 1); L2.push([p[0] - dy / d * w, p[1] + dx / d * w]); Rr.push([p[0] + dy / d * w, p[1] - dx / d * w]); }); const E = pts[pts.length - 1]; c.moveTo(L2[0][0], L2[0][1]); for (let i = 1; i < L2.length; i++) c.quadraticCurveTo(L2[i - 1][0], L2[i - 1][1], (L2[i - 1][0] + L2[i][0]) / 2, (L2[i - 1][1] + L2[i][1]) / 2); c.lineTo(L2[L2.length - 1][0], L2[L2.length - 1][1]); c.lineTo(Rr[Rr.length - 1][0], Rr[Rr.length - 1][1]); for (let i = Rr.length - 1; i > 0; i--) c.quadraticCurveTo(Rr[i][0], Rr[i][1], (Rr[i - 1][0] + Rr[i][0]) / 2, (Rr[i - 1][1] + Rr[i][1]) / 2); c.lineTo(Rr[0][0], Rr[0][1]); c.closePath(); c.fillStyle = fill; c.fill(); c.beginPath(); c.arc(E[0], E[1], w1, 0, B_TAU); c.fill(); };
  const horn = (a, dir, len, w, bend) => { const p = at(a), x = p[0] * .9, y = p[1] * .9, tx = x + dir * len * bend, ty = y - len; c.beginPath(); c.moveTo(x - w * R * .5, y + w * R * .25); c.quadraticCurveTo(x - w * R * .5 + dir * len * bend * 1.15, y - len * .3, tx, ty); c.quadraticCurveTo(x + w * R * .5 + dir * len * bend * .7, y - len * .1, x + w * R * .5, y + w * R * .25); c.closePath(); c.fillStyle = lin(x, y, tx, ty, [hd, hl]); c.fill(); c.save(); c.clip(); c.strokeStyle = "rgba(110,60,10,.28)"; c.lineWidth = R * .02; for (let i = 1; i < 4; i++){ const f = i / 4.4; c.beginPath(); c.moveTo(x - w * R + dir * len * bend * f, y - len * f + R * .03); c.lineTo(x + w * R + dir * len * bend * f, y - len * f - R * .02); c.stroke(); } c.restore(); };
  if (bi === 0){ horn(-B_TAU * .165, 1, R * .52, .26, .72); horn(-B_TAU * .335, -1, R * .52, .26, .72); [-1, 1].forEach(s => { const p = at(s > 0 ? .28 : Math.PI - .28), w = Math.sin(t * 2.1 + s) * .05; limb([[p[0] * .86, p[1] * .9], [p[0] * 1.18, p[1] + R * .1 + w * R], [p[0] * 1.24, p[1] + R * .32 + w * R]], R * .1, R * .115, lin(0, 0, 0, R * .8, [cm, cd])); }); }
  if (bi === 1) for (let i = 0; i < 17; i++){ const a = -B_TAU / 4 + (i - 8) * .327, p = at(a), l = 1 + (.3 + .07 * ((i * 7) % 3)) * (1 + (u ? 2.2 * u[((Math.round(a / B_TAU * B_N) % B_N) + B_N) % B_N] : 0)), w = .15, q1 = at(a - w), q2 = at(a + w), wig = Math.sin(t * 2.4 + i) * R * .012; poly([[q1[0] * .93, q1[1] * .93], [p[0] * l + wig, p[1] * l], [q2[0] * .93, q2[1] * .93]], lin(p[0] * .9, p[1] * .9, p[0] * l, p[1] * l, [cd, cm, hl])); }
  if (bi === 2) [[-.3, .13], [.02, .17], [.32, .12]].forEach(([k, h], i) => { const p = at(-B_TAU / 4 + k * 1.5), sw = Math.sin(t * 2 + i * 1.3) * .06 * R - (S0 ? S0.vx * .02 * R : 0), x = p[0] + sw + k * R * .22, y = p[1] - h * R * 1.7; c.strokeStyle = cm; c.lineWidth = R * .045; c.beginPath(); c.moveTo(p[0], p[1] + R * .06); c.quadraticCurveTo(p[0], p[1] - h * R, x, y); c.stroke(); const g = c.createRadialGradient(x - R * .02, y - R * .03, 1, x, y, R * .08); g.addColorStop(0, "#fff"); g.addColorStop(.4, cl); g.addColorStop(1, cm); c.fillStyle = g; c.beginPath(); c.arc(x, y, R * .078, 0, B_TAU); c.fill(); });
  if (bi === 3) [[-.42, .1], [.02, .34], [.44, .14]].forEach(([k, d], i) => { const on = dead ? 0 : .55 + .45 * Math.sin(t * 7 + i * 2.1) * Math.sin(t * 1.3 + i), y = R * .38, x = k * R, s = R * (.2 + d * .3), z = [[-.18, 0], [.32, 0], [.1, .85], [.42, .85], [-.28, 2.1], [-.02, 1.12], [-.36, 1.12]].map(q0 => [x + q0[0] * s * 1.25, y + q0[1] * s * 1.25]); if (on > 0){ glow(x + s * .2, y + s * 1.3, s * 2, hl, .34 * on); } c.globalAlpha = .55 + .45 * Math.max(0, on); poly(z, lin(x, y, x, y + s * 2.4, [hl, hd])); c.globalAlpha = 1; });
  if (bi === 4) for (let i = 0; i < 6; i++){ const k = (i - 2.5) / 2.5, pts = []; for (let j = 0; j < 9; j++){ const f = j / 8; pts.push([k * R * (.5 + f * .42) + Math.sin(t * 2.2 + i * 1.1 - f * 3.4) * R * .11 * f - (S0 ? S0.vx * .05 * R * f : 0), R * (.3 + f * (.74 - Math.abs(k) * .16)) * ky]); } limb(pts, R * .135, R * .035, lin(0, R * .3, 0, R * 1.05, [cd, cm])); for (let j = 2; j < 8; j++) ell(pts[j][0], pts[j][1], R * .038 * (1 - j / 11), R * .038 * (1 - j / 11), hl); }
  if (bi === 5) [-1, 1].forEach(s => { const x = s * R * 1.1 + (S0 ? S0.x * .4 * R : 0), y = R * (.3 + .05 * Math.sin(t * 1.9 + s)), z = R * .25; c.save(); c.translate(x, y); c.rotate(s * .12 + (S0 ? S0.r * .5 : 0)); c.beginPath(); c.moveTo(-z, -z * .6); c.lineTo(-z * .4, -z); c.lineTo(z * .7, -z * .85); c.lineTo(z, z * .1); c.lineTo(z * .55, z); c.lineTo(-z * .75, z * .8); c.closePath(); c.fillStyle = lin(-z, -z, z, z, [cl, cm, cd]); c.fill(); c.strokeStyle = "rgba(40,28,14,.5)"; c.lineWidth = R * .018; c.beginPath(); c.moveTo(-z * .2, -z * .9); c.lineTo(0, -z * .2); c.lineTo(z * .5, 0); c.stroke(); c.restore(); });
  if (bi === 6){ for (let i = 0; i < 6; i++){ const s = i < 3 ? -1 : 1, j = i % 3, x = s * R * (.5 + j * .17), w = Math.sin(t * 5 + i * 1.7) * R * .012; c.strokeStyle = cd; c.lineWidth = R * .062; c.beginPath(); c.moveTo(x, R * .5); c.quadraticCurveTo(x + s * R * .2, R * .56, x + s * R * .17 + w, R * .88 - j * R * .03); c.stroke(); }
    [-1, 1].forEach(s => { const w = Math.sin(t * 1.8 + s) * .06, p0 = [s * R * .88, R * .12], p1 = [s * R * 1.24, -R * (.02 + w)], p2 = [s * R * 1.12, -R * (.46 + w)], op = .34 + .22 * Math.max(0, Math.sin(t * 2.6 + s)) + hurt * .4, r = R * .28; limb([p0, p1, p2], R * .085, R * .075, cd); c.save(); c.translate(p2[0], p2[1] - r * .55); c.rotate(-Math.PI / 2 - s * .22); c.beginPath(); c.moveTo(-r * .2, 0); c.arc(0, 0, r, op, B_TAU - op); c.closePath(); const g = c.createRadialGradient(-r * .2, -r * .4, r * .1, 0, 0, r * 1.1); g.addColorStop(0, cl); g.addColorStop(.5, cm); g.addColorStop(1, cd); c.fillStyle = g; c.fill(); c.restore(); });
    [-1, 1].forEach(s => { const x = s * R * .3, y = -R * .5, sw = Math.sin(t * 2 + s) * R * .02; c.strokeStyle = cm; c.lineWidth = R * .085; c.beginPath(); c.moveTo(x * .8, -R * .3); c.quadraticCurveTo(x, y, x + sw, y - R * .16); c.stroke(); }); }
  if (bi === 7){ horn(-B_TAU * .18, 1, R * .3, .2, .3); horn(-B_TAU * .32, -1, R * .3, .2, .3); [-1, 1].forEach(s => { const p = at(s > 0 ? .2 : Math.PI - .2), w = Math.sin(t * 2 + s) * .06; limb([[p[0] * .85, p[1]], [p[0] * 1.2, p[1] + R * (.06 + w)], [p[0] * 1.2, p[1] + R * (.34 + w)]], R * .1, R * .1, cd); }); }
  // ---- ноги
  if (bi === 0 || bi === 1 || bi === 7) [-1, 1].forEach(s => ell(s * R * .36, R * .86, R * .22, R * .12, cd)); if (bi === 5) [-1, 1].forEach(s => { c.fillStyle = cd; c.beginPath(); c.roundRect ? c.roundRect(s * R * .4 - R * .22, R * .74, R * .44, R * .24, R * .07) : c.rect(s * R * .4 - R * .22, R * .74, R * .44, R * .24); c.fill(); });
  // ---- тіло
  let top = 9e9, bot = -9e9; P.forEach(p => { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); });
  blob(); let g = c.createRadialGradient(-R * .34, top + R * .32, R * .05, 0, 0, R * 1.36); g.addColorStop(0, cl); g.addColorStop(.42, cm); g.addColorStop(1, cd); c.fillStyle = g; c.fill();
  c.save(); c.clip();
  c.fillStyle = lin(0, bot - R * .55, 0, bot, ["rgba(0,0,0,0)", "rgba(0,0,0,.26)"]); c.fillRect(-R * 1.6, bot - R * .55, R * 3.2, R * .6);
  c.strokeStyle = "rgba(255,255,255,.17)"; c.lineWidth = R * .06; c.save(); c.translate(-R * .03, -R * .035); blob(); c.stroke(); c.restore();      // світло по краю
  ell(-R * .36, top + R * .26, R * .25, R * .12, "rgba(255,255,255,.42)", -.5); ell(-R * .6, top + R * .5, R * .055, R * .075, "rgba(255,255,255,.4)", .3);
  if (bi === 2) [[-.62, .5, .06], [.66, .36, .08], [.5, -.42, .05], [-.7, .02, .045]].forEach(q0 => ell(q0[0] * R, q0[1] * R, q0[2] * R, q0[2] * R, "rgba(255,255,255,.2)"));
  if (bi === 4) [[-.5, -.5, .1], [.46, -.62, .075], [.62, -.24, .055]].forEach(q0 => ell(q0[0] * R, q0[1] * R, q0[2] * R, q0[2] * R * .8, "rgba(140,10,95,.28)"));
  if (bi === 5){ c.strokeStyle = "rgba(48,34,18,.55)"; c.lineWidth = R * .022; [[[-.84, -.3], [-.55, -.36], [-.42, -.6], [-.5, -.84]], [[.84, .1], [.62, .2], [.66, .44], [.5, .84]], [[.3, -.84], [.36, -.62], [.6, -.52]], [[-.84, .42], [-.62, .5], [-.6, .84]]].forEach(l => { c.beginPath(); l.forEach((p, i) => i ? c.lineTo(p[0] * R, p[1] * R * ky) : c.moveTo(p[0] * R, p[1] * R * ky)); c.stroke(); }); ell(R * .62, -R * .74, R * .2, R * .07, "rgba(90,150,60,.75)", .1); ell(-R * .7, -R * .8, R * .16, R * .06, "rgba(90,150,60,.75)", -.1); }
  if (bi === 7){ c.strokeStyle = "rgba(120,74,4,.3)"; c.lineWidth = R * .02; for (let i = 0; i < 26; i++){ const a = i * 2.4, r = .3 + .6 * ((i * 37) % 26) / 26, x = Math.cos(a) * r * R, y = Math.sin(a) * r * R; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + R * .02, y + R * .05, x - R * .02, y + R * .1); c.stroke(); } }
  c.restore();
  // ---- черево з монетами
  const bw = bi === 6 ? .5 : bi === 3 ? .4 : bi === 4 ? .34 : .46, by = (bi === 6 ? .5 : bi === 3 ? .27 : bi === 4 ? .33 : bi === 2 ? .44 : .5) * ky, bh = bi === 6 ? .22 : bi === 3 ? .15 : bi === 4 ? .17 : .27, cr = bi === 3 || bi === 4 ? .068 : .083;
  if (o.belly !== false && !dead){ c.save(); c.beginPath(); c.ellipse(0, by * R, bw * R * kx, bh * R * ky, 0, 0, B_TAU); c.fillStyle = "rgba(20,4,30,.3)"; c.fill(); c.clip(); const N0 = Math.ceil(hp * 19); let k = 0; for (let row = 0; row < 7 && k < N0; row++){ const y = by + bh - cr * (.95 + row * 1.62), half = bw * Math.sqrt(Math.max(0, 1 - Math.pow((y - by) / bh, 2))), m = Math.max(1, Math.floor(half * 2 / (cr * 1.9))); for (let i = 0; i < m && k < N0; i++, k++) bossCoin(c, ((i - (m - 1) / 2) * cr * 1.95 + (S0 ? S0.x * .25 - S0.vx * .008 : 0) + Math.sin(k * 5.3) * .012) * R, (y + Math.sin(t * 2.3 + k * 1.9) * .007) * R, cr * R); }
    c.restore(); c.strokeStyle = "rgba(255,255,255,.3)"; c.lineWidth = R * .016; c.beginPath(); c.ellipse(0, by * R, bw * R * kx, bh * R * ky, 0, 0, B_TAU); c.stroke(); ell(-bw * R * .5, (by - bh * .55) * R, R * .1, R * .03, "rgba(255,255,255,.35)", -.45); }
  // ---- обличчя
  const dx = lk[0] * R * .05, dy = lk[1] * R * .035;
  const eye = (x, y, r, side) => { x = x * R * kx + dx; y = y * R * ky + dy; r *= R; if (dead || hurt > .55){ if (bi === 6) ell(x, y, r * 1.02, r * 1.02, cm); c.strokeStyle = bi === 5 ? hl : "#230a1c"; c.lineWidth = r * .26; c.beginPath(); if (dead){ c.moveTo(x - r * .55, y - r * .55); c.lineTo(x + r * .55, y + r * .55); c.moveTo(x + r * .55, y - r * .55); c.lineTo(x - r * .55, y + r * .55); } else { const d = side || 1; c.moveTo(x + d * r * .6, y - r * .55); c.lineTo(x - d * r * .35, y); c.lineTo(x + d * r * .6, y + r * .55); } c.stroke(); return; }
    if (bi === 5){ const o2 = 1 - (o.blink || 0); glow(x + lk[0] * r * .3, y, r * 2.1, hd, .75 * o2); c.fillStyle = hl; c.beginPath(); c.ellipse(x + lk[0] * r * .3, y, r * .72, Math.max(1, r * .62 * o2), 0, 0, B_TAU); c.fill(); ell(x + lk[0] * r * .5, y, r * .28, Math.max(.5, r * .3 * o2), "#fff8e0"); c.fillStyle = cd; poly([[x - r * 1.15, y - r * (side < 0 ? 1.25 : .55 - worry * .5)], [x + r * 1.15, y - r * (side < 0 ? .55 - worry * .5 : 1.25)], [x + r * 1.1, y - r * 1.7], [x - r * 1.1, y - r * 1.7]], cd); return; }
    ell(x, y + r * .06, r * 1.1, r * 1.1, "rgba(0,0,0,.2)"); const e = c.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); e.addColorStop(0, "#fff"); e.addColorStop(1, "#cfd8ee"); c.fillStyle = e; c.beginPath(); c.arc(x, y, r, 0, B_TAU); c.fill(); c.save(); c.clip();
    const ix = x + lk[0] * r * .42, iy = y + lk[1] * r * .36, ir = r * .56, ig = c.createRadialGradient(ix, iy, ir * .2, ix, iy, ir); ig.addColorStop(0, hl); ig.addColorStop(.55, bi === 0 ? "#ffb52e" : bi === 1 ? "#ffd84a" : bi === 2 ? "#ff7a59" : bi === 3 ? "#38e1ff" : bi === 4 ? "#7df5ff" : bi === 6 ? "#ffe45c" : "#7bd843"); ig.addColorStop(1, "#2a1030"); c.fillStyle = ig; c.beginPath(); c.arc(ix, iy, ir, 0, B_TAU); c.fill(); ell(ix, iy, ir * .5, ir * (.5 + .1 * worry), "#10040f"); ell(ix - ir * .32, iy - ir * .38, ir * .24, ir * .2, "#fff"); ell(ix + ir * .28, iy + ir * .3, ir * .11, ir * .1, "rgba(255,255,255,.8)");
    const lid = Math.max(o.blink || 0, 0), ang = (side || 0) * (.5 - worry * .95) * r * .62, ly = y - r * (.62 - worry * .3) + lid * r * 1.75; c.fillStyle = lin(0, y - r, 0, y + r, [cm, cd]); c.beginPath(); c.moveTo(x - r * 1.3, y - r * 1.4); c.lineTo(x + r * 1.3, y - r * 1.4); c.lineTo(x + r * 1.3, ly - ang * (side ? 1 : 0)); c.quadraticCurveTo(x, ly + (side ? 0 : r * .22 * (1 - worry * 1.8)), x - r * 1.3, ly + ang * (side ? 1 : 0)); c.closePath(); c.fill(); if (lid > .1){ c.beginPath(); c.moveTo(x - r * 1.3, y + r * 1.4); c.lineTo(x + r * 1.3, y + r * 1.4); c.lineTo(x + r * 1.3, y + r * (1 - lid * .25)); c.lineTo(x - r * 1.3, y + r * (1 - lid * .25)); c.fill(); }
    c.restore(); c.strokeStyle = "rgba(30,5,40,.35)"; c.lineWidth = r * .07; c.beginPath(); c.arc(x, y, r, 0, B_TAU); c.stroke(); };
  if (bi === 0) eye(0, -.3, .31, 0); else if (bi === 2){ eye(-.27, -.27, .26, -1); eye(.4, -.2, .155, 1); } else if (bi === 6){ eye(-.3, -.68 / ky, .165, -1); eye(.3, -.68 / ky, .165, 1); } else if (bi === 7){ eye(-.27, -.42, .15, -1); eye(.27, -.42, .15, 1); } else if (bi === 4){ eye(-.31, -.2, .2, -1); eye(.31, -.2, .2, 1); } else if (bi === 3){ eye(-.33, -.22, .17, -1); eye(.33, -.22, .17, 1); } else if (bi === 5){ eye(-.35, -.32, .15, -1); eye(.35, -.32, .15, 1); } else { eye(-.32, -.24, .2, -1); eye(.32, -.24, .2, 1); }
  // рот
  const my = ({ 0:.1, 1:.1, 2:.12, 3:.05, 4:.07, 5:.04, 6:.12, 7:.02 })[bi] * R * ky + dy, open = Math.max(hurt, (o.talk || 0) * (.35 + .35 * Math.sin(t * 17))), cav = "#2a0716", M = B.mouth, sm = 1 - worry * 1.7;
  const mouth = (w, h, up, teeth) => { w *= R; h *= R; c.save(); c.translate(dx, my); c.beginPath(); c.moveTo(-w, -h * .25 * up); c.quadraticCurveTo(0, h * .34 * up, w, -h * .25 * up); c.quadraticCurveTo(w * .72, h * (1 + .3 * up), 0, h * (1 + .3 * up)); c.quadraticCurveTo(-w * .72, h * (1 + .3 * up), -w, -h * .25 * up); c.closePath(); c.fillStyle = cav; c.fill(); c.clip(); ell(0, h * (1.22 + .2 * up), w * .52, h * .52, "#e8476a"); if (teeth){ c.fillStyle = "#fffdf2"; for (let i = 0; i < teeth; i++){ const x = -w + (i + .5) * 2 * w / teeth, tw = w / teeth * 1.02, k = 1 - Math.pow(Math.abs(x / w), 2), y0 = -h * .25 * up + h * .3 * up * k; c.beginPath(); c.moveTo(x - tw, y0 - h * .4); c.lineTo(x + tw, y0 - h * .4); c.lineTo(x + tw * .94, y0 + h * .02); c.lineTo(x, y0 + h * (.42 + .1 * (i % 2))); c.lineTo(x - tw * .94, y0 + h * .02); c.closePath(); c.fill(); } } c.restore(); };
  if (dead){ c.strokeStyle = "#230a1c"; c.lineWidth = R * .04; c.beginPath(); c.arc(dx, my + R * .1, R * .14, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); ell(R * .1 + dx, my + R * .08, R * .05, R * .085, "#e8476a", .3); }
  else if (hurt > .55){ ell(dx, my + R * .05, R * .15, R * (.1 + .07 * hurt), cav); ell(dx, my + R * .1, R * .08, R * .05, "#e8476a"); }
  else if (M === "fang"){ if (open > .12) mouth(.27, .1 + open * .16, sm, 0); else { c.strokeStyle = cav; c.lineWidth = R * .042; c.beginPath(); c.moveTo(-R * .27 + dx, my - R * .03 * sm); c.quadraticCurveTo(dx, my + R * .13 * sm, R * .27 + dx, my - R * .03 * sm); c.stroke(); } [-1, 1].forEach(s => { const x = s * R * .16 + dx, y = my + R * .02 * sm; poly([[x - R * .042, y], [x + R * .042, y], [x + s * R * .006, y + R * .13]], "#fffdf2"); }); }
  else if (M === "grin") mouth(bi === 6 ? .36 : .33, .12 + open * .12, sm, 7);
  else if (M === "big") mouth(.52, .22 + open * .1, .35 + .65 * sm, 9);
  else if (M === "smile"){ mouth(.2, .1 + open * .14, sm, 0); if (!open){ poly([[R * .06 + dx, my - R * .01 + R * .02 * sm], [R * .14 + dx, my - R * .015], [R * .11 + dx, my + R * .06]], "#fffdf2"); } }
  else if (M === "zig" || M === "rock"){ const w = R * (M === "rock" ? .34 : .24), k = M === "rock" ? 7 : 6; c.strokeStyle = M === "rock" ? hl : cav; c.beginPath(); for (let i = 0; i <= k; i++){ const f = i / k * 2 - 1, y = my + R * .04 * sm * (1 - f * f) * 1.4 + (i % 2 ? 1 : -1) * R * (.032 + open * .06); i ? c.lineTo(f * w + dx, y) : c.moveTo(f * w + dx, y); } if (M === "rock"){ c.save(); c.strokeStyle = hd; c.globalAlpha = .22; c.lineWidth = R * .13; c.stroke(); c.lineWidth = R * .085; c.stroke(); c.restore(); } c.lineWidth = R * .042; c.stroke(); }
  else { ell(dx, my + R * .03, R * (.075 + open * .05), R * (.05 + open * .08), cav); if (worry < .4){ c.strokeStyle = cav; c.lineWidth = R * .022; [-1, 1].forEach(s => { c.beginPath(); c.arc(s * R * .13 + dx, my, R * .05, s > 0 ? -.4 : Math.PI - .6, s > 0 ? .6 : Math.PI + .4); c.stroke(); }); } }
  // ---- сліди бою: чим менше лишилося, тим більше пластирів
  const pl = (x, y, r, s) => { c.save(); c.translate(x * R * kx, y * R * ky); c.rotate(r); c.fillStyle = "#f6d7a8"; c.beginPath(); const w = R * .17 * (s || 1), h = R * .058 * (s || 1); c.moveTo(-w + h, -h); c.lineTo(w - h, -h); c.arc(w - h, 0, h, -Math.PI / 2, Math.PI / 2); c.lineTo(-w + h, h); c.arc(-w + h, 0, h, Math.PI / 2, Math.PI * 1.5); c.fill(); c.fillStyle = "#e4b577"; c.fillRect(-w * .34, -h, w * .68, h * 2); c.fillStyle = "rgba(120,70,20,.55)"; [[-.2, -.4], [.2, -.4], [-.2, .4], [.2, .4]].forEach(q0 => { c.beginPath(); c.arc(q0[0] * w, q0[1] * h, h * .14, 0, B_TAU); c.fill(); }); c.restore(); };
  const PL = { 0:[[.5, -.58, .7], [-.62, .12, -.5], [.66, .3, .4]], 1:[[-.5, -.56, -.6], [.6, .18, .5], [.12, -.68, .1]], 2:[[.62, -.42, .8], [-.7, .36, -.3], [-.34, -.7, -.5]], 3:[[-.62, -.42, -.6], [.74, -.02, .6], [.2, -.62, .2]], 4:[[.2, -.72, .4], [-.62, -.32, -.8], [.66, .02, .9]], 5:[[-.1, -.68, .2], [.6, .34, -.5], [-.64, .16, .6]], 6:[[-.02, -.36, .15], [.74, .24, .7], [-.72, .3, -.6]], 7:[[0, -.74, .1], [.68, .08, .8], [-.68, .2, -.7]] }[bi];
  if (hp < .8 || dead) pl(...PL[0]); if (hp < .55 || dead) pl(...PL[1]); if (hp < .3 || dead) pl(...PL[2]);
  if (worry > .35 && !dead){ const f = (t * .55) % 1, x = R * .62 * kx, y = (-.62 + f * .3) * R; c.globalAlpha = Math.min(1, 2.2 - f * 2.2); c.fillStyle = "#9fe3ff"; c.beginPath(); c.moveTo(x, y - R * .1); c.quadraticCurveTo(x + R * .07, y + R * .02, x, y + R * .045); c.quadraticCurveTo(x - R * .07, y + R * .02, x, y - R * .1); c.fill(); c.globalAlpha = 1; }
  c.restore();
}
/* Дані боса: скільки лишилося, скільки знято, скільки ударів за планом */
const debtAccs = () => S.meta.accounts.filter(a => a.payCat && catById(a.payCat)), bossIx = id => Math.max(0, S.meta.accounts.filter(a => a.payCat).findIndex(a => a.id === id)) % BOSS.length;
function bossInfo(id, F0){
  const a = accById(id); if (!a || !a.payCat) return null; const F = F0 || debtForecast(), d = F ? F.debts.find(x => x.a.id === id) : null, today = todayStr(), P = allTx().filter(t => t.to === id && !t.sys && t.amt < 0 && t.date <= today).sort((x, y) => x.date < y.date ? 1 : -1);
  const owed = a.closed ? 0 : Math.max(0, -accBalance(id)), paid = P.reduce((s, t) => s - t.amt, 0), full = Math.max(1, owed + paid), ms = new Set(P.map(t => t.date.slice(0, 7))); let run = 0, m = curMonth(); if (!ms.has(m)) m = addMonth(m, -1); while (ms.has(m)){ run++; m = addMonth(m, -1); }
  const X = snowOn() && owed ? payPlan(S.meta.snow.total, S.meta.snow.order) : null, sx = X && X.ds.find(x => x.a.id === id), plan = d ? d.plan : null, rows = X ? X.months.filter(r => r.pays.some(p => p[0] === sx)) : plan && owed ? planRows(owed, plan) : [];
  return { a, d, owed, paid, full, hp: owed / full, n: P.length, run, plan, snow: !!sx, hits: rows.length, end: X ? sx && sx.end : rows.length ? rows[rows.length - 1].m : null, bi: bossIx(id), dead: !owed && !a.needsCheck, fed: debtNew(curMonth()).filter(t => t.acc === id).reduce((s, t) => s - t.amt, 0) };
}
const hitsTxt = n => n + " " + plL(n, "удар", "удари", "ударів");
function bossSay(I, ev, k){                    // репліки: за станом боса й подією
  const x = eur0(I.owed), n = I.hits ? hitsTxt(I.hits) : "", R = ev === "poke" ? [L("Гей, лоскотно!"), L("Пальцем мене не здолати. Лише платежем!"), L("Не чіпайте черево!"), L("Хі-хі-хі!")] : ev === "hit" ? [L("Ай! Це ж були мої гроші!"), L("Ой-ой-ой!"), L("Боляче!")] : I.dead ? [L("Усе, здаюся…"), L("Гаразд, ви перемогли.")]
    : I.a.needsCheck ? [L("Скільки ви мені винні? Не скажу. Звірте суму!")] : I.fed > 0 ? [LT("Нові покупки на {x}? Дякую, я підкріпився!", { x: eur0(I.fed) })] : !I.hits ? [L("Плану немає? Тоді я тут надовго.")]
    : I.hp > .7 ? [LT("У мене в череві {x} ваших грошей. Смачні!", { x }), L("Платіть, платіть… Я нікуди не поспішаю."), LT("Ще {n}? Ха, побачимо!", { n })] : I.hp > .3 ? [L("Ой. Ви що, серйозно взялися?"), LT("Ще {n}, і мене не стане…", { n }), L("Може, цього місяця пропустимо?")] : [L("Може, домовимось?.."), LT("Лишилося {x}. Не бийте, га?", { x }), L("Я вже майже порожній…")];
  return R[k % R.length];
}
function miniBoss(root){                       // маленькі портрети: малюються один раз
  root.querySelectorAll("canvas[data-boss]").forEach(cv => { const I = bossInfo(cv.dataset.boss); if (!I) return; const s = cv.clientWidth || 48, dpr = Math.min(3, window.devicePixelRatio || 1), c = cv.getContext("2d"); cv.width = cv.height = s * dpr; c.scale(dpr, dpr); c.translate(s / 2, s * .54); bossDraw(c, I.bi, s * (I.bi === 6 || I.bi === 5 ? .29 : .335), { t: 1.2 + I.bi, hp: I.hp, dead: I.dead, look: [.2, .1] }); });
}
const arBtn = I => '<button type="button" class="ar-m' + (I.dead ? " won" : "") + '" data-act="arena" data-id="' + I.a.id + '" aria-label="' + esc(L(BOSS[I.bi].n) + ", " + I.a.name + (I.dead ? ", " + L("переможено") : ", " + eur0(I.owed))) + '"><canvas data-boss="' + I.a.id + '" aria-hidden="true"></canvas><i><b style="transform:scaleX(' + (I.dead ? 1 : Math.max(.04, I.hp)).toFixed(3) + ')"></b></i></button>';
function arenaCard(){                          // вхід на арену у «Звітах → Борги»
  const F = debtForecast(), L2 = debtAccs().filter(a => !a.closed).map(a => bossInfo(a.id, F)).filter(I => I && (I.owed > 0 || I.a.needsCheck)); if (!L2.length) return ""; L2.sort((a, b) => a.owed - b.owed);
  return '<div class="ar-c" data-noi18n><button type="button" class="ar-ch" data-act="arena" data-id="' + L2[0].a.id + '"><span><b>⚔️ ' + L("Арена боргів") + '</b><small>' + LT("{n}, разом {x}. Кожен платіж — удар", { n: L2.length + " " + plL(L2.length, "бос", "боси", "босів"), x: eur0(L2.reduce((s, I) => s + I.owed, 0)) }) + '</small></span><span class="chev">' + IC.chev + '</span></button><div class="ar-r">' + L2.map(arBtn).join("") + '</div></div>';
}
let arena = null, arenaQ = null;
const arFx = () => S.meta.fightOff !== true && (!navigator.webdriver || !!window.__celeTest);
/* Платіж за боргом записано → показати удар (вимикається на самій арені) */
function arenaHit(id, amt){ if (!(amt > 0) || !arFx() || !accById(id)) return false; arenaQ = { id, amt }; setTimeout(() => { const Q = arenaQ; arenaQ = null; if (Q && !sheetEl && !story && !arena) openArena(Q.id, { hit: Q.amt }); else if (Q && !accBalance(Q.id)) celebrate(Q.id); }, 380); return true; }
function openArena(id, opt){
  if (arena || story) return; opt = opt || {}; closeSheet(); $("toast").classList.remove("on");
  const F0 = debtForecast(), open = debtAccs().filter(a => !a.closed && !a.deleted), won = debtAccs().filter(a => a.closed && !a.deleted), infos = open.map(a => bossInfo(a.id, F0)).filter(Boolean).sort((a, b) => (a.dead ? 1 : 0) - (b.dead ? 1 : 0) || a.owed - b.owed).concat(won.map(a => bossInfo(a.id, F0)).filter(Boolean)); if (!infos.length) return;
  if (!infos.some(I => I.a.id === id)) id = infos[0].a.id;
  const still = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches), ov = document.createElement("div"), metas = [...document.querySelectorAll('meta[name="theme-color"]')].map(m => [m, m.content]);
  ov.className = "ar" + (still ? " still" : ""); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", L("Арена боргів")); ov.setAttribute("data-noi18n", ""); ov.tabIndex = -1;
  ov.innerHTML = '<div class="ar-in"><div class="ar-top"><div><small>' + L("Арена боргів") + '</small><b class="num">' + LT("ще {x}", { x: eur0(infos.reduce((s, I) => s + I.owed, 0)) }) + '</b></div><button type="button" data-close aria-label="' + esc(L("Закрити")) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></div>' +
    '<div class="ar-nm" aria-live="polite"></div><div class="ar-st"><canvas></canvas><div class="ar-say" hidden></div><div class="ar-dmg num" aria-hidden="true"></div></div><div class="ar-p"></div><div class="ar-r ar-ml">' + (infos.length > 1 ? infos.map(arBtn).join("") : "") + '</div></div><div class="ar-fl" aria-hidden="true"></div>';
  document.body.appendChild(ov); document.documentElement.classList.add("sheet-open");
  const el = s => ov.querySelector(s), cv = el(".ar-st canvas"), say = el(".ar-say"), dmg = el(".ar-dmg"), fl = el(".ar-fl"), g = cv.getContext("2d"); let W = 0, H = 0, R = 0, cx = 0, cy = 0, I = null, sim = bossSim(), hpv = 1, hurt = 0, talk = 0, blinkAt = 1.5, look = [0, 0], want = [0, 0], shake = 0, flash = 0, ring = null, shot = null, parts = [], t0 = performance.now(), last = t0, raf = 0, dead = false, slide = 0, grow = 1, fall = 0, sayT = 0, sayN = Math.floor(Math.random() * 3), pokeN = 0, busy = false, G = null, hitMode = null, tms = [];
  let qual = Math.min(3, window.devicePixelRatio || 1), ema = .016, nf = 0; const later = (f, ms) => { const x = setTimeout(() => { if (!dead) f(); }, ms); tms.push(x); return x; };
  const size = () => { const dpr = qual; W = cv.clientWidth || 320; H = cv.clientHeight || 260; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); R = Math.min(W * .285, H * .335); cx = W / 2; cy = H * .55; };
  const speak = (ev, ms) => { say.textContent = bossSay(I, ev, ev === "poke" ? pokeN++ : sayN++); say.hidden = false; say.classList.remove("on"); void say.offsetWidth; say.classList.add("on"); talk = still ? 0 : 1.1; clearTimeout(sayT); sayT = later(() => { say.classList.remove("on"); say.hidden = true; }, ms || 3600); };
  const burst = (n, x, y, f, stars) => { for (let i = 0; i < n; i++){ const a = -Math.PI / 2 + (Math.random() - .5) * 2.7, v = (.5 + Math.random()) * f; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - f * .25, r: stars && i % 3 === 0 ? 0 : 5 + Math.random() * 5.5, s: Math.random() * 6, vs: 6 + Math.random() * 9, l: 1.5 + Math.random() * .6, c: ["#fff", "#ffe27a", "#ff7ab8", "#7fe7ff"][i % 4] }); } };
  const bar = (v, ghost) => { const h = el(".ar-hpv"), gh = el(".ar-gh"); if (!h) return; h.style.width = "calc((100% - 8px)*" + Math.max(0, Math.min(1, v)).toFixed(4) + ")"; if (gh) ghost ? later(() => { gh.style.width = h.style.width; }, 520) : (gh.style.width = h.style.width); };
  const paintHead = (owed, hits) => { el(".ar-nm").innerHTML = '<h2>' + esc(L(BOSS[I.bi].n)) + '</h2><p>' + esc(I.a.name) + '</p><div class="ar-bar" role="img" aria-label="' + esc(LT("Лишилося {x} із {y}", { x: eur(owed), y: eur(I.full) })) + '"><i class="ar-gh"></i><i class="ar-hpv"></i><span class="ar-tk"></span></div><div class="ar-hl"><b class="num">' + (I.a.needsCheck ? "?" : eur(owed)) + '</b><span class="num">' + LT("із {x}", { x: eur(I.full) }) + '</span></div>'; ticks(hits); };
  const ticks = n => { const b = el(".ar-tk"); if (b) b.innerHTML = n > 1 && n <= 24 && I.hp > 0 ? Array.from({ length: n - 1 }, (_, i) => '<i style="left:' + ((i + 1) / n * I.owed / I.full * 100).toFixed(2) + '%"></i>').join("") : ""; };
  const mLab = m => capMonth(m) + " " + m.slice(0, 4);
  const panel = () => {
    const box = el(".ar-p"); if (!hitMode){ box.style.minHeight = ""; box.classList.remove("mid"); } if (hitMode){ box.innerHTML = '<p class="ar-t">' + hitMode + '</p><button type="button" class="btn wide" data-done>' + L("Готово") + '</button><div class="ar-ls"><button type="button" class="linkbtn" data-undo>' + L("Скасувати платіж") + '</button><button type="button" class="linkbtn" data-off>' + L("Не показувати бій") + '</button></div>'; return; }
    if (I.dead){ const st = debtStats(I.a.id); box.innerHTML = '<div class="ar-s"><div><b class="num">' + eur0(st.paid) + '</b><small>' + L("сплачено") + '</small></div><div><b class="num">' + st.n + '</b><small>' + plL(st.n, "удар", "удари", "ударів") + '</small></div></div><p class="ar-t">🏆 ' + (I.a.closedAt ? LT("Переможено {d}", { d: dayLabel(I.a.closedAt).split(",")[0] + (I.a.closedAt.slice(0, 4) === todayStr().slice(0, 4) ? " " + I.a.closedAt.slice(0, 4) : "") }) : L("Переможено")) + '</p>'; return; }
    const auto = debtSched(I.a.id), base = I.plan ? I.plan.amt : 0, slim = !I.snow && !I.a.needsCheck && I.owed >= 1500, stp = I.owed > 60000 ? 1000 : 500, lo = Math.min(stp * 2, I.owed), top = Math.ceil(I.owed / stp) * stp; let v = base && base <= I.owed ? base : Math.max(lo, Math.ceil(I.owed / 6 / stp) * stp);
    box.innerHTML = '<div class="ar-s"><div><b class="num" id="arN"></b><small>' + L("до перемоги") + '</small></div><div><b id="arM"></b><small>' + L("останній удар") + '</small></div>' + (I.run > 1 ? '<div><b class="num">🔥 ' + I.run + '</b><small>' + plL(I.run, "місяць поспіль", "місяці поспіль", "місяців поспіль") + '</small></div>' : "") + '</div>' +
      (slim ? '<label class="ar-l"><span>' + L("Сила удару") + '</span><b class="num" id="arV"></b><input type="range" id="arR" min="' + lo + '" max="' + top + '" step="' + stp + '" value="' + v + '" aria-label="' + esc(L("Сила удару")) + '"></label><p class="ar-t" id="arT"></p>' : I.snow ? '<p class="ar-t">' + L("Силу удару розподіляє ваш план погашення.") + '</p>' : "") +
      '<div class="ar-bs"><button type="button" class="btn wide" data-hit>⚔️ ' + L("Вдарити") + '<small>' + L("записати платіж") + '</small></button><button type="button" class="btn sec" id="arS" hidden>' + L("Зробити планом") + '</button></div>';
    const show = () => { const same = base && v === base, from = I.plan ? I.plan.from : curMonth(), pl = same ? I.plan : { amt: v, from: from > curMonth() ? from : curMonth(), first: I.plan && I.plan.first != null ? Math.max(0, v - (base - I.plan.first)) : v }, rows = I.snow ? null : planRows(I.owed, pl), n = I.snow || same ? I.hits : rows.length, end = I.snow || same ? I.end : rows.length ? rows[rows.length - 1].m : null;
      el("#arN").textContent = I.snow || slim || base ? hitsTxt(n) : "—"; el("#arM").textContent = end && (slim || base || I.snow) ? mLab(end) : "—"; if (!slim) return; el("#arV").textContent = eur(v); const r = el("#arR"); r.style.setProperty("--r", ((Math.max(lo, v) - lo) / Math.max(1, top - lo)).toFixed(4));
      const df = same || !I.end || !end ? 0 : monthDiff(end, I.end); el("#arT").textContent = same ? L("Це ваш план. Потягніть, щоб ударити сильніше.") : !base ? L("Плану ще немає: виберіть силу удару.") : df > 0 ? LT("Перемога на {n} раніше.", { n: df + " " + plL(df, "місяць", "місяці", "місяців") }) : df < 0 ? LT("Перемога на {n} пізніше.", { n: -df + " " + plL(-df, "місяць", "місяці", "місяців") }) : L("Місяць той самий, але останній удар менший."); el("#arS").hidden = !!same; ticks(n); };
    if (slim){ const r = el("#arR"); r.oninput = () => { v = Math.min(I.owed, +r.value); if (base && Math.abs(v - base) < stp * .75) v = base; show(); }; r.onchange = () => { haptic(); if (!still) sim.poke(Math.PI / 2, 1.2, .8); };
      el("#arS").onclick = () => { const c = catById(I.a.payCat), from = c.target && c.target.from; c.target = { type:"monthly", amt:v }; if (from > curMonth()) c.target.from = from; if (auto && auto.freq === "monthly") auto.amt = -v; replanCat(c.id); markDirty("meta"); note(LT("План погашення «{n}»: {x}/міс", { n: I.a.name, x: eur(v) })); haptic(); refresh(); I = bossInfo(I.a.id); panel(); paintHead(I.owed, I.hits); bar(I.hp); toast("План збережено"); }; }
    show();
  };
  const show = (nid, dir) => {
    I = bossInfo(nid); arena.id = nid; const B = BOSS[I.bi]; sim = bossSim(); hurt = 0; grow = 1; fall = I.dead ? 1 : 0; parts = []; hpv = I.hp; hitMode = null; slide = still ? 0 : dir || 0; say.hidden = true;
    ov.style.setProperty("--b1", B.bg[0]); ov.style.setProperty("--b2", B.bg[1]); ov.style.setProperty("--c", B.c[1]); ov.style.setProperty("--cl", B.c[0]); metas.forEach(([m]) => { m.content = B.bg[0]; });
    ov.querySelectorAll(".ar-ml .ar-m").forEach(b => { const on = b.dataset.id === nid; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); if (on && b.scrollIntoView) try { b.parentNode.scrollTo({ left: b.offsetLeft - b.parentNode.clientWidth / 2 + b.offsetWidth / 2, behavior: still ? "auto" : "smooth" }); } catch(_){} });
    paintHead(I.owed, I.hits); panel(); size(); bar(I.hp);
  };
  const move = k => { if (busy || infos.length < 2) return; const i = infos.findIndex(x => x.a.id === I.a.id), j = (i + k + infos.length) % infos.length; haptic(); show(infos[j].a.id, k > 0 ? 1 : -1); later(() => speak(), 420); };
  const strike = (amt, was) => {                // удар: монета летить у боса, черево пустіє
    busy = true; const f0 = Math.min(1, was / I.full), kill = I.owed <= 0; I = Object.assign({}, I, { dead: false }); hpv = f0; paintHead(was, 0); bar(f0); el(".ar-tk").innerHTML = ""; box0(L("Платіж записано. Дивіться!"));
    const land = () => { const mx = cx, my = cy + R * .35; flash = 1; shake = 1; hurt = 1; ring = { x: mx, y: my, r: R * .2, a: 1 }; if (!still){ sim.poke(Math.PI / 2, 9, .7); sim.vsq -= 9; sim.vy -= 7; sim.vr += (Math.random() < .5 ? -1 : 1) * 3.2; } burst(kill ? 26 : Math.round(8 + 16 * Math.min(1, amt / Math.max(1, was))), mx, my, 330, true); haptic(); later(haptic, 90);
      hpv = I.owed / I.full; bar(hpv, true); dmg.textContent = "−" + eur(amt); dmg.classList.remove("on"); void dmg.offsetWidth; dmg.classList.add("on"); const hl = el(".ar-hl b"); if (hl) hl.textContent = eur(I.owed); later(() => { hurt = 0; if (!kill) speak("hit", 2600); }, 900);
      if (kill) later(() => { let k = 0; const puff = () => { grow = 1 + .05 * ++k; shake = .5; if (k < 6) later(puff, 95); else { flash = 1.6; shake = 1.4; burst(70, cx, cy, 520, true); grow = 1; I = Object.assign({}, I, { dead: true }); fall = 0; sim.vsq -= 10; sim.vr += 5; haptic(); later(haptic, 120); later(haptic, 260); box0("🏆 " + L("Боса переможено!")); later(() => { close(true); celebrate(I.a.id); }, 1700); } }; puff(); }, 1100);
      else later(() => { busy = false; I = bossInfo(I.a.id); hitMode = I.hits ? LT("−{x}. Ще {n} до перемоги.", { x: eur(amt), n: hitsTxt(I.hits) }) : LT("−{x}. Лишилося {y}.", { x: eur(amt), y: eur(I.owed) }); panel(); ticks(I.hits); }, 1250); };
    if (still){ later(land, 300); return; } later(() => { shot = { t: 0 }; shot.end = land; }, 620);
  };
  const box0 = s => { const b = el(".ar-p"); b.style.minHeight = "152px"; b.classList.add("mid"); b.innerHTML = '<p class="ar-t big">' + s + '</p>'; };
  const frame = now => {                       // повільний телефон: якщо кадри тягнуться, малюємо з меншою роздільністю, зате плавно
    raf = 0; if (dead) return; if (cv.clientWidth !== W || cv.clientHeight !== H) size(); const dt = Math.min(.05, (now - last) / 1000), t = (now - t0) / 1000; last = now; ema += (dt - ema) * .08; if (++nf > 45 && ema > .024 && qual > 1.5){ qual = qual > 2 ? 2 : 1.5; nf = 0; ema = .016; size(); } if (!still) sim.step(dt); slide *= Math.pow(.0009, dt); if (Math.abs(slide) < .004) slide = 0; talk = Math.max(0, talk - dt); flash = Math.max(0, flash - dt * 3.4); shake = Math.max(0, shake - dt * 2.6);
    if (!G){ const w = Math.floor(t / 2.6); want = [Math.sin(w * 2.7) * .7, Math.cos(w * 1.9) * .45]; } look[0] += (want[0] - look[0]) * Math.min(1, dt * 7); look[1] += (want[1] - look[1]) * Math.min(1, dt * 7); let bl = 0; if (t > blinkAt){ const f = (t - blinkAt) / .2; bl = f < 1 ? Math.sin(f * Math.PI) : 0; if (f >= 1) blinkAt = t + 1.6 + Math.random() * 3; }
    g.clearRect(0, 0, W, H); g.save(); if (shake) g.translate((Math.random() - .5) * 13 * shake, (Math.random() - .5) * 11 * shake);
    const B = BOSS[I.bi], x0 = cx + slide * W * .9, fy = cy + R * 1.02; let q0 = g.createRadialGradient(cx, cy - R * .1, R * .2, cx, cy - R * .1, Math.min(W * .5, H * .52)); q0.addColorStop(0, "rgba(255,255,255,.17)"); q0.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q0; g.fillRect(-20, -20, W + 40, H + 40);
    if (!still) for (let i = 0; i < 16; i++){ const f = (t * (.035 + (i % 5) * .012) + i * .618) % 1, x = ((i * 97.3) % W) + Math.sin(t * .7 + i) * 8; g.globalAlpha = .34 * Math.sin(f * Math.PI); g.fillStyle = B.c[0]; g.beginPath(); g.arc(x, H * (1 - f), 1.2 + (i % 3) * .8, 0, B_TAU); g.fill(); } g.globalAlpha = 1;
    q0 = g.createRadialGradient(x0, fy, 1, x0, fy, R * 1.25); q0.addColorStop(0, "rgba(0,0,0,.55)"); q0.addColorStop(1, "rgba(0,0,0,0)"); g.save(); g.translate(0, fy); g.scale(1, .2); g.translate(0, -fy); g.fillStyle = q0; g.beginPath(); g.arc(x0, fy, R * 1.25, 0, B_TAU); g.fill(); g.restore();
    g.save(); g.translate(x0 + sim.x * R, cy + sim.y * R); if (I.dead && fall < 1) fall = Math.min(1, fall + dt * 1.9); if (I.dead){ const f = still ? 1 : 1 - Math.pow(1 - fall, 3); g.translate(0, f * R * .16); g.rotate(f * .3); g.scale(1 + f * .05, 1 - f * .1); } g.rotate(sim.r * .3); g.scale(grow, grow); bossDraw(g, I.bi, R, { t, sim, hp: hpv, hurt, dead: I.dead, look, blink: bl, talk }); g.restore();
    if (shot){ shot.t += dt / .46; const f = Math.min(1, shot.t), e = f * f * (3 - 2 * f), x = cx + Math.sin(f * Math.PI) * W * .2 * -1, y = H + 40 + (cy + R * .35 - H - 40) * e, r = 34 - 10 * f; for (let i = 3; i > 0; i--){ g.globalAlpha = .12 * i; bossCoin(g, x + i * 3, y + i * 13 * (1 - f * .5), r * (1 - i * .14), t * 14); } g.globalAlpha = 1; bossCoin(g, x, y, r, t * 14); if (f >= 1){ const en = shot.end; shot = null; en(); } }
    if (ring){ ring.r += dt * R * 5; ring.a -= dt * 2.6; if (ring.a <= 0) ring = null; else { g.strokeStyle = "rgba(255,255,255," + (ring.a * .8).toFixed(3) + ")"; g.lineWidth = 7 * ring.a; g.beginPath(); g.arc(ring.x, ring.y, ring.r, 0, B_TAU); g.stroke(); } }
    parts = parts.filter(p => (p.l -= dt) > 0); parts.forEach(p => { p.vy += 980 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.s += p.vs * dt; if (p.y > H - 8 && p.vy > 0){ p.y = H - 8; p.vy *= -.42; p.vx *= .7; } g.globalAlpha = Math.min(1, p.l * 2.4); if (p.r) bossCoin(g, p.x, p.y, p.r, p.s); else { g.save(); g.translate(p.x, p.y); g.rotate(p.s); g.fillStyle = p.c; g.beginPath(); for (let i = 0; i < 8; i++){ const a = i * Math.PI / 4, r = i % 2 ? 2.6 : 7.5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.restore(); } }); g.globalAlpha = 1;
    g.restore(); fl.style.opacity = flash ? Math.min(.72, flash * .5).toFixed(3) : 0;
    if (!still || shot || parts.length || flash || ring || hurt || slide) raf = requestAnimationFrame(frame);
  }; const kick = () => { if (!raf && !dead){ last = performance.now(); raf = requestAnimationFrame(frame); } };
  const close = quiet => { if (!arena) return; arena = null; dead = true; cancelAnimationFrame(raf); tms.forEach(clearTimeout); document.removeEventListener("keydown", keys, true); window.removeEventListener("resize", onR); metas.forEach(([m, v]) => { m.content = v; }); document.documentElement.classList.remove("sheet-open"); const end = () => { ov.remove(); if (!quiet) refresh(); }; if (still || !ov.animate) return end(); ov.animate([{ transform: ov.style.transform || "none", opacity: 1 }, { transform: "translateY(30%) scale(.88)", opacity: 0 }], { duration: 230, easing: "ease-in" }).onfinish = end; };
  const keys = e => { if (e.key === "Escape") close(); else if (e.key === "ArrowRight" && e.target.type !== "range") move(1); else if (e.key === "ArrowLeft" && e.target.type !== "range") move(-1); else return; e.preventDefault(); e.stopPropagation(); }, onR = () => { size(); kick(); };
  document.addEventListener("keydown", keys, true); window.addEventListener("resize", onR);
  ov.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.hasAttribute("data-close") || b.hasAttribute("data-done")) return close(); if (b.hasAttribute("data-undo")){ close(true); return undoLast(); } if (b.hasAttribute("data-off")){ S.meta.fightOff = true; markDirty("meta"); note(L("Бій після платежу вимкнено")); close(); return toast("Вимкнено. Арена лишається у «Звітах» → «Борги»"); }
    if (b.classList.contains("ar-m")){ e.stopPropagation(); if (!busy && b.dataset.id !== I.a.id){ const i = infos.findIndex(x => x.a.id === I.a.id), j = infos.findIndex(x => x.a.id === b.dataset.id); haptic(); show(b.dataset.id, j > i ? 1 : -1); later(() => speak(), 420); } return; }
    if (b.hasAttribute("data-hit")){ const x = I.a.id; if (S.meta.fightOff){ delete S.meta.fightOff; markDirty("meta"); } close(); setTimeout(() => payDebt(x), still ? 0 : 240); } });
  // палець: торкнутися чи потягнути боса; збоку — перегорнути, униз — закрити
  ov.addEventListener("pointerdown", e => { if (G || e.target.closest("button,input,label,.ar-ml")) return; const b = cv.getBoundingClientRect(), x = e.clientX - b.left - cx, y = e.clientY - b.top - cy, on = Math.hypot(x, y) < R * 1.12; G = { id: e.pointerId, x: e.clientX, y: e.clientY, bx: x / R, by: y / R, on, t: Date.now(), m: "" }; if (on && !busy){ if (!still){ sim.poke(Math.atan2(y, x), 3.4, .42); sim.vsq += .8; } haptic(); } try { ov.setPointerCapture(e.pointerId); } catch(_){} kick(); });
  ov.addEventListener("pointermove", e => { if (!G || e.pointerId !== G.id) return; const dx = e.clientX - G.x, dy = e.clientY - G.y, b = cv.getBoundingClientRect(); want = [Math.max(-1, Math.min(1, (e.clientX - b.left - cx) / R)), Math.max(-1, Math.min(1, (e.clientY - b.top - cy) / R))]; if (!G.m && Math.hypot(dx, dy) > 9) G.m = G.on ? "pull" : dy > Math.abs(dx) ? "down" : "side";
    if (G.m === "pull" && !still){ sim.px = Math.max(-.55, Math.min(.55, dx / R * .55)); sim.py = Math.max(-.4, Math.min(.4, dy / R * .5)); sim.vsq += (-dy / R * .5 - sim.sq) * .6; } else if (G.m === "down"){ const k = Math.max(0, dy); ov.style.transform = "translateY(" + k * .6 + "px) scale(" + (1 - Math.min(.12, k / 2600)) + ")"; ov.style.borderRadius = Math.min(38, k / 3) + "px"; } });
  const up = e => { if (!G || e.pointerId !== G.id) return; const q1 = G, dx = e.clientX - q1.x, dy = e.clientY - q1.y, fast = Date.now() - q1.t < 380; G = null; sim.px = sim.py = 0; if (q1.m === "down" && dy > 110 && e.type === "pointerup") return close(); ov.style.transform = ""; ov.style.borderRadius = ""; if (e.type !== "pointerup") return; if (Math.abs(dx) > (q1.on ? 80 : 46) && Math.abs(dx) > Math.abs(dy) * 1.6 && (fast || !q1.on)) return move(dx < 0 ? 1 : -1); if (q1.on && !busy && !hitMode && (q1.m || fast)) speak(I.dead ? "" : "poke", 2300); };
  ov.addEventListener("pointerup", up); ov.addEventListener("pointercancel", up); ov.addEventListener("contextmenu", e => e.preventDefault());
  arena = { id, ov, close, move, show, strike, info: () => I, sim: () => sim, state: () => ({ busy, hpv, hurt, parts: parts.length, hitMode, W, H, R, cx, cy }) };
  show(id, 0); miniBoss(ov); ov.focus({ preventScroll: true }); if (!still){ sim.y = -2.6; sim.vsq = 0; later(() => { sim.vsq -= 5; haptic(); }, 210); } kick();
  if (opt.hit) strike(opt.hit, I.owed + opt.hit); else later(() => speak(), 700);
}
let payoffPrev = null;
function payoffWatch(){                    // борг щойно став 0 € → привітання (не при першому завантаженні)
  const cur = {}; S.meta.accounts.forEach(a => { if (!a.closed && a.payCat && catById(a.payCat)) cur[a.id] = accBalance(a.id); });
  const prev = payoffPrev; payoffPrev = cur; if (!prev) return;
  const hit = Object.keys(cur).find(id => prev[id] != null && prev[id] < 0 && cur[id] >= 0 && accBalance(id, true) >= 0);
  if (hit && !(arenaQ && arenaQ.id === hit) && (!navigator.webdriver || window.__celeTest)) setTimeout(() => celebrate(hit), 350);          // на арені привітання — після удару
}
function confirmSheet(text, okLabel, fn){
  openSheet("Підтвердження", '<p>' + esc(text) + '</p><div class="row"><button class="btn sec" data-x>Скасувати</button><button class="btn danger" id="cOk">' + esc(okLabel) + '</button></div>',
    el => el.querySelector("#cOk").onclick = () => { closeSheet(); fn(); });
}
const q = (el, s) => el.querySelector(s);
function segBind(el, onChange){ el.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; [...el.children].forEach(x => x.classList.toggle("on", x === b)); onChange(b.dataset.v); }); }
function catOptions(sel, withRta){
  let h = withRta ? '<option value="rta"' + (sel === "rta" ? " selected" : "") + '>💰 Готово до розподілу</option>' : '<option value="">— виберіть категорію —</option>';
  S.meta.groups.forEach(g => {
    const cs = g.cats.filter(c => !c.hidden || c.id === sel); if (!cs.length) return;
    h += '<optgroup label="' + esc(g.name) + '">' + cs.map(c => '<option value="' + c.id + '"' + (c.id === sel ? " selected" : "") + '>' + esc(c.name) + '</option>').join("") + '</optgroup>';
  });
  return h;
}
function accOptions(sel, filter){ return S.meta.accounts.filter(a => (!a.closed && (!filter || filter(a))) || a.id === sel).map(a => '<option value="' + a.id + '"' + (a.id === sel ? " selected" : "") + '>' + esc(a.name) + (accCur(a.id) ? " · " + CUR[a.cur] : "") + '</option>').join(""); }

/* ---------- Transaktion erfassen/bearbeiten ---------- */
/* Чи сплачено борг цього місяця (переказ на рахунок боргу в поточному місяці) */
function debtMonthStatus(a, d, P){
  if (!d || d.owed <= 0) return { cls:"ok", txt:"Боргу немає ✓" };
  const m = curMonth(), mn = capMonth(m), paid = ((P || {})[a.payCat] || {}).paid || 0, amt = d.plan ? d.plan.amt : 0, s = debtSched(a.id);
  if (amt && paid >= amt - 1) return { cls:"ok", txt:"✓ " + mn + " сплачено", full:"✓ " + mn + " сплачено · " + eur(paid) };
  if (paid > 0) return { cls:"warn", txt: mn + ": сплачено " + eur(paid) + (amt ? " · ще " + eur(amt - paid) : "") };
  if (s && s.next.slice(0, 7) > m) return { cls:"", txt:"Наступний платіж " + shortDate(s.next) + " · автоплатіж" };
  if (!amt) return null;
  if (d.plan.from > m) return { cls:"", txt:"Перший платіж — " + monthLabel(d.plan.from), full:"Перший платіж — " + monthLabel(d.plan.from) + " · " + eur(amt) };
  const last = allTx().filter(t => t.to === a.id && !t.sys && !t.hist && t.amt < 0 && t.date < m + "-01").sort((x, y) => x.date < y.date ? 1 : -1)[0];
  const due = s && s.next.slice(0, 7) === m ? s.next : last ? m + "-" + String(Math.min(+last.date.slice(8, 10), daysIn(m))).padStart(2, "0") : null;
  return { cls: due && due < todayStr() ? "warn" : "", txt: mn + ": до сплати " + eur(amt) + (due ? (s ? " · автоплатіж " : " · зазвичай ") + shortDate(due) : "") };
}
/* Картка кредиту, як у цілей: скільки залишилось, прогрес, коли закриється, «якщо платити інакше» */
function debtSheet(id){
  const a = accById(id); if (!a || !a.payCat || !catById(a.payCat)) return accSheet(id);
  const F = debtForecast(), j = F ? F.debts.findIndex(x => x.a.id === id) : -1, d = j >= 0 ? F.debts[j] : null;
  if (!d) return accSheet(id);
  const cat = catById(a.payCat), auto = debtSched(id), owed = d.owed, base = d.plan, rows = base && owed > 0 ? planRows(owed, base) : [];
  const pct = Math.round(d.prog * 100), lim = a.limit || 0, paidNow = (compute(curMonth()).per[a.payCat] || {}).paid || 0;
  const last = rows.length ? rows[rows.length - 1].m : null, endTxt = last ? MSHORT[+last.slice(5, 7) - 1] + " " + last.slice(0, 4) : "—";
  const suggest = base ? base.amt : Math.max(1000, Math.ceil(owed / 12 / 100) * 100);
  openSheet(a.name, `
    <div class="card" style="text-align:center"><div class="muted" style="font-size:12.5px">${owed > 0 ? "Залишилось сплатити" : "Борг погашено ✓"}</div><div class="big num">${eur(owed)}</div>
      <div class="pb" style="margin:10px 0 6px"><i style="width:${pct}%"></i></div><div class="muted" style="font-size:13px">Сплачено ${eur(d.paid)} · ${pct} %</div>
      ${(st => st && owed > 0 ? '<div class="dps-c ' + st.cls + '">' + (st.full || st.txt) + '</div>' : "")(debtMonthStatus(a, d, compute(curMonth()).per))}
      ${lim ? '<div class="muted" style="font-size:13px;margin-top:4px">Кредитний ліміт ' + eur(lim) + ' · вільно ' + eur(Math.max(0, lim - owed)) + (owed > lim ? ' · <b style="color:var(--neg-t,var(--neg))">перевищено на ' + eur(owed - lim) + '</b>' : "") + '</div>' : ""}</div>
    ${a.needsCheck ? '<div class="info" style="margin-bottom:12px">Суму боргу ще не звірено. Натисніть «⚙ Звірити борг» унизу й введіть суму з додатка ' + esc(a.name) + '.</div>' : ""}
    ${owed > 0 && !a.closed ? (I => '<button type="button" class="ar-chip" id="dBoss" data-noi18n style="--b1:' + BOSS[I.bi].bg[0] + ';--b2:' + BOSS[I.bi].bg[1] + '"><canvas data-boss="' + id + '" aria-hidden="true"></canvas><span><b>' + esc(L(BOSS[I.bi].n)) + '</b><small>⚔️ ' + (I.hits ? LT("Ще {n} до перемоги", { n: hitsTxt(I.hits) }) : L("Арена боргів")) + '</small></span><span class="chev">' + IC.chev + '</span></button>')(bossInfo(id, F)) : ""}
    <div class="stats"><div><small>Платіж</small>${base ? eur(base.amt) : "—"}</div><div><small>Платежів</small>${rows.length || "—"}</div><div><small>Останній</small>${endTxt}</div></div>
    <div class="muted" style="font-size:13px;margin:-2px 4px 12px">${(x => x && x.end ? LT("За вашим планом закриється в {m}.", { m: MONTHS_LOC[+x.end.slice(5, 7) - 1] + " " + x.end.slice(0, 4) }) : !owed ? "" : !base ? "Плану погашення ще немає: виберіть суму нижче й збережіть її як план." : last ? "Закриєте " + inMonths(last) + (auto ? " · автоплатіж" : "") + (base.first === 0 ? " · цього місяця вже сплачено" : "") : "")(snowOn() && owed > 0 ? payPlan(S.meta.snow.total, S.meta.snow.order).ds.find(x => x.a.id === id) : null)}</div>
    ${(L2 => L2.length ? '<h3 class="lh">Останні платежі</h3><div class="list">' + L2.map(t => '<div class="row-i" data-act="editTx" data-id="' + t.id + '">' + avatar("✓", "#34c759") + '<div class="m"><div class="t">' + dayLabel(t.date) + '</div><div class="st">' + esc((accById(t.acc) || {}).name || "") + '</div></div><div class="r"><div class="v num">' + eur(-t.amt) + '</div></div></div>').join("") + '</div>' : "")(allTx().filter(t => t.to === id && !t.sys && !t.hist && t.amt < 0 && t.date <= todayStr()).sort((x, y) => x.date < y.date ? 1 : -1).slice(0, 6))}
    ${rows.length > 1 ? '<div class="card vzc"><h3>Як зменшуватиметься борг</h3><div id="dChart"></div></div>' : ""}
    ${owed > 0 ? '<div class="card vzc"><h3>Якщо платити інакше</h3><div class="f" style="margin:0"><label>Платити на місяць, €</label><input type="text" id="dAmt" inputmode="decimal" value="' + amtStr(suggest) + '"></div><div id="dRes" class="info" style="margin:8px 0 0"></div>' + (auto ? "" : '<div class="f" style="margin:8px 0 0"><label for="dFrom">Перший платіж</label><select id="dFrom">' + [0, 1, 2, 3, 4, 5, 6].map(k => addMonth(curMonth(), k)).map(m => '<option value="' + m + '"' + (m === (base && base.from > curMonth() ? base.from : curMonth()) ? " selected" : "") + '>' + monthLabel(m) + (m === curMonth() ? " " + L("(цей місяць)") : "") + '</option>').join("") + '</select></div>') + '<button class="btn sec wide" id="dSave" style="margin-top:10px">Зробити це планом погашення</button></div>' : ""}
    ${rows.length ? '<div class="card vzc"><h3>Графік платежів</h3>' + vzTable(["Місяць", "Платіж", "Залишок"], rows.slice(0, 36).map(r => [monthLabel(r.m), eur(r.pay), eur(r.left)])) + '</div>' : ""}
    ${!a.closed && owed > 0 ? '<button class="btn wide" id="dPay" style="margin-bottom:8px">Записати платіж</button>' : ""}
    <div class="row" style="margin-bottom:8px"><button class="btn sec" id="dAuto">🔁 ${auto ? "Автоплатіж" : "Автоплатіж: увімкнути"}</button><button class="btn sec" id="dTx">☰ Операції</button></div>
    <button class="btn sec wide" id="dAcc">⚙ Звірити борг, ліміт, назва</button>
    <button class="btn sec wide" id="dSnow" style="margin-top:8px">🎯 Як швидше закрити всі борги</button>`, el => {
    miniBoss(el); if (q(el, "#dBoss")) q(el, "#dBoss").onclick = () => openArena(id);
    const box = q(el, "#dChart");
    if (box){
      const hist = F.series.slice(0, F.nowIdx + 1).map(p => ({ m:p.m, v:p.parts[j], fc:false, parts:[p.parts[j]] }));
      const G = { series: hist.concat(rows.filter(r => r.m > hist[hist.length - 1].m).map(r => ({ m:r.m, v:r.left, fc:true, parts:[r.left] }))), nowIdx: hist.length - 1, debts:[d], hasPlan:true };
      const ch = debtChart(G, Math.max(220, Math.floor(box.clientWidth)));
      box.innerHTML = ch.legend + vzBox("debt", ch.svg); vzBind(box);
    }
    const calc = () => {
      const v = parseAmt(q(el, "#dAmt").value), res = q(el, "#dRes");
      if (isNaN(v) || v <= 0){ res.textContent = "Введіть суму"; return; }
      const fr = q(el, "#dFrom") ? q(el, "#dFrom").value : curMonth();
      const r = planRows(owed, base && base.auto ? { amt:v, from:base.from } : fr > curMonth() ? { amt:v, from:fr } : { amt:v, from:curMonth(), first:Math.max(0, v - paidNow) });
      if (!r.length || r.length >= 240){ res.textContent = "Такою сумою борг не закрити"; return; }
      const m = r[r.length - 1].m, diff = rows.length ? monthDiff(m, last) : 0;
      res.textContent = "Останній платіж: " + MONTHS[+m.slice(5, 7) - 1] + " " + m.slice(0, 4) + " (" + r.length + " " + plural(r.length, "платіж", "платежі", "платежів") + ")" +
        (diff > 0 ? " · на " + diff + " міс. раніше" : diff < 0 ? " · на " + (-diff) + " міс. пізніше" : rows.length ? " · як зараз" : "");
    };
    if (q(el, "#dAmt")){
      q(el, "#dAmt").addEventListener("input", calc); if (q(el, "#dFrom")) q(el, "#dFrom").onchange = calc; calc();
      q(el, "#dSave").onclick = () => {
        const v = parseAmt(q(el, "#dAmt").value); if (isNaN(v) || v <= 0) return toast("Введіть суму");
        const fr = q(el, "#dFrom") ? q(el, "#dFrom").value : "";
        cat.target = { type:"monthly", amt:v }; if (fr > curMonth()) cat.target.from = fr; replanCat(cat.id);
        if (auto && auto.freq === "monthly") auto.amt = -v;
        markDirty("meta"); note("План погашення «" + a.name + "»: " + eur(v) + "/міс" + (fr > curMonth() ? " з " + monthLabel(fr) : "")); closeSheet(); refresh(); toast("План збережено"); debtSheet(id);
      };
    }
    if (q(el, "#dPay")) q(el, "#dPay").onclick = () => payDebt(id);
    q(el, "#dAuto").onclick = () => auto ? txSheet(null, null, auto.id) : payDebt(id, "monthly");
    q(el, "#dTx").onclick = () => { closeSheet(); txClear(); S.accFilter = id; S.tab = "tx"; refresh(); };
    q(el, "#dAcc").onclick = () => accSheet(id);
    q(el, "#dSnow").onclick = () => { closeSheet(); S.repT = "debt"; S.tab = "rep"; refresh(); window.scrollTo(0, 0); };
  });
}
function sysTxSheet(t){          // Anfangsschuld / Schuldenkorrektur: nur Betrag und Datum
  const start = t.sys === "start";
  openSheet(start ? "Початковий борг" : "Коригування боргу", `
    <div class="f"><label>${start ? "Сума боргу, €" : "Зміна боргу, € (з мінусом: борг зменшився)"}</label><input class="amtin num" id="yAmt" type="text" inputmode="${start ? "decimal" : "text"}" value="${amtStr(-t.amt)}"></div>
    <div class="f"><label>Дата</label><input type="date" id="yDate" value="${t.date}"></div>
    <button class="btn wide" id="ySave">Зберегти</button>
    <button class="btn danger wide" style="margin-top:8px" id="yDel">Видалити</button>`, el => {
    q(el,"#ySave").onclick = () => {
      const a = parseAmt(q(el,"#yAmt").value); if (isNaN(a) || !a) return toast("Введіть суму");
      t.amt = -a; t.date = q(el,"#yDate").value || t.date; putTx(t); note("Змінено: " + (start ? "початковий борг " : "коригування боргу ") + eur(a)); closeSheet(); refresh(); toast("Збережено");
    };
    q(el,"#yDel").onclick = () => confirmSheet("Видалити цей запис?", "Видалити", () => { delTx(t.id); refresh(); toast("Видалено"); });
  });
}
function txSheet(id, preset, schedId){
  const openAccs = S.meta.accounts.filter(a => !a.closed);
  if (!openAccs.length){ toast("Спочатку додайте рахунок"); S.tab = "acc"; refresh(); return addAccSheet(); }
  const sc = schedId ? S.meta.sched.find(x => x.id === schedId) : null;
  if (schedId && !sc) return;
  const found = id ? findTx(id) : null; if (id && !found) return;
  const t = found ? clone(found.t) : null;
  if (t && t.sys && !t.cat && !t.to) return sysTxSheet(t);
  const src = t || (sc ? { amt:sc.amt, acc:sc.acc, to:sc.to, cat:sc.cat, payee:sc.payee || "", memo:sc.memo || "", date:sc.next } : null);
  const isNew = !src;
  let kind = src ? (src.to ? "xfer" : src.amt > 0 ? "in" : "out") : (preset && preset.kind) || "out";
  const isDebt = a => !!(a && a.payCat && catById(a.payCat));
  const cash = openAccs.find(a => !isDebt(a)) || openAccs[0];
  const lastAcc = S.lastAcc && accById(S.lastAcc) && !accById(S.lastAcc).closed ? S.lastAcc : cash.id;
  const v = src || Object.assign({ date: todayStr(), acc: lastAcc, cat: "", payee:"", memo:"", amt:0 }, preset || {});
  if (isNew && v.to && (v.acc === v.to || isDebt(accById(v.acc)))) v.acc = (openAccs.find(a => a.id !== v.to && !isDebt(a)) || openAccs.find(a => a.id !== v.to) || cash).id;
  const payMode = !!(isNew && preset && preset.pay && isDebt(accById(v.to)));      // vereinfachtes Formular „Zahlung auf eine Schuld“
  if (payMode && !openAccs.some(x => !isDebt(x))){ toast("Спочатку додайте рахунок, з якого платите"); return addAccSheet(); }
  // häufige Empfänger und Kategorien der letzten Monate als Schnellauswahl
  const tday = todayStr(), since = addDays(tday, -120), d30 = addDays(tday, -30), d15 = addDays(tday, -15), pc = {}, cc = {}, cr = {};
  for (const x of allTx()){
    if (x.to || x.sys || x.date < since) continue;
    const w = x.date > tday ? 0 : x.date >= d15 ? 2 : x.date >= d30 ? 1 : 0;      // свіжість: останні 15 днів ×2, до 30 днів ×1
    if (x.payee){ const o = pc[x.payee] = pc[x.payee] || { n:0, out:0, r:0 }; o.n++; o.r += w; o.out += x.amt < 0 ? 1 : -1; }
    if (x.cat && x.cat !== "rta" && x.amt < 0){ cc[x.cat] = (cc[x.cat] || 0) + 1; cr[x.cat] = (cr[x.cat] || 0) + w; }
  }
  let hid = new Set(S.meta.payHide || []), chipEd = false;                    // назви, які прибрано з підказок; режим «прибрати зайві»
  const payeeTop = out => Object.keys(pc).filter(p => !hid.has(p) && (pc[p].out >= 0) === out).sort((a, b) => (pc[b].r - pc[a].r) || (pc[b].n - pc[a].n)).slice(0, 6);
  const topCats = allCats().filter(c => !c.hidden && !c.pay).sort((a, b) => ((cr[b.id] || 0) - (cr[a.id] || 0)) || ((cc[b.id] || 0) - (cc[a.id] || 0))).slice(0, 8);
  const chipName = p => { const n = String(p).replace(/^(visa|girocard|mastercard|ec|lastschrift)[\s*:]+/i, "").trim() || p, c = catById(S.meta.payeeCat[p]); return (c ? catIcon(c) + " " : "") + n; };
  const payees = [...new Set(allTx().filter(x => !x.sys).map(x => x.payee).filter(Boolean))].slice(-300);
  const today = todayStr(), yest = addDays(today, -1);
  const svgI = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>';
  const TXI = { payee: svgI("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0"), cat: svgI("M4 4h7l9 9-7 7-9-9zM8 8h.01"), acc: svgI("M3 7.5A2.5 2.5 0 0 1 5.5 5h13A2.5 2.5 0 0 1 21 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5zM3 10h18"),
    date: svgI("M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"), memo: svgI("M4 5h16v14H4zM8 10h8M8 14h5"), rep: svgI("M4 9h13l-3-3M20 15H7l3 3") };
  openSheet(sc ? "Регулярний платіж" : t ? "Редагування" : payMode ? "Платіж за боргом" : "Нова транзакція", `
    <div class="txtop"><div class="amtw"><input class="amtin num" id="tAmt" type="text" inputmode="decimal" placeholder="0,00 €" value="${amtStr(v.fx ? v.fx.amt : Math.abs(v.amt))}" aria-label="Сума"><span class="amt-gh"></span></div>
      <div class="fx-top"><button type="button" class="fx-b" id="tCur" aria-label="Валюта">€ EUR ▾</button>${isNew && !payMode && !(preset && preset.amt) ? '<button type="button" class="fx-b" id="tLine">✨ Одним рядком</button>' : ""}</div>
      <div class="fx-bar" id="tFxBar" hidden>${Object.keys(CUR).map(k => '<button type="button" data-cur="' + k + '">' + CUR[k] + " " + k + '</button>').join("")}</div>
      <div class="fx-rate" id="tFxRate" hidden><span>1 € =</span><input type="text" inputmode="decimal" id="tRate" aria-label="Курс" placeholder="курс"><b id="tFxSym"></b><button type="button" class="btn sec small" id="tRateGet">Курс сьогодні</button><div class="fx-eur" id="tFxEur"></div></div>
      <div class="wkhint" id="tWork"></div>
      <div class="qrow qtop tplrow" id="tTpl" aria-label="Шаблони"></div>
      <div class="qrow qtop" id="tQuick" aria-label="Найчастіші"></div>
      <div class="seg" id="tKind"><button data-v="out">Витрата</button><button data-v="in">Дохід</button><button data-v="xfer">Переказ</button></div></div>
    <div id="tForm">
    <div class="list txl">
      <div class="txr" id="fPayee"><i>${TXI.payee}</i><div class="b"><label for="tPayee">Одержувач / платник</label><input type="text" id="tPayee" value="${esc(v.payee)}" maxlength="60" autocomplete="off" autocorrect="off" placeholder="Напр.: REWE"><div class="qrow" id="tPayees"></div></div></div>
      <div class="txr" id="fCat"><i>${TXI.cat}</i><div class="b"><label>Категорія</label><button type="button" class="pick" id="tCatBtn"></button><select id="tCat" hidden></select><div class="qrow" id="tCats"></div><div id="tSplit" hidden></div><div class="info" id="tInfo"></div><button type="button" class="linkbtn sp-on" id="tSplitOn">✂️ Розділити на кілька категорій</button></div></div>
      <div class="txr"><i>${TXI.acc}</i><div class="b"><label id="lAcc" for="tAcc">Рахунок</label><select id="tAcc">${accOptions(v.acc, payMode ? (a => !isDebt(a)) : null)}</select></div></div>
      <div class="txr" id="fTo"><i>${TXI.acc}</i><div class="b"><label for="tTo">На рахунок</label><select id="tTo">${accOptions(v.to || "")}</select></div></div>
      <div class="txr"><i>${TXI.date}</i><div class="b"><label for="tDate">${sc ? "Наступна дата" : "Дата"}</label><div class="drow"><input type="date" id="tDate" value="${v.date}">${sc ? "" : '<div class="qrow"><button data-d="' + today + '">Сьогодні</button><button data-d="' + yest + '">Вчора</button></div>'}</div></div></div>
    </div>
    <div class="info" id="tHint"></div>
    <div class="list txl">
      <div class="txr"><i>${TXI.memo}</i><div class="b"><label for="tMemo">Коментар</label><input type="text" id="tMemo" value="${esc(v.memo)}" maxlength="120" placeholder="Необов’язково"></div></div>
      ${t ? "" : '<div class="txr"><i>' + TXI.rep + '</i><div class="b"><label for="tRep">Повторювати</label><select id="tRep">' + (sc ? "" : '<option value="">Ні</option>') + Object.entries(FREQ).map(([k, l]) => '<option value="' + k + '"' + (sc && sc.freq === k ? " selected" : "") + '>' + l + '</option>').join("") + '</select></div></div>' +
        '<div class="txr" id="tUntilR" hidden><i>⏹</i><div class="b"><label for="tUntil">Закінчити після (необов’язково)</label><input type="month" id="tUntil" value="' + (sc && sc.until ? sc.until.slice(0, 7) : "") + '"><small class="muted" id="tRepN"></small></div></div>'}
    </div>
    <div class="txfoot"><button class="btn wide" id="tSave">Зберегти</button></div>
    ${isNew ? '<button class="btn sec wide" id="tAgain">Зберегти і додати ще</button>' + (sc ? "" : '<button type="button" class="linkbtn tpl-tg" id="tTplSave" aria-pressed="false">☆ Зберегти також як шаблон</button>') : '<button class="btn sec wide" id="tCopy">⧉ Повторити сьогодні</button>' + (t && !t.to && !t.sys && !sc ? '<button class="btn sec wide" id="tTplMk" style="margin-top:8px">⭐ Зберегти як шаблон</button>' : "") + '<button class="btn danger wide" id="tDel" style="margin-top:8px">Видалити</button>'}
    </div>
    <div id="tPick" hidden><div class="ptop"><button type="button" class="btn sec" id="tPickX">‹ Назад</button><input type="text" id="tPickQ" placeholder="Пошук категорії" autocomplete="off"></div><div id="tPickL"></div></div>`, el => {
    if (t && !t.sys){ const ra = [accById(t.acc), t.to && accById(t.to)].find(x => x && x.recon && t.ts <= x.recon.ts && t.date <= x.recon.date);
      if (ra){ const w = document.createElement("div"); w.className = "info rc-lock"; w.textContent = L("🔒 Операція вже звірена з банком") + " (" + shortDate(ra.recon.date) + "). " + L("Якщо змінити суму чи дату, залишок «" ) + ra.name + L("» перестане збігатися з банком."); const hd = q(el, ".hd"); if (hd) hd.after(w); else el.prepend(w); } }
    const catSel = q(el,"#tCat"), accSel = q(el,"#tAcc"), toSel = q(el,"#tTo"), repSel = q(el,"#tRep");
    let split = v.cat === "split" && v.split ? v.split.map(x => ({ cat:x.cat, amt:Math.abs(x.amt) })) : null;     // розділення на кілька категорій
    let catTouched = !isNew || !!(preset && preset.cat), autoCat = null, shopHit = null, tplOn = false;                                   // категорію вибрано вручну / підставлено за сумою
    let fx = v.fx ? { cur: v.fx.cur, rate: v.fx.rate } : null;                                                           // інша валюта: сума в ній + курс
    let curTouched = !!v.fx;                                                                                             // валюту вибрано вручну — не підміняти за рахунком
    const xferCur = () => accCur(accSel.value) || accCur(toSel.value);
    const fxOn = () => !!(fx && fx.cur !== "EUR" && (kind !== "xfer" || fx.cur === xferCur()));
    const curAmt = () => { const r = parseAmt(q(el,"#tAmt").value) || 0; return fxOn() ? (fx.rate > 0 ? Math.round(r / fx.rate) : 0) : r; };
    const paintFx = () => {
      const on = fxOn(), am = q(el,"#tAmt"), cur = on ? fx.cur : "EUR";
      q(el,"#tCur").textContent = CUR[cur] + " " + cur + " ▾"; q(el,"#tCur").parentNode.hidden = kind === "xfer" && !xferCur();
      am.dataset.sym = CUR[cur]; am.placeholder = "0" + DEC() + "00 " + CUR[cur]; if (am.refit) am.refit();
      q(el,"#tFxRate").hidden = !on;
      if (on){ q(el,"#tFxSym").textContent = CUR[cur]; const ri = q(el,"#tRate"); if (document.activeElement !== ri) ri.value = fx.rate ? rateStr(fx.rate) : "";
        const raw = parseAmt(am.value) || 0; q(el,"#tFxEur").textContent = !fx.rate ? "Впишіть курс або натисніть «Курс сьогодні»" : raw ? "= " + eur(curAmt()) + " буде записано" : ""; }
      el.querySelectorAll("#tFxBar [data-cur]").forEach(b => b.classList.toggle("on", b.dataset.cur === cur));
    };
    const setCur = cur => {
      if (cur === "EUR") fx = null;
      else { const saved = (S.meta.fx || {})[cur]; fx = { cur, rate: fx && fx.cur === cur ? fx.rate : saved ? saved.rate : 0 }; }
      q(el,"#tFxBar").hidden = true; paintFx(); info(); splitStat();
      if (fx && !fx.rate) q(el,"#tRate").focus();
    };
    const splitStat = () => {
      const box = q(el,"#tSplit"); if (!split || box.hidden) return;
      const total = curAmt(), known = split.reduce((a, r) => a + (r.amt || 0), 0), empty = split.filter(r => !r.amt).length, rest = total - known;
      box.querySelectorAll(".sp-amt").forEach(i => { i.placeholder = empty === 1 && !split[+i.dataset.i].amt ? "решта " + amtStr(Math.max(0, rest)) : "0,00"; });
      const st = q(box,".sp-st"); st.className = "sp-st" + (empty === 1 ? "" : rest === 0 ? " ok" : " neg");
      st.textContent = empty === 1 ? (rest >= 0 ? "решта " + eur(rest) + " — у порожній рядок" : "забагато на " + eur(-rest)) : rest === 0 ? "✓ розподілено все" : rest > 0 ? "ще не розподілено " + eur(rest) : "забагато на " + eur(-rest);
    };
    const paintSplit = () => {
      const box = q(el,"#tSplit"), on = !!split && kind === "out";
      box.hidden = !on; q(el,"#tSplitOn").hidden = on || kind !== "out" || !!sc || payMode;
      q(el,"#tCatBtn").hidden = on; q(el,"#tCats").hidden = on;
      if (!on) return;
      box.innerHTML = split.map((r, i) => '<div class="sp-row"><select class="sp-cat" data-i="' + i + '" aria-label="Категорія частини ' + (i + 1) + '">' + catOptions(r.cat, false).replace("— виберіть категорію —", "Категорія…") + '</select>' +
        '<input class="sp-amt num" data-i="' + i + '" type="text" inputmode="decimal" value="' + (r.amt ? amtStr(r.amt) : "") + '" aria-label="Сума частини ' + (i + 1) + '">' +
        '<button type="button" class="sp-x" data-i="' + i + '" aria-label="Прибрати частину ' + (i + 1) + '">×</button></div>').join("") +
        '<div class="sp-foot"><button type="button" class="btn sec small" id="tSplitAdd">＋ Ще категорія</button><span class="sp-st"></span></div>' +
        '<button type="button" class="linkbtn" id="tSplitOff">Скасувати розділення</button>';
      box.querySelectorAll(".sp-cat").forEach(sel => [...sel.querySelectorAll("option")].forEach(o => { const c = catById(o.value); if (c && c.pay) o.remove(); }));
      splitStat();
    };
    const splitRows = total => {
      const rows = split.filter(r => r.cat || r.amt).map(r => ({ cat:r.cat, amt:r.amt || 0 }));
      if (!rows.length) return "Виберіть категорії";
      if (rows.some(r => !r.cat)) return "Виберіть категорію в кожному рядку";
      if (rows.some(r => (catById(r.cat) || {}).pay)) return "Платіж за боргом не можна розділяти";
      const empty = rows.filter(r => !r.amt); if (empty.length > 1) return "Вкажіть суми: порожнім може лишитися тільки один рядок";
      const known = rows.reduce((x, r) => x + r.amt, 0); if (empty.length) empty[0].amt = total - known;
      if (rows.some(r => r.amt <= 0)) return "Частини разом більші за суму транзакції";
      if (rows.reduce((x, r) => x + r.amt, 0) !== total) return "Частини мають разом дорівнювати " + eur(total);
      const m = {}; rows.forEach(r => { m[r.cat] = (m[r.cat] || 0) + r.amt; });
      return Object.keys(m).map(c => ({ cat:c, amt:m[c] }));
    };
    const info = () => {
      const box = q(el,"#tInfo"), hint = q(el,"#tHint"); box.textContent = ""; box.className = "info"; hint.textContent = "";
      const a = curAmt(), acc = accById(accSel.value), c = split && kind === "out" ? null : catById(catSel.value), date = q(el,"#tDate").value || today;
      q(el,"#tWork").textContent = kind === "out" && a > 0 && WK.on() && workRate(date.slice(0, 7)) && !(c && c.pay) ? "⏱ це ≈ " + workStr(a, date.slice(0, 7)) + " вашої роботи" : "";
      if (kind === "out" && c){
        if (c.pay) box.textContent = "Буде записано як платіж за боргом (переказ на «" + ((accById(c.pay)||{}).name || "") + "»).";
        else {
          const m = date.slice(0, 7), p = compute(m).per[c.id];
          const base = p.available - (t && !t.to && t.cat === c.id && t.date.slice(0, 7) === m ? t.amt : 0);   // beim Bearbeiten den alten Betrag herausrechnen
          box.textContent = (autoCat === c.id ? "✨ Як зазвичай для цієї суми · " : shopHit === c.id ? "✨ За назвою магазину · " : "") + "Доступно: " + eur(base) + (a ? " → залишиться " + eur(base - a) : "");
          if (base - a < 0) box.className = "info neg";
        }
      }
      if (date > today) hint.textContent = "Майбутня дата: на залишку рахунку з’явиться " + shortDate(date) + ", у бюджеті рахується в " + MONTHS_LOC[+date.slice(5, 7) - 1] + ".";
      if (kind === "out" && acc && acc.payCat && !(c && c.pay)) hint.textContent = "Покупка в борг: цю суму буде зарезервовано з категорії на погашення «" + acc.name + "».";
      if (kind === "xfer"){
        const d = accById(toSel.value);
        if (isDebt(d)){
          if (isNew){
            const p = compute(date.slice(0, 7)).per[d.payCat], owed = Math.max(0, -accBalance(d.id)), have = Math.max(0, p.available), short = Math.max(0, a - have);
            hint.textContent = "«" + d.name + "»: борг " + eur(owed) + (a ? " → після платежу " + eur(Math.max(0, owed - a)) : "") + ". " +
              (a && short > 0 ? (have > 0 ? "Зарезервовано " + eur(have) + ", решту " + eur(short) : eur(short)) + " буде взято з «Готово до розподілу»." : "Зарезервовано на цей борг: " + eur(have) + ".");
          } else hint.textContent = "Платіж за боргом «" + d.name + "».";
        }
      }
      q(el,"#tSave").textContent = !t && repSel && repSel.value && date > today ? "Запланувати" : payMode ? "Записати платіж" : "Зберегти";
      if (q(el,"#tUntilR")){ const on = !!(repSel && repSel.value); q(el,"#tUntilR").hidden = !on;
        if (on){ const o = { next:date, freq:repSel.value, day:+date.slice(8, 10) }, un = q(el,"#tUntil").value, D = []; let d = date;
          for (let i = 0; i < 4; i++){ if (un && d.slice(0, 7) > un) break; D.push(shortDate(d)); o.next = d; d = schedNext(o); }
          q(el,"#tRepN").textContent = D.length ? L("Дати:") + " " + D.join(", ") + (un ? "" : " …") + (isNew && RARE[o.freq] && kind === "out" && a && S.meta.autoPlan !== false && date > today ? ". " + L("Програма щомісяця відкладатиме по") + " " + eur(Math.ceil(a / (monthDiff(curMonth(), date.slice(0, 7)) + 1))) : "") : L("Жодного платежу до цієї дати"); } }
    };
    const paintCats = () => {
      el.querySelectorAll("#tCats button").forEach(b => b.classList.toggle("on", b.dataset.c === catSel.value));
      const c = catById(catSel.value), o = catSel.selectedOptions[0], btn = q(el,"#tCatBtn");
      btn.textContent = catSel.value ? (c ? catIcon(c) + " " + c.name : o ? o.textContent : "") : "Виберіть категорію"; btn.classList.toggle("ph", !catSel.value);
      info();
    };
    // Vorschläge: ohne Eingabe die häufigsten, beim Tippen alle früheren Namen, die passen (Wortanfang zuerst)
    const paintPayees = () => {
      const f = q(el,"#tPayee").value.trim().toLowerCase();
      const list = kind === "xfer" ? [] : !f ? (t ? payeeTop(kind === "out") : [])
        : payees.filter(p => { const l = p.toLowerCase(); return l !== f && !hid.has(p) && l.includes(f); }).sort((a, b) => (b.toLowerCase().startsWith(f) - a.toLowerCase().startsWith(f)) || ((pc[b] || { n:0 }).n - (pc[a] || { n:0 }).n)).slice(0, 6);
      q(el,"#tPayees").innerHTML = list.map(p => '<span class="pch"><button type="button" data-p="' + esc(p) + '" data-noi18n>' + esc(p) + '</button><button type="button" class="pch-x" data-hide="' + esc(p) + '" aria-label="' + esc(L("Прибрати з підказок") + ": " + p) + '">✕</button></span>').join("");
      paintQuick();
    };
    // найчастіші одержувачі (за 4 місяці) — під сумою, щоб тиснути одразу після введення числа
    const paintQuick = () => {
      const cur = q(el,"#tPayee").value.trim(), list = t || kind === "xfer" ? [] : payeeTop(kind === "out");
      q(el,"#tQuick").innerHTML = list.map(p => '<button type="button" data-noi18n data-p="' + esc(p) + '"' + (chipEd ? ' class="ed" aria-label="' + esc(L("Прибрати з підказок") + ": " + p) + '"' : p === cur ? ' class="on"' : "") + '>' + esc(chipName(p)) + (chipEd ? ' <i>✕</i>' : "") + '</button>').join("") +
        (list.length || tpls().length ? '<button type="button" class="qr-ed" data-ed aria-label="' + (chipEd ? "Готово" : "Прибрати зайві кнопки") + '">' + (chipEd ? "Готово" : "✎") + '</button>' : "") + (chipEd ? '<small class="qr-h">Торкніться зайвого, щоб прибрати. Операції лишаться.</small>' : "");
    };
    // шаблони: один дотик заповнює все — суму, одержувача, категорію й рахунок
    const tpls = () => isNew && !payMode && !sc ? (S.meta.tpl || []).filter(x => x.amt > 0) : [];
    const paintTpl = () => { const T = tpls(); q(el,"#tTpl").innerHTML = T.map(x => '<button type="button" data-noi18n data-tpl="' + esc(x.id) + '"' + (chipEd ? ' class="ed"' : "") + '>⭐ ' + esc(tplName(x)) + ' · ' + eur(x.amt) + (chipEd ? ' <i>✕</i>' : "") + '</button>').join(""); };
    const hidePayee = p => {                       // прибрати назву лише з підказок: самі операції не змінюються
      S.meta.payHide = [...new Set((S.meta.payHide || []).concat(p))]; hid = new Set(S.meta.payHide); markDirty("meta"); note("Прибрано з підказок: " + p); haptic(); paintPayees();
      toast(L("Прибрано з підказок:") + " " + p, { label:"Повернути", fn: () => { S.meta.payHide = (S.meta.payHide || []).filter(x => x !== p); hid = new Set(S.meta.payHide); markDirty("meta"); if (el.isConnected) paintPayees(); } });
    };
    const dropTpl = id => {
      const T = S.meta.tpl || [], i = T.findIndex(x => x.id === id); if (i < 0) return; const x = T[i];
      S.meta.tpl = T.filter(y => y !== x); markDirty("meta"); note("Видалено шаблон: " + tplName(x)); haptic(); paintTpl(); paintQuick();
      toast("Шаблон видалено", { label:"Повернути", fn: () => { const N = (S.meta.tpl || []).slice(); if (!N.some(y => y.id === x.id)) N.splice(i, 0, x); S.meta.tpl = N; markDirty("meta"); if (el.isConnected){ paintTpl(); paintQuick(); } } });
    };
    const setChipEd = on => { chipEd = on; haptic(); el.querySelectorAll(".qtop").forEach(x => { x.classList.toggle("qed", on); x.scrollLeft = 0; }); paintTpl(); paintQuick(); };
    const applyTpl = x => {
      setKind(x.kind === "in" ? "in" : "out");
      const am = q(el,"#tAmt"); am.value = amtStr(x.amt); delete am.dataset.auto; am.dispatchEvent(new Event("input"));
      q(el,"#tPayee").value = x.payee || "";
      if (x.cat && (catById(x.cat) || x.cat === "rta")) catSel.value = x.cat;
      if (x.acc && accById(x.acc) && !accById(x.acc).closed) accSel.value = x.acc;
      catTouched = true; autoCat = null; paintPayees(); paintCats();
      el.querySelectorAll("#tTpl [data-tpl]").forEach(b => b.classList.toggle("on", b.dataset.tpl === x.id));
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    };
    // категорія за звичною сумою (якщо одержувач ще не підказав свою)
    const suggestByAmt = () => {
      if (!isNew || catTouched || split || kind !== "out" || fxOn()) return;
      const a = curAmt(), c = amtCat(a, q(el,"#tDate").value || today);
      if (c && c !== catSel.value){ catSel.value = c; autoCat = c; paintCats(); }
      else if (!c && autoCat && catSel.value === autoCat){ catSel.value = ""; autoCat = null; paintCats(); }
    };
    // Kategorie-Auswahl: Liste nach Gruppen mit dem verfügbaren Betrag, aufgebaut aus denselben Optionen wie das Auswahlfeld
    const paintPick = () => {
      const f = q(el,"#tPickQ").value.trim().toLowerCase(), per = compute((q(el,"#tDate").value || today).slice(0, 7)).per;
      const row = (val, txt) => { const c = catById(val), p = c && !c.pay ? per[c.id] : null;
        return '<button type="button" class="prow' + (val === catSel.value ? " on" : "") + '" data-c="' + esc(val) + '"><span>' + esc(c ? catIcon(c) + " " + c.name : txt) + '</span>' + (p ? '<b class="num' + (p.available < 0 ? " neg" : p.available > 0 ? " pos" : "") + '">' + eur(p.available) + '</b>' : "") + '</button>'; };
      const hit = o => o.value && (!f || o.textContent.toLowerCase().includes(f));
      const often = !f && kind === "out" ? topCats.filter(c => cc[c.id]).slice(0, 4) : [];
      let h = often.length ? '<div class="phd">Часто</div><div class="list">' + often.map(c => row(c.id, c.name)).join("") + '</div>' : "";
      [...catSel.children].forEach(n => {
        if (n.tagName === "OPTGROUP"){ const r = [...n.children].filter(hit).map(o => row(o.value, o.textContent)).join(""); if (r) h += '<div class="phd">' + esc(n.label) + '</div><div class="list">' + r + '</div>'; }
        else if (hit(n)) h += '<div class="list" style="margin-top:8px">' + row(n.value, n.textContent) + '</div>';
      });
      q(el,"#tPickL").innerHTML = h || '<div class="info">Нічого не знайдено</div>';
    };
    const showPick = on => { q(el,"#tPick").hidden = !on; q(el,"#tForm").hidden = on; q(el,".txtop").hidden = on; if (on){ q(el,"#tPickQ").value = ""; paintPick(); } el.scrollTop = 0; };
    const setKind = k => {
      kind = k; [...q(el,"#tKind").children].forEach(b => b.classList.toggle("on", b.dataset.v === k));
      q(el,"#fPayee").hidden = k === "xfer"; q(el,"#fCat").hidden = k === "xfer"; q(el,"#fTo").hidden = k !== "xfer" || payMode;
      q(el,"#lAcc").textContent = k === "xfer" ? "З рахунку" : "Рахунок";
      const cur = catSel.value || v.cat;
      catSel.innerHTML = catOptions(k === "in" ? (cur || "rta") : (cur === "rta" ? "" : cur), k === "in");
      q(el,"#tCats").innerHTML = k === "out" ? topCats.slice(0, 5).map(c => '<button data-c="' + c.id + '">' + catIcon(c) + " " + esc(c.name) + '</button>').join("") : "";
      paintPayees(); paintSplit(); if (typeof paintFx === "function") paintFx();
      if (k === "xfer" && toSel.value === accSel.value){ const o = [...toSel.options].find(o => o.value !== accSel.value); if (o) toSel.value = o.value; }
      paintCats();
    };
    const catByPayee = () => {                       // категорія за одержувачем: спершу вивчене, для нового магазину — за назвою
      const pn = q(el,"#tPayee").value.trim(); let c = S.meta.payeeCat[pn], hit = null;
      if (!c && pn && kind === "out" && !split && (!catTouched || !catSel.value || shopHit === catSel.value)){ const g = suggestCat({ id:"", payee:pn, memo:"", amt:-1, acc:accSel.value }); if (g && !(catById(g) || {}).pay) c = hit = g; }
      if (c && kind !== "xfer" && (kind === "in" || c !== "rta") && (catById(c) || c === "rta")){ catSel.value = c; catTouched = true; autoCat = null; }
      else if (shopHit && catSel.value === shopHit){ catSel.value = ""; catTouched = false; }      // назву змінили — попередня підказка більше не діє
      shopHit = hit; return pn;
    };
    const applyPayee = () => {
      const pn = catByPayee();
      const am = q(el,"#tAmt");
      if (!t && pn && kind !== "xfer" && !parseAmt(am.value) && !fxOn()){
        const last = allTx().filter(x => x.payee === pn && !x.to && !x.sys && (kind === "in" ? x.amt > 0 : x.amt < 0)).sort((x, y) => x.date < y.date ? 1 : x.date > y.date ? -1 : y.ts - x.ts).slice(0, 2);
        if (last.length === 2 && last[0].amt === last[1].amt){ am.value = amtStr(Math.abs(last[0].amt)); am.dispatchEvent(new Event("input")); am.dataset.auto = "1"; }
      }
      paintCats();
    };
    if (payMode){ q(el,"#tKind").hidden = true; q(el,"#tAgain").hidden = true; }
    if (isNew && preset && preset.rep) repSel.value = preset.rep;
    segBind(q(el,"#tKind"), setKind); setKind(kind);
    if (isNew && preset && preset.cat){ catSel.value = preset.cat; paintCats(); }
    q(el,"#tCats").onclick = e => { const b = e.target.closest("button"); if (!b) return; catSel.value = b.dataset.c; catTouched = true; autoCat = null; paintCats(); };
    if (q(el,"#tLine")) q(el,"#tLine").onclick = () => quickSheet();
    paintTpl(); q(el,"#tTpl").onclick = e => { const b = e.target.closest("[data-tpl]"); if (!b) return; if (chipEd) return dropTpl(b.dataset.tpl); const x = (S.meta.tpl || []).find(y => y.id === b.dataset.tpl); if (x) applyTpl(x); };
    q(el,"#tPayees").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.hide) return hidePayee(b.dataset.hide); q(el,"#tPayee").value = b.dataset.p; applyPayee(); paintPayees(); };
    q(el,"#tQuick").onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.ed !== undefined) return setChipEd(!chipEd);
      if (chipEd) return hidePayee(b.dataset.p);
      q(el,"#tPayee").value = b.dataset.p; applyPayee(); paintPayees();
      const am = q(el,"#tAmt");                                                 // суму ще не вводили — клавіатура з цифрами лишається
      if (!parseAmt(am.value) || am.dataset.auto){ am.focus(); if (am.dataset.auto) am.select(); }
    };
    { const hd = el.querySelector(".hd"), sv = document.createElement("button");   // «Зберегти» вгорі: видно й над клавіатурою
      sv.type = "button"; sv.className = "mini ok"; sv.textContent = "Зберегти"; sv.onclick = () => q(el,"#tSave").click(); hd.insertBefore(sv, hd.querySelector("[data-x]")); }
    q(el,"#tPayee").addEventListener("change", applyPayee); q(el,"#tPayee").addEventListener("input", paintPayees);
    { let pt; q(el,"#tPayee").addEventListener("input", () => { clearTimeout(pt); if (!isNew) return; pt = setTimeout(() => { if (!el.isConnected || q(el,"#tPayee").value.trim().length < 2) return; catByPayee(); paintCats(); }, 350); }); }
    q(el,"#tCatBtn").onclick = () => showPick(true); q(el,"#tPickX").onclick = () => showPick(false); q(el,"#tPickQ").addEventListener("input", paintPick);
    q(el,"#tPickL").onclick = e => { const b = e.target.closest("[data-c]"); if (!b) return; catSel.value = b.dataset.c; catTouched = true; autoCat = null; showPick(false); paintCats(); };
    q(el,"#tSplitOn").onclick = () => { split = [{ cat: catSel.value || "", amt: 0 }, { cat: "", amt: 0 }]; paintSplit(); info(); const s2 = el.querySelectorAll(".sp-cat")[catSel.value ? 1 : 0]; if (s2) s2.focus(); };
    q(el,"#tSplit").addEventListener("change", e => { const i = e.target.dataset.i; if (e.target.classList.contains("sp-cat")){ split[+i].cat = e.target.value; } });
    q(el,"#tSplit").addEventListener("input", e => { if (!e.target.classList.contains("sp-amt")) return; split[+e.target.dataset.i].amt = parseAmt(e.target.value) || 0; splitStat(); });
    q(el,"#tSplit").addEventListener("click", e => {
      const x = e.target.closest(".sp-x");
      if (x){ split.splice(+x.dataset.i, 1); if (split.length <= 1){ const one = split[0]; split = null; if (one && one.cat) catSel.value = one.cat; paintCats(); } paintSplit(); info(); return; }
      if (e.target.id === "tSplitAdd"){ split.push({ cat:"", amt:0 }); paintSplit(); const ss = el.querySelectorAll(".sp-cat"); ss[ss.length - 1].focus(); return; }
      if (e.target.id === "tSplitOff"){ const one = split.find(r => r.cat); split = null; if (one) catSel.value = one.cat; paintSplit(); paintCats(); }
    });
    q(el,"#tAmt").addEventListener("input", splitStat);
    q(el,"#tAmt").addEventListener("input", paintFx);
    q(el,"#tCur").onclick = () => { const b = q(el,"#tFxBar"); b.hidden = !b.hidden; };
    q(el,"#tFxBar").onclick = e => { const b = e.target.closest("[data-cur]"); if (b){ curTouched = true; setCur(b.dataset.cur); } };
    const autoCur = () => {                    // рахунок у гривні → сума одразу в гривні
      if (curTouched) return paintFx();
      const c = kind === "xfer" ? xferCur() : accCur(accSel.value), now = fx ? fx.cur : "EUR";
      if ((c || "EUR") !== now) setCur(c || "EUR"); else paintFx();
    };
    q(el,"#tRate").addEventListener("input", e => { const r = parseFloat(String(e.target.value).replace(/\s/g, "").replace(",", ".")); if (fx) fx.rate = r > 0 ? r : 0; paintFx(); info(); splitStat(); });
    q(el,"#tRateGet").onclick = async () => {
      if (!fx) return; const btn = q(el,"#tRateGet"); btn.disabled = true; btn.textContent = "…";
      try { fx.rate = Math.round(await fetchRate(fx.cur) * 10000) / 10000; q(el,"#tRate").value = rateStr(fx.rate); paintFx(); info(); splitStat(); toast("Курс: 1 € = " + rateStr(fx.rate) + " " + CUR[fx.cur]); }
      catch(_){ toast("Не вдалося отримати курс — впишіть його вручну"); }
      finally { btn.disabled = false; btn.textContent = "Курс сьогодні"; }
    };
    paintFx();
    catSel.onchange = () => { catTouched = true; autoCat = null; paintCats(); }; accSel.onchange = () => { autoCur(); info(); }; toSel.onchange = () => { autoCur(); info(); }; if (repSel) repSel.onchange = info; if (q(el,"#tUntil")) q(el,"#tUntil").onchange = info;
    q(el,"#tKind").addEventListener("click", () => setTimeout(autoCur));
    if (isNew) autoCur();
    amtGhost(q(el,"#tAmt"));
    q(el,"#tAmt").addEventListener("input", info);
    q(el,"#tAmt").addEventListener("input", suggestByAmt);
    if (q(el,"#tTplSave")) q(el,"#tTplSave").onclick = e => { tplOn = !tplOn; e.currentTarget.textContent = (tplOn ? "⭐" : "☆") + " Зберегти також як шаблон"; e.currentTarget.setAttribute("aria-pressed", String(tplOn)); e.currentTarget.classList.toggle("on", tplOn); };
    if (q(el,"#tTplMk")) q(el,"#tTplMk").onclick = () => { const r = addTpl(t); toast(r === 1 ? "Шаблон збережено: він є в новій транзакції й при утриманні ＋" : r === 0 ? "Такий шаблон уже є" : "Шаблонів уже 12 — видаліть зайві в ⚙ → «Шаблони»"); };
    q(el,"#tAmt").addEventListener("input", e => { if (e.isTrusted) delete e.target.dataset.auto; }); q(el,"#tDate").addEventListener("change", info);
    el.querySelectorAll("[data-d]").forEach(b => b.onclick = () => { q(el,"#tDate").value = b.dataset.d; info(); });
    if (isNew && !(payMode && v.amt)){
      const am = q(el,"#tAmt"); try { am.focus({ preventScroll:true }); } catch(_){ am.focus(); }
      setTimeout(() => { const ae = document.activeElement; if (!ae || ae === document.body || ae.id === "kbPrime") am.focus(); }, 80);
    }
    const doSave = again => {
      const raw = parseAmt(q(el,"#tAmt").value);
      if (!raw || isNaN(raw) || raw <= 0) return toast("Введіть суму");
      if (fxOn() && !(fx.rate > 0)) return toast("Вкажіть курс " + fx.cur);
      const a = fxOn() ? Math.round(raw / fx.rate) : raw;
      if (a <= 0) return toast("Сума в євро виходить нульова — перевірте курс");
      const date = q(el,"#tDate").value || today;
      const n = { acc: accSel.value, memo: q(el,"#tMemo").value.trim() };
      if (kind === "xfer"){
        n.to = toSel.value; if (n.to === n.acc) return toast("Виберіть різні рахунки");
        n.amt = -a; n.cat = null; n.payee = "";
      } else {
        n.cat = catSel.value || null; n.payee = q(el,"#tPayee").value.trim();
        if (kind === "out" && split){
          const R = splitRows(a); if (typeof R === "string") return toast(R);
          if (R.length === 1) n.cat = R[0].cat; else { n.cat = "split"; n.split = R.map(r => ({ cat:r.cat, amt:-r.amt })); }
        }
        if (kind === "out" && !n.cat){ showPick(true); return toast("Виберіть категорію"); }
        n.amt = kind === "out" ? -a : a;
        const pcat = kind === "out" && !n.split ? catById(n.cat) : null;
        if (pcat && pcat.pay && accById(pcat.pay)){          // Ausgabe in der Tilgungskategorie = Zahlung an das Schuldenkonto
          if (pcat.pay === n.acc) return toast("Виберіть рахунок, з якого платите");
          n.to = pcat.pay; n.cat = null; n.payee = "";
        }
      }
      const toDebt = n.to && isDebt(accById(n.to)) ? accById(n.to) : null;
      const what = toDebt ? "Платіж за боргом " + eur(a) + " · " + toDebt.name : n.to ? "Переказ " + eur(a) : (n.amt < 0 ? "Витрата " : "Дохід ") + eur(a) + (n.payee ? " · " + n.payee : "");
      const rep = repSel ? repSel.value : "";
      if (rep && n.split) return toast("Регулярний платіж не можна розділити — приберіть повтор або розділення");
      if (sc){
        const cur = S.meta.sched.find(x => x.id === sc.id); if (!cur){ closeSheet(); return refresh(); }
        const oldCat = cur.cat;
        Object.assign(cur, { amt:n.amt, acc:n.acc, cat:n.cat, payee:n.payee, memo:n.memo, freq:rep || cur.freq, next:date, day:+date.slice(8, 10) });
        const un = q(el,"#tUntil") ? q(el,"#tUntil").value : ""; if (un) cur.until = un + "-" + pad2(daysIn(un)); else delete cur.until;
        replanCat(oldCat); replanCat(n.cat); if (n.to && accById(n.to)) replanCat(accById(n.to).payCat);
        if (n.to) cur.to = n.to; else delete cur.to;
        markDirty("meta"); note("Змінено регулярний платіж: " + what); closeSheet(); refresh(); return toast("Збережено");
      }
      if (!isDebt(accById(n.acc))) S.lastAcc = n.acc;
      if (isNew && rep){
        const s = { id:rid(), amt:n.amt, acc:n.acc, cat:n.cat, payee:n.payee, memo:n.memo, freq:rep, next:date, day:+date.slice(8, 10) };
        if (n.to) s.to = n.to;
        const un = q(el,"#tUntil") ? q(el,"#tUntil").value : ""; if (un) s.until = un + "-" + pad2(daysIn(un));
        replanCat(n.cat); if (n.to && accById(n.to)) replanCat(accById(n.to).payCat);
        S.meta.sched.push(s); markDirty("meta"); note("Регулярний платіж: " + what); closeSheet(); refresh();
        return toast(date <= today ? "Записано, повтор заплановано" : "Заплановано на " + shortDate(date));
      }
      n.id = t ? t.id : rid(); n.ts = t ? t.ts : Date.now(); n.date = date;
      if (t && t.sys && !(t.sys === "adj" && n.cat && n.cat !== "rta" && !isDebt(accById(n.acc)))) n.sys = t.sys;      // коригування з категорією — звичайна витрата
      if (t && t.sched) n.sched = t.sched;
      if (t && t.imp) n.imp = t.imp;                                   // зберегти ознаку імпорту (захист від дублів)
      if (fxOn()){ n.fx = { cur: fx.cur, amt: raw, rate: fx.rate }; (S.meta.fx = S.meta.fx || {})[fx.cur] = { rate: fx.rate, date: today }; markDirty("meta"); }
      else { const c = n.to ? accCur(n.acc) || accCur(n.to) : accCur(n.acc), r = c ? fxRate(c) : 0; if (r) n.fx = { cur: c, amt: Math.round(a * r), rate: r }; }   // у євро на валютний рахунок — за останнім курсом
      if (t && t.hist){ const bs = budgetStartDate(); if (bs && date < bs) n.hist = true; }   // історія до початку бюджету лишається історією
      putTx(n); haptic();
      if (isNew && toDebt) coverDebtPayment(n);
      if (tplOn && kind !== "xfer") addTpl(n);
      note((t ? "Змінено: " : "") + what); const fight = isNew && toDebt && !again && date <= today && arenaHit(n.to, a);
      closeSheet(); refresh(); if (!fight) toast(t ? "Збережено" : toDebt ? "Платіж записано: " + eur(a) : "Додано " + eur(a));
      if (again) txSheet(null, { kind, acc:n.acc, date });
    };
    q(el,"#tSave").onclick = () => doSave(false);
    if (isNew) q(el,"#tAgain").onclick = () => doSave(true);
    else q(el,"#tDel").onclick = () => sc
      ? confirmSheet("Видалити цей регулярний платіж? Уже записані транзакції залишаться.", "Видалити", () => { S.meta.sched = S.meta.sched.filter(x => x.id !== sc.id); replanCat(sc.cat); if (sc.to && accById(sc.to)) replanCat(accById(sc.to).payCat); markDirty("meta"); note("Видалено регулярний платіж: " + (sc.to ? "переказ" : sc.payee || (catById(sc.cat)||{}).name || "платіж") + " " + eur(Math.abs(sc.amt))); refresh(); toast("Видалено"); })
      : delWithNext(t);
    if (q(el,"#tCopy")) q(el,"#tCopy").onclick = () => { const o = src; closeSheet(); setTimeout(() => txSheet(null, { kind: o.to ? "xfer" : o.amt > 0 ? "in" : "out", amt:o.amt, acc:o.acc, to:o.to, cat:o.cat || "", payee:o.payee || "", memo:o.memo || "", date: todayStr() }), 0); };
  });
}
/* Однакові операції, внесені наперед окремо на кожен місяць (напр. Кіндергельд до серпня) → пропозиція зробити регулярним платежем */
function futSeries(){
  const today = todayStr(), by = {};
  for (const t of allTx()){ if (t.sys || t.hist || t.date <= today || t.split) continue;
    const k = [t.acc, t.to || "", t.amt, t.cat || "", t.payee || ""].join("|"); (by[k] = by[k] || []).push(t); }
  const out = [];
  for (const k in by){
    const L = by[k].sort((a, b) => a.date < b.date ? -1 : 1); if (L.length < 3) continue;
    const ms = L.map(t => t.date.slice(0, 7)); if (new Set(ms).size !== ms.length) continue;
    if (ms.some((m, i) => i && addMonth(ms[i - 1], 1) !== m)) continue;          // щомісяця без пропусків
    const t = L[0]; if (S.meta.sched.some(x => x.next && (x.payee || "") === (t.payee || "") && x.amt === t.amt && x.acc === t.acc)) continue;
    out.push({ k, L, t, first: L[0].date, last: L[L.length - 1].date });
  }
  return out.sort((a, b) => b.L.length - a.L.length);
}
function seriesToSched(k){
  const S0 = futSeries().find(x => x.k === k); if (!S0) return;
  const t = S0.t, s = { id:rid(), amt:t.amt, acc:t.acc, cat:t.cat, payee:t.payee || "", memo:t.memo || "", freq:"monthly", next:S0.first, day:+S0.first.slice(8, 10), until: S0.last.slice(0, 7) + "-" + pad2(daysIn(S0.last.slice(0, 7))) };
  if (t.to) s.to = t.to;
  S0.L.forEach(x => delTx(x.id)); S.meta.sched.push(s); markDirty("meta");
  note("Регулярний платіж: " + (t.payee || "") + " " + eur(Math.abs(t.amt)) + " щомісяця до " + shortDate(S0.last)); refresh();
  toast("Готово: " + S0.L.length + " " + plural(S0.L.length, "операцію", "операції", "операцій") + " → 1 регулярний платіж");
}
const seriesCard = () => futSeries().slice(0, 3).map(x => '<div class="card ser-c"><span class="ser-i">🔁</span><div class="ser-t"><b data-noi18n>' + esc(x.t.payee || (catById(x.t.cat) || {}).name || "") + ' ' + (x.t.amt > 0 ? "+" : "−") + eur(Math.abs(x.t.amt)) + '</b><small>' + L("внесено окремо на") + ' ' + x.L.length + ' ' + plural(x.L.length, "місяць", "місяці", "місяців") + ' (' + L("до") + ' ' + shortDate(x.last) + '). ' + L("Зробити одним регулярним платежем?") + '</small></div><button class="btn small" data-act="serConv" data-id="' + esc(x.k) + '">Зробити</button></div>').join("");
function delWithNext(t){                    // видалити операцію; якщо далі є такі самі (серія наперед) — запропонувати видалити й наступні, минулі не чіпати
  const same = x => x.id !== t.id && !x.sys && x.acc === t.acc && (x.to || "") === (t.to || "") && x.amt === t.amt && (x.cat || "") === (t.cat || "") && (x.payee || "") === (t.payee || "") && x.date > t.date;
  const nx = allTx().filter(same), lbl = (t.to ? "переказ" : t.payee || (catById(t.cat)||{}).name || "транзакцію") + " " + eur(Math.abs(t.amt));
  if (!nx.length) return confirmSheet("Видалити цю транзакцію?", "Видалити", () => { delTx(t.id); note("Видалено: " + lbl); refresh(); toast("Видалено"); });
  openSheet("Видалити", '<p style="margin-top:0">Після ' + shortDate(t.date) + ' є ще ' + nx.length + ' ' + plural(nx.length, "така сама операція", "такі самі операції", "таких самих операцій") + ' (до ' + shortDate(nx.reduce((m, x) => x.date > m ? x.date : m, "")) + '). Попередні залишаться в будь-якому разі.</p>' +
    '<button class="btn danger wide" id="dlAll">Цю й усі наступні (' + (nx.length + 1) + ')</button><button class="btn sec wide" id="dlOne" style="margin-top:8px">Лише цю</button>', el => {
    q(el,"#dlOne").onclick = () => { delTx(t.id); note("Видалено: " + lbl); closeSheet(); refresh(); toast("Видалено"); };
    q(el,"#dlAll").onclick = () => { delTx(t.id); nx.forEach(x => delTx(x.id)); note("Видалено " + (nx.length + 1) + " × " + lbl); closeSheet(); refresh(); toast("Видалено " + (nx.length + 1) + " " + plural(nx.length + 1, "операцію", "операції", "операцій")); };
  });
}
/* ---------- Списання наперед: регулярні платежі, борги за планом, внесене наперед і те, що щомісяця повторюється в історії ---------- */
const REC_SAME = [[/telefonica|^o2( |$)/, "o2"], [/^rsg( |$)|mcfit/, "mcfit"], [/verkehrs|^mvg( |$)/, "mvg"]];      // одна й та сама фірма під різними назвами
const recKey = t => { const r = realShop(t), n = normTxt(r && !r.kind ? r.name : prettyShop(t.payee || t.memo || "")), s = REC_SAME.find(([re]) => re.test(n)); return s ? s[1] : flatNm(n).slice(0, 14); };
/* Типове число місяця: вікно з 5 днів, куди потрапляє найбільше списань. Банк зсуває платежі з вихідних уперед, тому справжня дата — початок вікна */
function recDay(ds){ let b = null; const q0 = ds.map(d => Math.min(d, 30) % 30); q0.forEach(d => { const n = q0.filter(x => (x - d + 30) % 30 <= 4).length, same = q0.filter(x => x === d).length; if (!b || n > b.n || (n === b.n && same > b.same)) b = { d, n, same }; }); return { day: b.d || 30, n: b.n, has: x => (Math.min(x, 30) % 30 - b.d + 30) % 30 <= 4 }; }
function recurSeen(){                          // щомісячні списання з історії: та сама сума в тій самій категорії або той самий одержувач зі схожою сумою
  const today = todayStr(), since = addDays(today, -215), K = catKinds(), A = {}, B = {}, out = [], used = new Set();
  for (const t of allTx()){
    if (t.sys || t.split || !(t.amt < 0) || t.date < since || t.date > today || t.to || debtAcc(t.acc)) continue; const c = catById(t.cat), r = realShop(t); if ((c && c.pay) || (r && (r.kind === "fee" || r.kind === "own"))) continue;
    const via = r ? "|" + (r.kind ? "pp" : flatNm(r.name)) : ""; (A[t.amt + "|" + (t.cat || recKey(t)) + via] = A[t.amt + "|" + (t.cat || recKey(t)) + via] || []).push(t); if (r && r.kind) continue; const k = recKey(t); if (k) (B[k] = B[k] || []).push(t);
  }
  const take = (L, sig, loose) => {
    L = L.filter(t => !used.has(t.id)).sort((a, b) => a.date < b.date ? -1 : 1); if (L.length < 3) return; const am = L.map(t => -t.amt).sort((a, b) => a - b), med = am[Math.floor(am.length / 2)]; if (loose) L = L.filter(t => Math.abs(-t.amt - med) <= med * .35);
    const by = {}; L.forEach(t => { const m = t.date.slice(0, 7); (by[m] = by[m] || []).push(t); }); const ms = Object.keys(by); if (ms.length < 3 || L.length > ms.length * 1.5) return; const last = L[L.length - 1]; if (dayDiff(today, last.date) > 47) return;
    const D = recDay(L.map(t => +t.date.slice(8, 10))); if (D.n < 3 || D.n < L.length * .6 || !L.slice(-2).some(t => D.has(+t.date.slice(8, 10)))) return; const c = catById(last.cat), bill = c && K[c.id] === "bill", sk = SHOPS.find(([, re]) => re.test(normTxt((realShop(last) || {}).name || last.payee))); if (!bill && (loose || med < 200 || (sk && /^(food|eat|home|wear|shop|fuel|ride|travel|health|fun|post)$/.test(sk[0])))) return;      // однакова ціна в магазині — ще не підписка
    L.forEach(t => used.add(t.id)); out.push({ sig, L, last, day: D.day, amt: loose ? -last.amt : am[Math.floor(am.length / 2)], n: ms.length, cat: last.cat || "", loose: !!loose }); };
  Object.keys(A).forEach(k => take(A[k], "a|" + k)); Object.keys(B).forEach(k => take(B[k], "b|" + k, true)); return out;
}
/* Усе, що має списатися за n місяців: [{ key, name, cat, to, amt, date, src }] */
function dueItems(n){
  const today = todayStr(), m0 = curMonth(), end = monthEnd(addMonth(m0, n)), O = [], put = (key, src, date, amt, o) => { if (amt > 0 && date > today && date <= end) O.push(Object.assign({ key, src, date, amt }, o)); }, at = (m, d) => m + "-" + pad2(Math.min(d, daysIn(m))), nm = c => c ? c.name : "";
  const FD = debtForecast(), days = [], inDebt = new Set(); if (FD) FD.debts.forEach(d => { allTx().forEach(t => { if (t.to === d.a.id && !t.sys && t.amt < 0 && d.plan && Math.abs(-t.amt - d.plan.amt) <= 5) days.push(+t.date.slice(8, 10)); }); });
  const X = snowOn() && FD ? payPlan(S.meta.snow.total, S.meta.snow.order) : null, base = days.length ? recDay(days).day : 1;
  if (FD) FD.debts.forEach(d => { if (!(d.owed > 0) || !d.plan || d.a.needsCheck) return; inDebt.add(d.plan.amt); if (debtSched(d.a.id)) return;
    const own = allTx().filter(t => t.to === d.a.id && !t.sys && t.amt < 0 && Math.abs(-t.amt - d.plan.amt) <= 5).map(t => +t.date.slice(8, 10)), day = own.length ? recDay(own).day : base, rows = X ? X.months.map(r => ({ m: r.m, pay: (r.pays.find(p => p[0].a.id === d.a.id) || [0, 0])[1] })) : planRows(d.owed, d.plan);
    rows.forEach(r => put("d:" + d.a.id, "debt", at(r.m, day), r.pay, { name: d.a.name, to: d.a.id, cnt: rows.filter(x => x.pay).length })); });
  S.meta.accounts.forEach(a => { const c = a.payCat && catById(a.payCat); if (a.closed && c && c.target && c.target.amt) inDebt.add(c.target.amt); });      // закритий борг у старій історії — уже не платіж
  const SL = S.meta.sched.filter(s => s.next && FREQ[s.freq] && s.amt < 0 && !(s.to && !debtAcc(s.to)));
  SL.forEach(s => { const o = Object.assign({}, s); let left = s.to ? Math.max(0, -accBalance(s.to)) : Infinity; for (let g = 0; o.next <= end && left > 0 && g < 60; g++){ if (s.until && o.next > s.until) break; const v = Math.min(left, -s.amt); put("s:" + s.id, "sched", o.next, v, { name: s.to ? (accById(s.to) || {}).name : s.payee || nm(catById(s.cat)), to: s.to || null, cat: s.cat }); if (o.next > today) left -= v; o.next = schedNext(o); } });
  allTx().forEach(t => { if (t.date > today && t.amt < 0 && !t.hist && !(t.to && !debtAcc(t.to))) put("t:" + t.id, "tx", t.date, -t.amt, { name: t.to ? (accById(t.to) || {}).name : t.payee || nm(catById(t.cat)), to: t.to || null, cat: t.cat }); });
  recurSeen().forEach(r => { if (inDebt.has(r.amt)) return; const k = recKey(r.last), c = catById(r.cat); if (SL.some(s => !s.to && (Math.abs(-s.amt - r.amt) <= r.amt * .1) && (s.cat === r.cat || recKey(s) === k)) || O.some(x => x.src === "tx" && x.amt === r.amt && x.cat === r.cat)) return;
    let m = r.last.date.slice(0, 7); for (let i = 0; i < n + 3; i++){ const d = at(m, r.day); if (dayDiff(d, r.last.date) > 18) put("r:" + r.sig, "seen", d, r.amt, { name: c && K1.test(c.name) ? c.name : ownNames()(prettyShop(r.last.payee || "")) || nm(c), cat: r.cat, n: r.n, about: r.loose }); m = addMonth(m, 1); } });
  return O.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : b.amt - a.amt);
}
const K1 = /оренд|квартир|miete|\brent/i;       // «KASSE» нічого не каже — оренду називаємо категорією
const dueCfg = () => Object.assign({ off: {}, d: 2, n: 3 }, S.meta.due || {});
/* Сусідні дати (до 3 днів) — одне нагадування з однією сумою */
function dueWaves(O){ const W = []; O.forEach(x => { const w = W[W.length - 1]; if (w && dayDiff(x.date, w.from) <= 3){ w.L.push(x); w.to = x.date; w.sum += x.amt; } else W.push({ from: x.date, to: x.date, L: [x], sum: x.amt }); }); return W; }
const dMon = d => dnum(+d.slice(8, 10)) + " " + MONTHS_GEN[+d.slice(5, 7) - 1], dueSpan = w => w.from === w.to ? dMon(w.from) : w.from.slice(0, 7) === w.to.slice(0, 7) ? dnum(+w.from.slice(8, 10)) + "–" + dMon(w.to) : dMon(w.from) + " – " + dMon(w.to);
function dueIcs(W, d){                         // файл календаря: подія на день списання, сигнал за d днів о 9:00
  const E = s => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"), te = new TextEncoder(), fold = l => { let r = "", n = 0; for (const ch of l){ const b = te.encode(ch).length; if (n + b > 73){ r += "\r\n "; n = 1; } r += ch; n += b; } return r; }, day = x => x.replace(/-/g, ""), pl = c => (c / 100).toFixed(2).replace(".", DEC()) + " €", now = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Miy biudzhet//Budget//UK", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:" + E(L("Найближчі списання"))].concat(W.flatMap(w => ["BEGIN:VEVENT", "UID:budget-" + day(w.from) + "@miy-biudzhet", "DTSTAMP:" + now, "DTSTART;VALUE=DATE:" + day(w.from), "DTEND;VALUE=DATE:" + day(addDays(w.to, 1)), "SUMMARY:" + E("💳 " + LT("Спишуть {x}", { x: pl(w.sum) })), "DESCRIPTION:" + E(w.L.map(x => x.name + ": " + pl(x.amt)).join("\n")), "TRANSP:TRANSPARENT", "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + E(LT("Спишуть {x}", { x: pl(w.sum) })), "TRIGGER:-P" + (d > 1 ? d - 1 + "D" : "") + "T15H", "END:VALARM", "END:VEVENT"]), ["END:VCALENDAR"]).map(fold).join("\r\n") + "\r\n";
}
function dueAsk(W, d){                         // той самий список словами — для чату з Claude
  const pl = c => (c / 100).toFixed(2).replace(".", DEC()) + " €"; return L("Створи нагадування в застосунку «Нагадування» на моєму iPhone. Кожен рядок — окреме нагадування, о 9:00:") + "\n" + W.filter(w => addDays(w.from, -d) > todayStr()).map(w => "• " + addDays(w.from, -d) + ": " + LT("{d} спишуть {x}", { d: dueSpan(w), x: pl(w.sum) }) + " (" + w.L.map(x => x.name + " " + pl(x.amt)).join("; ") + ")").join("\n");
}
async function openIcs(ics){                   // iPhone: Safari сам віддає файл календарю; програма з початкового екрана — через «Поділитися»
  const file = new File([ics], "spysannia.ics", { type: "text/calendar" }), alone = navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  if (alone && navigator.canShare && navigator.canShare({ files: [file] })){ try { await navigator.share({ files: [file] }); return "share"; } catch(e){ if (e && e.name === "AbortError") return ""; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" })); a.download = "spysannia.ics"; a.target = "_self"; document.body.appendChild(a); a.click(); a.remove(); return "file";
}
function dueNext(){ const C = dueCfg(), W = dueWaves(dueItems(3).filter(x => !C.off[x.key])); return W[0] || null; }
function dueSheet(){
  const C = dueCfg(), web = store.kind === "local" && !NATIVE, all = dueItems(13), by = {}; all.forEach(x => { if (x.date > monthEnd(addMonth(curMonth(), 12))) return; const o = by[x.key] = by[x.key] || { x, n: 0, last: "" }; o.n++; o.last = x.date; }); const I = Object.values(by).sort((a, b) => a.x.date < b.x.date ? -1 : a.x.date > b.x.date ? 1 : b.x.amt - a.x.amt), lim = n => monthEnd(addMonth(curMonth(), n));
  const src = o => o.x.src === "debt" ? LT("ще {x}", { x: o.x.cnt + " " + plL(o.x.cnt, "платіж", "платежі", "платежів") }) : o.x.src === "tx" ? L("внесено наперед") : L("щомісяця");
  openSheet("Найближчі списання", !I.length ? '<p class="muted" style="margin-top:0">Поки нічого не видно. Додайте регулярні платежі або план для боргів, і тут з’являться дати й суми.</p>' :
    '<div class="card du-h" id="duH" data-noi18n></div><h3 class="lh">Нагадати на iPhone</h3><div class="seg" id="duD">' + [1, 2, 3].map(k => '<button data-v="' + k + '"' + (C.d === k ? ' class="on"' : "") + '>' + ["за 1 день", "за 2 дні", "за 3 дні"][k - 1] + '</button>').join("") + '</div><div class="seg" id="duN" style="margin-top:8px">' + [1, 3, 6, 12].map(k => '<button data-v="' + k + '"' + (C.n === k ? ' class="on"' : "") + '>' + ["місяць", "3 місяці", "6 місяців", "рік"][[1, 3, 6, 12].indexOf(k)] + '</button>').join("") + '</div><p class="muted du-p" id="duP"></p>' +
    '<h3 class="lh">Про які списання</h3><div class="card lst du-l">' + I.map((o, i) => { const c = catById(o.x.cat); return '<label class="li"><i class="du-i">' + (o.x.to ? "🧾" : c ? catIcon(c) : "🔁") + '</i><span class="t" data-noi18n>' + esc(o.x.name || "?") + '<small>' + dMon(o.x.date) + " · " + src(o) + '</small></span><b class="num">' + (o.x.about ? "≈ " : "") + eur(o.x.amt) + '</b><input type="checkbox" class="tg" data-k="' + i + '"' + (C.off[o.x.key] ? "" : " checked") + ' aria-label="' + esc(o.x.name || "") + '"></label>'; }).join("") + '</div>' +
    '<div class="txfoot">' + (web ? '<button type="button" class="btn wide" id="duGo">Додати в календар iPhone</button><button type="button" class="linkbtn" id="duAsk">Або скопіювати список для Claude</button>' : '<button type="button" class="btn wide" id="duAsk">Скопіювати список для Claude</button>') + '</div>', el => {
    if (!I.length) return; const save = () => { S.meta.due = { off: C.off, d: C.d, n: C.n }; markDirty("meta"); note("Нагадування про списання"); }, waves = n => dueWaves(all.filter(x => !C.off[x.key])).filter(w => w.from <= lim(n));
    const paint = () => { const w = waves(2)[0], W = waves(C.n).filter(x => addDays(x.from, -C.d) >= todayStr()), h = q(el, "#duH"); h.innerHTML = w ? '<small>' + dueSpan(w) + '</small><b class="num">' + eur(w.sum) + '</b><span>' + LT("{n}. Стільки має бути на рахунку.", { n: w.L.length + " " + plL(w.L.length, "списання", "списання", "списань") }) + '</span>' : '<span>' + L("Усе вимкнено.") + '</span>';
      q(el, "#duP").textContent = W.length ? LT("Вийде {n}: сума й список на кожну дату. Перше — {d} о 9:00.", { n: W.length + " " + plL(W.length, "нагадування", "нагадування", "нагадувань"), d: dMon(addDays(W[0].from, -C.d)) }) : ""; ["#duGo", "#duAsk"].forEach(s => { const b = q(el, s); if (b) b.disabled = !W.length; }); return W; };
    paint(); segBind(q(el, "#duD"), v => { C.d = +v; save(); paint(); }); segBind(q(el, "#duN"), v => { C.n = +v; save(); paint(); });
    el.addEventListener("change", e => { const b = e.target.closest("[data-k]"); if (!b) return; const k = I[+b.dataset.k].x.key; if (b.checked) delete C.off[k]; else C.off[k] = 1; save(); paint(); });
    if (q(el, "#duGo")) q(el, "#duGo").onclick = async () => { const W = paint(); if (!W.length) return; const r = await openIcs(dueIcs(W, C.d)); if (r) { q(el, "#duP").textContent = r === "share" ? L("Виберіть «Календар» або збережіть файл і відкрийте його: iPhone запропонує додати всі події.") : L("Якщо календар не відкрився сам: торкніться ⬇ у рядку Safari, відкрийте файл і натисніть «Додати всі»."); localInfo({ due: Date.now() }); } };
    q(el, "#duAsk").onclick = () => copyText(dueAsk(paint(), C.d)).then(ok => toast(ok ? "Скопійовано. Вставте в чат із Claude на iPhone" : "Не вдалося скопіювати"));
  });
}
function recurCandidates(){        // що варто зробити регулярним: списання з історії, а доходи й перекази — за тим самим одержувачем щомісяця
  const today = todayStr(), since = addDays(today, -125), by = {}, sch = S.meta.sched.filter(x => x.next && FREQ[x.freq]);
  for (const t of allTx()){
    if (t.sys || !t.amt || (!t.to && (t.amt < 0 || t.cat !== "rta")) || t.date < since || t.date > today) continue;   // регулярний дохід (Кіндергельд, зарплата) і перекази
    const k = (t.amt > 0 ? "+" : "") + (t.to ? "to:" + t.to : (merchKey(t) || normTxt(t.payee))); if (!k || k === "+") continue;
    (by[k] = by[k] || []).push(t);
  }
  const have = new Set(); sch.forEach(x => { if (x.to) have.add("to:" + x.to); if (x.payee) have.add((x.amt > 0 ? "+" : "") + (merchKey({ payee:x.payee, memo:"" }) || normTxt(x.payee))); });
  const out = [], nextOf = (day, last) => { let m = last.slice(0, 7), d = ""; for (let i = 0; i < 4; i++){ d = m + "-" + pad2(Math.min(day, daysIn(m))); if (d > today && dayDiff(d, last) > 18) return d; m = addMonth(m, 1); } return d; };
  Object.keys(by).forEach(k => {
    if (have.has(k) || /^to:/.test(k) && !(accById(k.slice(3)) && !accById(k.slice(3)).closed)) return;
    const L = by[k].sort((a, b) => a.date < b.date ? -1 : 1), months = {};
    L.forEach(t => { const m = t.date.slice(0, 7); (months[m] = months[m] || []).push(t); });
    const ms = Object.keys(months); if (ms.length < 3 || ms.some(m => months[m].length > 2)) return;
    const sg = L[0].amt > 0 ? 1 : -1, one = ms.map(m => months[m][0]), amts = one.map(t => Math.abs(t.amt)).sort((a, b) => a - b), med = amts[Math.floor(amts.length / 2)];
    if (sch.some(x => x.amt * sg > 0 && !x.to && (x.payee || "") === (L[0].payee || ""))) return;
    if (amts.some(a => Math.abs(a - med) > Math.max(100, med * .15))) return;
    const D = recDay(one.map(t => +t.date.slice(8, 10))); if (D.n < ms.length * .75) return;
    const last = L[L.length - 1];
    if (allTx().some(t => t.date > today && (t.payee || "") === (last.payee || "") && t.amt * sg > 0)) return;   // уже внесено наперед — для цього є «Зробити регулярним»
    out.push({ k, name: last.to ? (accById(last.to) || {}).name : last.payee, amt: sg * med, day: D.day, next: nextOf(D.day, last.date), acc: last.acc, to: last.to || null, cat: last.cat || "", payee: last.payee || "", n: ms.length });
  });
  const paid = new Set(S.meta.accounts.filter(a => a.payCat && catById(a.payCat) && catById(a.payCat).target).map(a => catById(a.payCat).target.amt)), own = ownNames();
  recurSeen().forEach(r => { const k = recKey(r.last), nm = own(prettyShop(r.last.payee || "")); if (paid.has(r.amt) || sch.some(s => !s.to && s.amt < 0 && ((Math.abs(-s.amt - r.amt) <= r.amt * .1 && s.cat === r.cat) || recKey(s) === k)) || allTx().some(t => t.date > today && t.amt === -r.amt && t.cat === r.cat)) return;
    out.push({ k: r.sig, name: nm || (catById(r.cat) || {}).name, amt: -r.amt, day: r.day, next: nextOf(r.day, r.last.date), acc: r.last.acc, to: null, cat: r.cat, payee: nm, n: r.n }); });
  return out.sort((a, b) => a.amt - b.amt).slice(0, 12);
}
function schedSheet(){
  const list = S.meta.sched.filter(s => s.next && FREQ[s.freq]).sort((a, b) => a.next < b.next ? -1 : 1), cand = recurCandidates(), SS = schedStats(), ser = seriesCard();
  const topY = SS.exp.slice().sort((a, b) => SS.pm(b) - SS.pm(a)).slice(0, 3);
  const sum = SS.exp.length || SS.debts.length || SS.inc.length ? '<div class="ss-sum"><div><small>Витрати на місяць</small><b class="num">' + eur(SS.mExp) + '</b></div><div><small>Витрати на рік</small><b class="num">' + eur(SS.mExp * 12) + '</b></div>' +
      (SS.mDebt ? '<div><small>Платежі за боргами</small><b class="num">' + eur(SS.mDebt) + '</b><small>на місяць</small></div>' : "") + (SS.mInc ? '<div><small>Надходження</small><b class="num">' + eur(SS.mInc) + '</b><small>на місяць</small></div>' : "") + '</div>' +
    (WK.on() && SS.mExp && workRate(curMonth()) ? '<p class="muted" style="font-size:13px;margin:-4px 0 10px">⏱ Регулярні витрати коштують ≈ ' + workStr(SS.mExp, curMonth()) + ' вашої роботи щомісяця.</p>' : "") +
    (topY.length > 1 ? '<p class="muted" style="font-size:13px;margin:0 0 10px">Найдорожчі за рік: ' + topY.map(x => esc(schedTitle(x).replace(/<[^>]+>/g, "")) + " " + eur(SS.pm(x) * 12)).join(" · ") + '. Перевірте, чи всім цим ще користуєтеся.</p>' : "") +
    (SS.up.length ? '<div class="warnbox" style="margin:0 0 12px;display:block">' + SS.up.map(u => '<div class="ss-up">⬆ ' + esc(schedTitle(u.s).replace(/<[^>]+>/g, "")) + ': подорожчало з ' + eur(u.from) + ' до ' + eur(u.to) + ' (з ' + shortDate(u.since) + ')</div>').join("") + '</div>' : "") : "";
  const dn = dueNext(); openSheet("Регулярні платежі", (dn ? '<button type="button" class="card du-b" id="scDue" data-noi18n><span class="du-bi">🔔</span><span><b>' + L("Найближчі списання") + '</b><small>' + dueSpan(dn) + ' · <span class="num">' + eur(dn.sum) + '</span></small></span><span class="chev">' + IC.chev + '</span></button>' : "") + ser + sum + (list.length
      ? '<div class="list" style="margin-bottom:12px">' + list.map(s => schedRow(s, 'data-sid="' + s.id + '"')).join("") + '</div>'
      : '<p class="muted" style="margin-top:0">Оренда, зарплата, підписки: додайте їх один раз, і програма сама запише транзакцію в потрібний день.</p>') +
    '<button class="btn wide" id="scAdd">＋ Новий регулярний платіж</button>' +
    (cand.length ? '<h3 class="lh" style="margin-top:20px">Схоже на регулярні</h3><p class="muted" style="font-size:13px;margin:-4px 0 8px">Ці платежі були щомісяця приблизно в той самий день. Додайте їх, щоб програма сама відкладала на них гроші.</p><div class="list">' +
      cand.map((c, i) => '<div class="row-i" data-cand="' + i + '">' + (c.to ? avatar("💳", "#7b5cf0") : c.cat && catById(c.cat) ? avatar(catIcon(catById(c.cat)), hue(c.cat)) : avatar(IC.swap, "#8b92a1")) +
        '<div class="m" data-noi18n><div class="t">' + esc(c.name || "?") + '</div><div class="st w">≈ ' + (c.amt > 0 ? "+" : "") + eur(Math.abs(c.amt)) + ' · ' + LT("щомісяця {d}-го", { d: c.day }) + '</div></div><div class="r"><span class="chip">Додати</span></div></div>').join("") + '</div>' + (cand.length > 1 ? '<button type="button" class="btn sec wide" id="scAll" style="margin-top:10px">Додати всі</button>' : "") : ""), el => {
    q(el,"#scAdd").onclick = () => txSheet(null, { rep:"monthly" }); if (q(el,"#scDue")) q(el,"#scDue").onclick = dueSheet;
    if (q(el,"#scAll")) q(el,"#scAll").onclick = () => { cand.forEach(c => { const s = { id:rid(), amt:c.amt, acc:c.acc, cat:c.to ? null : c.cat || null, payee:c.to ? "" : c.payee, memo:"", freq:"monthly", next:c.next, day:c.day }; if (c.to) s.to = c.to; S.meta.sched.push(s); replanCat(c.to ? (accById(c.to) || {}).payCat : c.cat); }); markDirty("meta"); note("Додано регулярних платежів: " + cand.length); haptic(); refresh(); schedSheet(); toast("Додано. Програма сама запише їх у потрібний день"); };
    el.querySelectorAll("[data-act=serConv]").forEach(b => b.onclick = () => { seriesToSched(b.dataset.id); schedSheet(); });
    el.querySelectorAll("[data-cand]").forEach(r => r.onclick = () => { const c = cand[+r.dataset.cand];
      txSheet(null, { rep:"monthly", kind: c.to ? "xfer" : c.amt > 0 ? "in" : "out", amt:c.amt, acc:c.acc, to:c.to, cat:c.to ? "" : c.cat, payee:c.to ? "" : c.payee, date:c.next }); });
    el.querySelectorAll("[data-sid]").forEach(r => r.onclick = () => txSheet(null, null, r.dataset.sid));
  });
}

/* ---------- Kategorie ---------- */
function payDebt(accId, rep){
  const a = accById(accId); if (!a) return;
  const cat = catById(a.payCat), tg = cat && cat.target, p = compute(curMonth()).per[a.payCat], owed = Math.max(0, -accBalance(accId));
  const plan = tg && tg.type === "monthly" && tg.amt ? Math.min(owed, tg.amt) : 0;
  const sug = rep ? plan : p && p.available > 0 ? Math.min(owed, p.available) : plan;
  txSheet(null, { kind:"xfer", to:accId, amt:-sug, pay:true, rep: rep || "" });
}
const debtSched = accId => S.meta.sched.find(s => s.to === accId && s.next && FREQ[s.freq]);
function catSheet(catId){
  const c = catById(catId); if (!c) return;
  const C = compute(S.month), p = C.per[catId];
  const prev = compute(addMonth(S.month, -1)).per[catId];
  const tg = c.target || {}, pay = !!(c.pay && accById(c.pay)), auto = pay ? debtSched(c.pay) : null;
  const chips = [];
  if (p.under > 0) chips.push([pay ? "За планом" : "Для цілі", p.assigned + p.under]);
  if (prev.assigned && prev.assigned !== p.assigned) chips.push(["Як минулого місяця", prev.assigned]);
  if (!pay && prev.activity < 0) chips.push(["Витрачено минулого місяця", -prev.activity]);
  if (C.rta > 0) chips.push(["+ увесь залишок", p.assigned + C.rta]);
  if (pay && p.available < 0) chips.push(["Покрити перевитрату", p.assigned - p.available]);
  if (p.assigned) chips.push([pay ? "Прибрати резерв" : "Прибрати розподіл", 0]);
  const types = pay ? [["","Немає"],["monthly","Щомісяця"],["date","Погасити до"]] : [["","Немає"],["monthly","Щомісяця"],["date","До дати"],["balance","Накопичити"]];
  const mon = MONTHS_LOC[+S.month.slice(5,7)-1] + " " + S.month.slice(0,4);
  openSheet(catIcon(c) + " " + c.name, `
    <div class="stats num">${pay
      ? '<div><small>Борг</small><b style="color:' + (p.debt ? "var(--neg-t,var(--neg))" : "var(--pos-t,var(--pos))") + '">' + eur(p.debt) + '</b></div><div><small>Сплачено за місяць</small>' + eur(p.paid || 0) + '</div><div><small>Зарезервовано</small><b>' + eur(p.available) + '</b></div>'
      : '<div><small>На початок</small>' + eur(p.start) + '</div><div><small>Витрачено</small>' + eur(p.activity) + '</div><div><small>Доступно</small><b style="color:' + (p.available < 0 ? "var(--neg-t,var(--neg))" : p.available ? "var(--pos-t,var(--pos))" : "inherit") + '">' + eur(p.available) + '</b></div>'}</div>
    ${pay ? "" : coverHtml(catId)}
    ${pay ? '<p class="muted" style="font-size:12.5px;margin:-4px 2px 12px">«Зарезервовано» — це гроші, відкладені в бюджеті на цей борг. Це ще не платіж: він з’явиться в транзакціях, коли ви натиснете «Записати платіж».</p>' +
      '<div class="row" style="margin-bottom:' + (auto ? 6 : 14) + 'px"><button class="btn" id="cPay">Записати платіж</button><button class="btn sec" id="cAuto">🔁 ' + (auto ? "Змінити автоплатіж" : "Автоплатіж") + '</button></div>' +
      (auto ? '<p class="muted" style="font-size:12.5px;margin:0 2px 14px">Автоплатіж: ' + eur(-auto.amt) + ", " + FREQ[auto.freq].toLowerCase() + ", наступний " + shortDate(auto.next) + '.</p>' : "") : ""}
    <div class="f"><label>${pay ? "Зарезервувати в бюджеті в " + mon : "Розподілено в " + mon}</label>
      <div class="row"><input type="text" id="cAsg" class="num" inputmode="decimal" value="${amtStr(p.assigned)}" placeholder="0,00"><button class="btn" style="flex:none" id="cAsgOk">OK</button></div></div>
    ${chips.length ? '<div class="chips">' + chips.map(([l, cv], i) => '<button data-i="' + i + '">' + esc(l) + ': ' + eur(cv) + '</button>').join("") + '</div>' : ""}
    <div class="row"><button class="btn sec" id="cMove">⇄ Перемістити гроші</button><button class="btn sec" id="cTx">☰ ${pay ? "Платежі" : "Транзакції"}</button></div>
    <button class="btn sec wide" id="cEdit" style="margin-top:8px">✎ Назва, іконка, група, видалення</button>
    <div class="sep"></div>
    <h3>${pay ? "План погашення" : "Ціль"}</h3>
    <div class="seg" id="gType">${types.map(([tv, l]) => '<button data-v="' + tv + '">' + l + '</button>').join("")}</div>
    <div id="gBox">
      <div class="row"><div class="f" id="gAmtF"><label id="gAmtL">Сума, €</label><input type="text" id="gAmt" inputmode="decimal" value="${pay && tg.type === "date" ? "" : amtStr(tg.amt)}"></div>
      <div class="f" id="gMonthF"><label>До місяця</label><input type="month" id="gMonth" value="${tg.month || addMonth(S.month, 6)}"></div></div>
      ${pay && !auto ? '<div class="f" id="gFromF"><label for="gFrom">Перший платіж</label><input type="month" id="gFrom" value="' + (tg.from > curMonth() ? tg.from : curMonth()) + '" min="' + curMonth() + '"></div>' : ""}
      <label class="chk" id="gOptF"><input type="checkbox" id="gOpt"><span id="gOptL"></span></label>
      <div class="f" id="gRepF"><label for="gRep">Повторювати</label><select id="gRep">${[[0, "Ні, один раз"], [3, "Кожні 3 місяці"], [6, "Кожні 6 місяців"], [12, "Щороку"]].map(([v, l]) => '<option value="' + v + '"' + ((tg.repeat ? repN(tg) : 0) === v ? " selected" : "") + '>' + l + '</option>').join("")}</select></div>
      <label class="chk" id="gMustF"><input type="checkbox" id="gMust"${c.must ? " checked" : ""}><span>Обов’язковий платіж — планувати в бюджеті самостійно</span></label>
      <p class="muted" id="gNote" style="font-size:12.5px;margin:0 0 12px"></p>
    </div>
    <button class="btn sec wide" id="gSave">${pay ? "Зберегти план" : "Зберегти ціль"}</button>`, el => {
    const applyAsg = cents => {
      if (isNaN(cents) || cents < 0) return toast("Перевірте суму");
      setAssigned(S.month, catId, cents);
      note((cents ? (pay ? "Зарезервовано " : "Розподілено ") + eur(cents) : "Прибрано розподіл") + " · " + c.name);
      closeSheet(); refresh(); toast(cents ? (pay ? "Зарезервовано " : "Розподілено ") + eur(cents) : "Розподіл прибрано");
    };
    bindCover(el, catId);
    q(el,"#cAsgOk").onclick = () => applyAsg(q(el,"#cAsg").value.trim() ? parseAmt(q(el,"#cAsg").value) : 0);
    q(el,"#cAsg").addEventListener("keydown", e => { if (e.key === "Enter") q(el,"#cAsgOk").click(); });
    el.querySelectorAll(".chips button").forEach(b => b.onclick = () => applyAsg(chips[+b.dataset.i][1]));
    q(el,"#cMove").onclick = () => moveSheet(catId);
    if (q(el,"#cEdit")) q(el,"#cEdit").onclick = () => { closeSheet(); setTimeout(() => editCatSheet(catId), 0); };
    q(el,"#cTx").onclick = () => { closeSheet(); txClear(); if (pay) S.accFilter = c.pay; else S.catFilter = catId; S.tab = "tx"; refresh(); };
    if (pay){ q(el,"#cPay").onclick = () => payDebt(c.pay); q(el,"#cAuto").onclick = () => auto ? txSheet(null, null, auto.id) : payDebt(c.pay, "monthly"); }
    let type = types.some(x => x[0] === tg.type) && (tg.amt || pay) ? tg.type : "";
    const setT = tv => {
      type = tv; [...q(el,"#gType").children].forEach(b => b.classList.toggle("on", b.dataset.v === tv));
      q(el,"#gBox").hidden = !tv; q(el,"#gAmtF").hidden = pay && tv === "date"; q(el,"#gMonthF").hidden = tv !== "date";
      q(el,"#gAmtL").textContent = tv === "monthly" ? "Щомісяця, €" : "Потрібна сума, €";
      q(el,"#gOptF").hidden = pay || tv !== "monthly"; q(el,"#gRepF").hidden = pay || tv !== "date"; q(el,"#gMustF").hidden = pay || tv !== "monthly";
      q(el,"#gOptL").textContent = "Поповнювати до цієї суми (враховувати залишок)";
      q(el,"#gOpt").checked = !!tg.refill;
      q(el,"#gNote").textContent = pay ? (tv === "monthly" ? "Стільки резервувати щомісяця, доки борг не буде покрито." : "Програма сама порахує щомісячну суму, щоб покрити борг до цієї дати.")
        : tv === "balance" ? "Без терміну: видно, скільки вже накопичено." : tv === "date" ? "Програма порахує, скільки відкладати щомісяця, щоб встигнути. Для страховки, податку чи внеску виберіть, як часто повторювати." : "";
    };
    segBind(q(el,"#gType"), setT); setT(type);
    q(el,"#gSave").onclick = () => {
      if (!type) delete c.target;
      else if (pay && type === "date") c.target = { type, amt:1, month: q(el,"#gMonth").value || addMonth(S.month, 6) };
      else {
        const a = parseAmt(q(el,"#gAmt").value); if (!a || isNaN(a) || a <= 0) return toast("Введіть суму");
        c.target = { type, amt:a };
        if (type === "date"){ c.target.month = q(el,"#gMonth").value || addMonth(S.month, 6); const rp = +q(el,"#gRep").value; if (rp) c.target.repeat = rp; }
        if (type === "monthly" && !pay && q(el,"#gOpt").checked) c.target.refill = true;
        if (type === "monthly" && !pay && q(el,"#gMust").checked){ if (!c.must){ c.must = true; [curMonth(), maxMonth()].forEach(m => { const D = (S.meta.autoDone || {})[m]; if (D) delete D[c.id]; }); } } else delete c.must;
      }
      if (c.target && q(el,"#gFrom")){ const fr = q(el,"#gFrom").value; if (fr > curMonth()) c.target.from = fr; }
      replanCat(c.id);
      markDirty("meta"); note((pay ? "План погашення · " : "Ціль · ") + c.name); closeSheet(); refresh(); toast("Збережено");
    };
  });
}
const GOAL_IC = ["🎯","📱","💻","✈️","🏖️","🏠","🚗","🎁","🛡️","🎓","💍","🎮","👶","🐶","🩺","🎄"];
function goalSheet(id){                      // нова ціль або редагування: іконка, сума, вже відкладено, строк; поповнити й видалити
  const c = id ? catById(id) : null, tg = c ? c.target || {} : {}, nowM = curMonth(), P = c ? compute(nowM).per[c.id] : null;
  let icon = c ? catIcon(c) : "🎯", mode = c && tg.type === "balance" ? "none" : "date";
  const rta = compute(nowM).rta;
  openSheet(c ? "Ціль" : "Нова ціль", `
    ${c ? '<div class="card gl-top"><div class="gl-ic">' + icon + '</div><div><b class="num">' + eur(Math.max(0, P.available)) + '</b> <span class="muted">з ' + eur(tg.amt || 0) + '</span><div class="pb"><i style="width:' + Math.round(clamp01(Math.max(0, P.available) / (tg.amt || 1)) * 100) + '%"></i></div></div></div>' : ""}
    <div class="f"><label>Іконка</label><div class="emojis gl-em">${GOAL_IC.map(e => '<button type="button" data-e="' + e + '"' + (e === icon ? ' class="on"' : "") + '>' + e + '</button>').join("")}</div></div>
    <div class="f"><label for="glName">Назва</label><input type="text" id="glName" placeholder="напр. Новий телефон" maxlength="40" value="${c ? esc(c.name) : ""}"></div>
    <div class="f"><label for="glAmt">Скільки потрібно, €</label><input type="text" id="glAmt" inputmode="decimal" placeholder="0,00" value="${tg.amt ? amtStr(tg.amt) : ""}"></div>
    ${c ? "" : '<div class="f"><label for="glHave">Уже відкладено, € <small class="muted">(необов’язково)</small></label><input type="text" id="glHave" inputmode="decimal" placeholder="0,00"><small class="muted">Візьметься з «Готово до розподілу» (зараз ' + eur(rta) + ')</small></div>'}
    <div class="seg" id="glMode"><button data-v="date"${mode === "date" ? ' class="on"' : ""}>До дати</button><button data-v="none"${mode === "none" ? ' class="on"' : ""}>Без строку</button></div>
    <div class="f" id="glMonthF" style="margin-top:10px"><label for="glMonth">Коли потрібні гроші</label><input type="month" id="glMonth" min="${addMonth(nowM, 1)}" value="${tg.month || addMonth(nowM, 6)}"></div>
    <div class="info" id="glInfo"></div>
    <button class="btn wide" id="glOk">${c ? "Зберегти" : "Створити ціль"}</button>
    ${c ? '<div class="row" style="margin-top:8px"><input type="text" id="glAdd" inputmode="decimal" placeholder="Додати, €"><button class="btn sec" style="flex:none" id="glAddB">＋ Поповнити</button></div><button class="btn danger wide" id="glDel" style="margin-top:14px">Видалити ціль</button>' : ""}`, el => {
    const info = () => {
      const amt = parseAmt(q(el,"#glAmt").value) || 0, have = c ? Math.max(0, P.available) : Math.max(0, parseAmt((q(el,"#glHave") || {}).value || "") || 0), left = Math.max(0, amt - have);
      q(el,"#glMonthF").hidden = mode !== "date";
      let t = "";
      if (amt && mode === "date"){ const n = Math.max(1, monthDiff(nowM, q(el,"#glMonth").value || addMonth(nowM, 6)) + 1); t = left ? "Відкладати ≈ " + eur(Math.ceil(left / n)) + " на місяць · " + n + " " + plural(n, "місяць", "місяці", "місяців") : "Сума вже є ✓"; }
      else if (amt) t = left ? "Без строку: відкладайте, скільки зможете. Лишилось " + eur(left) + "." : "Сума вже є ✓";
      q(el,"#glInfo").textContent = t; q(el,"#glInfo").hidden = !t;
    };
    el.querySelectorAll(".gl-em [data-e]").forEach(b => b.onclick = () => { icon = b.dataset.e; el.querySelectorAll(".gl-em [data-e]").forEach(x => x.classList.toggle("on", x === b)); haptic(); });
    segBind(q(el,"#glMode"), v => { mode = v; info(); });
    ["#glAmt", "#glHave", "#glMonth"].forEach(k => { const x = q(el, k); if (x) x.addEventListener("input", info); });
    info();
    q(el,"#glOk").onclick = () => {
      const name = q(el,"#glName").value.trim(), a = parseAmt(q(el,"#glAmt").value);
      if (!name) return toast("Введіть назву");
      if (!a || isNaN(a) || a <= 0) return toast("Введіть суму");
      const target = mode === "date" ? { type:"date", amt:a, month: q(el,"#glMonth").value || addMonth(nowM, 6) } : { type:"balance", amt:a };
      if (c && tg.repeat && mode === "date") target.repeat = tg.repeat;
      if (c){ c.name = name; c.icon = icon; c.target = target; markDirty("meta"); note("Змінено ціль «" + name + "»"); closeSheet(); refresh(); return toast("Збережено"); }
      const cat = { id:rid(), name, icon, target };
      let g = S.meta.groups.find(x => !x.debts && /ціл|накопич/i.test(x.name));
      if (!g){ g = { id:rid(), name:"Цілі та накопичення", cats:[] }; S.meta.groups.push(g); }
      g.cats.push(cat);
      const have = parseAmt(q(el,"#glHave").value); if (have > 0) setAssigned(nowM, cat.id, have);
      markDirty("meta"); note("Нова ціль «" + name + "»"); closeSheet(); refresh(); toast(have > 0 ? "Ціль створено · відкладено " + eur(have) : "Ціль створено");
    };
    if (!c) return;
    q(el,"#glAddB").onclick = () => { const v = parseAmt(q(el,"#glAdd").value); if (!v || v <= 0) return toast("Введіть суму");
      setAssigned(nowM, c.id, ((S.meta.assigned[nowM] || {})[c.id] || 0) + v); markDirty("meta"); note("Поповнено ціль «" + c.name + "»: " + eur(v)); closeSheet(); refresh(); toast("+" + eur(v) + " → " + c.name); };
    q(el,"#glDel").onclick = () => {
      const av = Math.max(0, P.available), used = allTx().some(t => t.cat === c.id || (t.split && t.split.some(x => x.cat === c.id)));
      confirmSheet("Видалити ціль «" + c.name + "»?" + (av ? " " + L("Відкладені") + " " + eur(av) + " " + L("повернуться в «Готово до розподілу».") : ""), "Видалити", () => {
        if (used){ c.hidden = true; delete c.target; if (av) setAssigned(nowM, c.id, ((S.meta.assigned[nowM] || {})[c.id] || 0) - P.available); }   // є операції — сховати, гроші повернути
        else { const g = S.meta.groups.find(x => x.cats.includes(c)); if (g) g.cats.splice(g.cats.indexOf(c), 1); for (const m in S.meta.assigned){ delete S.meta.assigned[m][c.id]; if (!Object.keys(S.meta.assigned[m]).length) delete S.meta.assigned[m]; } }
        markDirty("meta"); note("Видалено ціль «" + c.name + "»"); refresh(); toast("Ціль видалено");
      });
    };
  });
}
function moveSheet(catId){
  const c = catById(catId), C = compute(S.month), p = C.per[catId];
  openSheet("Перемістити гроші", `
    <div class="seg" id="mDir"><button data-v="from" class="on">З «${esc(c.name)}»</button><button data-v="to">У «${esc(c.name)}»</button></div>
    <div class="f"><label>Сума, €</label><input type="text" id="mAmt" class="amtin num" inputmode="decimal" value="${p.available > 0 ? amtStr(p.available) : p.available < 0 ? amtStr(-p.available) : ""}"></div>
    <div class="f"><label id="mOtherL">Куди</label><select id="mOther"><option value="rta">💰 Готово до розподілу</option>${catOptions("", false).replace('<option value="">— виберіть категорію —</option>', "")}</select></div>
    <button class="btn wide" id="mGo">Перемістити</button>`, el => {
    let dir = "from";
    segBind(q(el,"#mDir"), v => { dir = v; q(el,"#mOtherL").textContent = v === "from" ? "Куди" : "Звідки"; });
    q(el,"#mGo").onclick = () => {
      const a = parseAmt(q(el,"#mAmt").value), other = q(el,"#mOther").value;
      if (!a || isNaN(a) || a <= 0) return toast("Введіть суму");
      if (other === catId) return toast("Виберіть іншу категорію");
      { const src = dir === "from" ? catId : other, have = src === "rta" ? Infinity : Math.max(0, C.per[src].available); if (a > have){ q(el,"#mAmt").value = have ? amtStr(have) : ""; return toast(have ? "Там лише " + eur(have) : "У цій категорії немає вільних грошей"); } }
      const asg = S.meta.assigned[S.month] || {};
      const delta = dir === "from" ? -a : a;
      setAssigned(S.month, catId, (asg[catId] || 0) + delta);
      if (other !== "rta") setAssigned(S.month, other, ((S.meta.assigned[S.month] || {})[other] || 0) - delta);
      note("Переміщено " + eur(a) + (dir === "from" ? " з «" : " у «") + c.name + "»");
      closeSheet(); refresh(); toast("Переміщено " + eur(a));
    };
  });
}
/* ---------- Одержувачі: назви, категорії, підказки ----------
   S.meta.payeeCat — категорія для назви, S.meta.payHide — не показувати в підказках, S.meta.payAlias — стара назва → нова (для майбутніх виписок). */
const payClean = p => String(p).replace(/^(visa|girocard|mastercard|ec|lastschrift)[\s*:]+/i, "").trim() || String(p);
const BRANDS = /(^| )(rewe|lidl|aldi|edeka|netto|penny|kaufland|norma|tegut|dm|rossmann|müller|hit|mix ?markt|mcdonald ?s?|burger king|kfc|subway|starbucks|amazon|paypal|ikea|zara|primark|uber|bolt|voi|lime|dott|shell|aral|esso|jet|dhl|hermes|telekom|vodafone|telefonica|netflix|spotify|apple|mvg|woolworth|saturn|mediamarkt|media markt|obi|bauhaus|hornbach|toom|allguth|yorma|klarna|check24|douglas|deichmann|flixbus|сільпо|атб|новус|фора)( |$)/;
function payStats(){ const R = {}; for (const t of allTx()){ if (!t.payee || t.sys) continue; const o = R[t.payee] = R[t.payee] || { n:0, last:"", unc:0 }; o.n++; if (t.date > o.last) o.last = t.date; if (isUnc(t)) o.unc++; } return R; }
/* Ключ магазину: відомий бренд або перше слово; однослівні назви збігаються з усіма, що починаються так само */
function payTwins(P){
  const by = {}, flat = s => s.replace(/ue/g, "u").replace(/ae/g, "a").replace(/oe/g, "o").replace(/ü/g, "u").replace(/ä/g, "a").replace(/ö/g, "o");
  Object.keys(P).forEach(p => {
    const w = normTxt(p).split(" ").filter(x => x.length >= 2 && !/^\d+$/.test(x) && !MK_NOISE.test(x)); if (!w.length) return;
    const br = normTxt(p).match(BRANDS), k = br ? br[2].replace(/ /g, "").replace(/s$/, "") : flat(w[0]).replace(/s$/, "");
    (by[k] = by[k] || []).push({ p, br: br ? br[2] : "", one: !!br || w.length === 1, two: flat(w[1] || "").slice(0, 6) });
  });
  const out = [];
  for (const k in by){
    const A = by[k]; if (A.length < 2) continue;
    const sets = A.some(x => x.one) ? [A] : Object.values(A.reduce((o, x) => { (o[x.two] = o[x.two] || []).push(x); return o; }, {}));
    sets.forEach(s => { if (s.length < 2) return;
      const score = x => (payClean(x.p) === x.p ? 4 : 0) + (/\d|\(|\*|,/.test(x.p) ? 0 : 2) + (x.p.length < 16 ? 2 : 0) + Math.min(1.9, P[x.p].n / 50);
      const names = s.slice().sort((a, b) => score(b) - score(a) || P[b.p].n - P[a.p].n).map(x => x.p);
      if (s[0].br && (payClean(names[0]) !== names[0] || names[0].length > 15)){ const b = s[0].br, nm = b.length < 3 ? b : b[0].toUpperCase() + b.slice(1); if (!names.includes(nm)) names.unshift(nm); }      // чистої назви ще немає — беремо сам бренд
      out.push({ main: names[0], rest: names.slice(1), n: names.slice(1).reduce((x, p) => x + P[p].n, 0), last: names.reduce((x, p) => P[p] && P[p].last > x ? P[p].last : x, "") }); });
  }
  return out.sort((a, b) => a.last < b.last ? 1 : a.last > b.last ? -1 : b.n - a.n);
}
function mergePayees(olds, main){              // усі операції зі старих назв → main; категорія, регулярні платежі й шаблони теж
  const set = new Set(olds.filter(p => p && p !== main)), pc = S.meta.payeeCat, al = S.meta.payAlias = S.meta.payAlias || {}; let n = 0;
  if (!set.size || !main) return 0;
  const keep = pc[main] !== undefined ? pc[main] : [...set].map(p => pc[p]).find(c => c !== undefined);
  allTx().filter(t => t.payee && set.has(t.payee)).forEach(t => { const x = clone(t); x.payee = main; putTx(x); n++; });
  S.meta.sched.forEach(s => { if (set.has(s.payee)) s.payee = main; }); (S.meta.tpl || []).forEach(x => { if (set.has(x.payee)) x.payee = main; });
  set.forEach(p => { delete pc[p]; if (normTxt(p)) al[p] = main; }); for (const k in al) if (set.has(al[k])) al[k] = main; delete al[main];
  if (keep !== undefined) pc[main] = keep; else delete pc[main];
  if (S.meta.payHide) S.meta.payHide = S.meta.payHide.filter(p => !set.has(p));
  markDirty("meta"); return n;
}
/* ---------- Справжня назва магазину: за PayPal чи Klarna і з банківської каші на кшталт «VISA INT*LAVAZZA DE» ---------- */
const SHOP_NM = [[/^lime ?bike|^lime( |$)/, "Lime"], [/^bolt( |$)/, "Bolt"], [/^dott( |$)/, "Dott"], [/^voi( |$)/, "Voi"], [/^uber eats/, "Uber Eats"], [/^uber( |$)/, "Uber"], [/^apple( |$)|^itunes/, "Apple"], [/^netflix/, "Netflix"], [/^spotify/, "Spotify"],
  [/^google( |$)/, "Google"], [/^amazon|^amzn/, "Amazon"], [/^ali ?express/, "AliExpress"], [/^temu( |$)/, "Temu"], [/^wolt( |$)/, "Wolt"], [/^lieferando/, "Lieferando"], [/^mc ?donald/, "McDonald’s"], [/^burger king/, "Burger King"], [/^kfc( |$)/, "KFC"], [/^subway/, "Subway"],
  [/^starbucks/, "Starbucks"], [/^pizza hut/, "Pizza Hut"], [/^rewe( |$)/, "REWE"], [/^lidl( |$)/, "Lidl"], [/^aldi( |$)/, "Aldi"], [/^edeka( |$)/, "EDEKA"], [/^netto( |$)/, "Netto"], [/^penny( |$)/, "Penny"], [/^kaufland/, "Kaufland"], [/^norma( |$)/, "Norma"], [/^mix ?markt/, "Mix Markt"],
  [/^hit( |$)/, "HIT"], [/^dm( |$)/, "dm"], [/^rossmann/, "Rossmann"], [/^woolworth/, "Woolworth"], [/^ikea( |$)/, "IKEA"], [/^obi( |$)/, "OBI"], [/^hagebau/, "Hagebaumarkt"], [/^media ?markt/, "MediaMarkt"], [/^saturn( |$)/, "Saturn"], [/^douglas/, "Douglas"], [/^tk maxx/, "TK Maxx"],
  [/^zara( |$)/, "Zara"], [/^h m( |$)/, "H&M"], [/^c a( |$)/, "C&A"], [/^best ?secret( |$)(?!logistik)/, "Bestsecret"], [/^zalando/, "Zalando"], [/^ebay/, "eBay"], [/^dhl( |$)/, "DHL"], [/^deutsche post/, "Deutsche Post"], [/^hermes( |$)/, "Hermes"], [/^db (vertrieb|automat|fern|regio)|^deutsche bahn/, "Deutsche Bahn"],
  [/^flix ?bus|^flix( |$)/, "FlixBus"], [/^(muenchner|münchner) verkehrs|^mvg( |$)/, "MVG"], [/^aral( |$)/, "ARAL"], [/^shell( |$)/, "Shell"], [/^esso( |$)/, "Esso"], [/^jet( |$)/, "JET"], [/^agip( |$)/, "Agip"], [/^allguth/, "Allguth"], [/^yormas?( |$)/, "Yorma"], [/^too ?good|^tgtg/, "Too Good To Go"],
  [/^telefonica/, "Telefonica"], [/^telekom( |$)/, "Telekom"], [/^vodafone/, "Vodafone"], [/^lotto24/, "Lotto24"], [/^check24/, "CHECK24"], [/^airbnb/, "Airbnb"], [/^booking( |$)/, "Booking.com"], [/^perplexity/, "Perplexity"], [/^openai|^chatgpt/, "ChatGPT"], [/^(claude|anthropic)( |$)/, "Claude"], [/^mono( |direct|bank)/, "Monobank"], [/^western union/, "Western Union"]];
const flatNm = s => normTxt(s).replace(/ue/g, "u").replace(/ae/g, "a").replace(/oe/g, "o").replace(/ü/g, "u").replace(/ä/g, "a").replace(/ö/g, "o").replace(/ß/g, "ss").replace(/ /g, "");
const UML = [[/m(?:ue|u)nchen/gi, "München"], [/\bsued\b/gi, "Süd"], [/baeckerei/gi, "bäckerei"], [/\bfuer\b/gi, "für"], [/\bwuertt/gi, "Württ"]];
function prettyShop(raw){
  let s = payClean(String(raw || "").trim()).replace(/^(?:kauf|zahlung) (?:bei|an) /i, "");
  s = s.replace(/^[A-Z]{3}\.(?=[A-Z])/, "").replace(/^SP\s(?=\S{3})/, "").replace(/\.?de\s?gmbh$/i, "");
  const bank = s !== String(raw || "").trim(), star = s.match(/^([A-Za-z0-9]{2,6})\s?\*\s?(.+)$/), hit = x => { const n = normTxt(x), h = SHOP_NM.find(([re]) => re.test(n)); return h && h[1]; };      // «INT*LAVAZZA»: платіжна служба * магазин
  const b = hit(s) || (star && hit(star[2])); if (b) return b;
  if (star) s = star[2];
  const long = String(raw || "").length >= 20;
  s = s.replace(/\(.*?\)/g, " ").replace(/[,;].*$/, "").replace(/\s(u\.|\+|&|\.)\s?co\b.*$/i, "").replace(/(^|\s)(gmbh|mbh|ag|kg|ohg|ug|e\.\s?v|ltd|inc|llc|limited|a\.\s?g|vvag|s\.?\s?a\.?(\s?r\.?\s?l)?|s\.?\s?c\.?\s?a|et cie|gm|vert(?:r)?iebs\w*)\.?(?=\s|$|[.,])/gi, " ").replace(/\b\w*\d{4,}\w*\b/g, "").replace(/\s(DE|DEU|GER)$/, "").replace(/\s{2,}/g, " ").trim();
  let w = s.split(" "); while (long && w.length > 1 && w[w.length - 1].length <= 2 && w.slice(0, -1).some(x => x.length > 3)) w.pop();      // хвіст, який обрізав банк
  s = w.join(" ").replace(/[\s.\-+]+$/, "").replace(/(\S{3,}) SE$/, "$1");
  if (s.length > 4 && s === s.toUpperCase() && (/[A-ZА-ЯІЇЄҐ]{4}/.test(s) || (bank && / /.test(s)))) s = s.split(/([\s\-.]+)/).map(x => x.length <= 2 ? x : x[0] + x.slice(1).toLowerCase()).join("");
  UML.forEach(([re, v]) => { s = s.replace(re, (m, o) => /^[A-ZÄÖÜ]/.test(m) || o === 0 ? v[0].toUpperCase() + v.slice(1) : v); });
  return s.slice(0, 40).trim() || String(raw || "");
}
const rawName = p => /^(visa|girocard|mastercard|ec|lastschrift)[\s*:]/i.test(p) || /\*/.test(p) || /(^|\s)(gmbh|ohg|kg|s\.a|\(publ\)|u\. co|\+ co)/i.test(p) || (p.length > 8 && p === p.toUpperCase() && /[A-Z]{4}/.test(p));
/* Що купили через PayPal чи Klarna. Банк розриває рядок виписки після 35 знаків: «Apple Se rvices» — склеюємо */
function realShop(t){
  if (!t || t.to || t.sys) return null;
  const p = normTxt(t.payee), via = /(^| )paypal( |$)/.test(p) ? "PayPal" : /(^| )klarna( |$)/.test(p) ? "Klarna" : ""; if (!via) return null;
  let m = String(t.memo || "").trim(), x;
  if (via === "Klarna"){ x = m.match(/purchase at (.+?)(?:\s+vorgelegt.*)?$/i); return x && !/^klarna/i.test(x[1]) ? { via, name: prettyShop(x[1]) } : null; }
  const cut = m[0] === "/" ? 22 : /^PP/.test(m) ? 21 : -1;
  if (cut > 0 && m[cut] === " " && (/[a-zäöüß]/.test(m[cut + 1] || "") || (/[A-Z]/.test(m[cut - 1]) && /[A-Z]/.test(m[cut + 1] || "")) || m[cut - 1] === ".")) m = m.slice(0, cut) + m.slice(cut + 1);
  if (/ablehnung|rücklastschrift|entgelt/i.test(m)) return { via, kind:"fee", name:via };
  if (/instant transfer|add to balance/i.test(m)) return { via, kind:"own", name:via };
  m = m.replace(/^\/?\s*(?:PP\.\d+\.PP\s*\/?)?[\s.]*/i, "").split(/\s+vorgelegt\b/i)[0].trim();
  if (/^paypal\s*\(/i.test(m)) return { via, kind:"rate", name:via };
  if (!m || /^,/.test(m)) return { via, kind:"none", name:via };
  if (/^paypal/i.test(m)) return { via, kind:"none", name:via };
  x = prettyShop(m.split(/,\s*I\s?h\s?r\b/i)[0].replace(/,\s*(Inc|Ltd|LLC)\.?$/i, "")); return x && x.length > 1 ? { via, name:x } : { via, kind:"none", name:via };
}
/* Якою назвою той самий магазин уже називає користувач («Bestsecret», «McDonald's») */
function ownNames(){
  const P = payStats(), R = {}; Object.keys(P).forEach(p => { if (rawName(p) || /[,;]/.test(p)) return; const k = flatNm(prettyShop(p)); if (p.length > 24 && flatNm(p) !== k) return; const ex = x => flatNm(x) === k ? 1 : 0; if (k && (!R[k] || ex(p) > ex(R[k]) || (ex(p) === ex(R[k]) && P[p].n > P[R[k]].n))) R[k] = p; }); return n => R[flatNm(n)] || n;
}
/* ---------- «Навести лад»: операції PayPal і Klarna — справжнім магазинам, банківські назви — короткі ---------- */
function tidyGroups(){                         // лише групи й назви, без підбору категорій — швидко
  const own = ownNames(), P = payStats(), pc = S.meta.payeeCat, G = {}, names = [];
  for (const t of allTx()){ const r = realShop(t); if (!r || r.kind === "own") continue;
    const nm = r.kind ? r.via : own(r.name), k = r.via + "|" + (r.kind || nm), o = G[k] = G[k] || { via:r.via, kind:r.kind || "", name:nm, L:[], sum:0 }; o.L.push(t); o.sum -= t.amt; }
  for (const p in P){ if (!rawName(p) || realVia(p)) continue; const to = own(prettyShop(p)); if (!to || to === p || to.length < 2) continue;
    if (pc[p] !== undefined && pc[to] !== undefined && (pc[p] === "rta") !== (pc[to] === "rta")) continue;      // дохід і витрати під одну назву не зводимо
    names.push({ p, to, n:P[p].n }); }
  return { groups: Object.values(G), names: names.sort((a, b) => b.n - a.n) };
}
function tidyData(){
  const T0 = tidyGroups(), names = T0.names, debt = allCats().find(c => !c.hidden && !c.pay && debtCat(c));
  const groups = T0.groups.map(o => { const now = {}; o.L.forEach(t => { const c = t.cat || ""; now[c] = (now[c] || 0) + 1; }); o.now = Object.keys(now).sort((a, b) => now[b] - now[a])[0] || "";
    const sg = o.kind === "rate" ? (debt || {}).id : o.kind === "none" ? null : o.kind === "fee" ? shopCat("Entgelt") : suggestCat({ id:"", payee:o.name, memo:"", amt:-1, acc:o.L[0].acc }); const c = catById(sg);
    o.to = c && !c.pay && sg !== o.now ? sg : ""; o.n = o.L.length; return o; }).sort((a, b) => (a.kind ? 1 : 0) - (b.kind ? 1 : 0) || b.n - a.n || b.sum - a.sum);
  return { groups, names, n: groups.filter(o => !o.kind || o.to).reduce((x, o) => x + o.n, 0) };
}
const realVia = p => /(^| )(paypal|klarna)( |$)/.test(normTxt(p));
function tidyApply(groups, names){
  const bs = budgetStart(), pc = S.meta.payeeCat, pp0 = pc.PayPal; let n = 0, ppN = pp0;
  groups.forEach(o => { const had = pc[o.name]; if (o.kind && !o.to) return; const c = o.to ? catById(o.to) : null;
    o.L.forEach(t0 => { const f = findTx(t0.id); if (!f) return; const t = clone(f.t), was = t.cat, m = t.date.slice(0, 7);
      if (!o.kind) t.payee = o.name;
      if (c && !t.split && was !== c.id){ t.cat = c.id;
        if (!t.hist && m >= bs && t.amt < 0 && was && catById(was)){ const A = S.meta.assigned[m] || {}, k = Math.min(-t.amt, Math.max(0, A[was] || 0)); if (k){ setAssigned(m, was, (A[was] || 0) - k); setAssigned(m, c.id, ((S.meta.assigned[m] || {})[c.id] || 0) + k); } } }      // гроші в бюджеті переїжджають разом з операцією
      putTx(t); n++; });
    if (o.kind){ if (c && o.kind === "none") ppN = c.id; } else if (c) pc[o.name] = c.id; else if ((catById(pc[o.name]) || {}).pay){ if (had === undefined || (catById(had) || {}).pay) delete pc[o.name]; else pc[o.name] = had; } });
  if (ppN === undefined) delete pc.PayPal; else pc.PayPal = ppN;
  const by = {}; names.forEach(x => (by[x.to] = by[x.to] || []).push(x.p)); for (const to in by) n += mergePayees(by[to], to);
  markDirty("meta"); return n;
}
function tidySheet(D0){
  const PM = D0 && D0.groups ? D0 : null, D = PM || tidyData(), nOp = n => n + " " + plural(n, "операція", "операції", "операцій"); let all = false; const off = new Set();
  if (!D.groups.length && !D.names.length) return toast("Назви вже в порядку");
  const sel = o => { const c = catById(o.now); return '<select data-g="' + D.groups.indexOf(o) + '" aria-label="' + esc(o.name) + '"><option value="">' + (c ? esc(c.pay ? L("Борг") : c.name) + " · " + L("без змін") : L("Не міняти")) + '</option>' + catOptions(o.to, false).replace(/^<option value="">.*?<\/option>/, "") + '</select>'; };
  const KIND = { rate: ["Розстрочка або «сплатити пізніше»", "Списує сам PayPal, часто однаковими сумами щомісяця"], none: ["Без назви магазину", "Банк її не передав. Часто це перекази людям"], fee: ["Комісія за повернене списання", "На рахунку не вистачило грошей"] };
  const row = o => { const c = catById(o.to || o.now), k = KIND[o.kind];
    return '<div class="td-r' + (k ? " td-k" : "") + '"><span class="td-i" data-i="' + D.groups.indexOf(o) + '">' + (c && !c.pay ? catIcon(c) : "🧾") + '</span><div class="td-m"><b' + (k ? '>' + k[0] : ' data-noi18n>' + (o.alt ? "≈ " : "") + esc(o.name)) + '</b><small>' + nOp(o.n) + ' · <span class="num">' + eur0(o.sum) + '</span></small>' + (k ? '<small>' + k[1] + '</small>' + (o.kind === "none" && o.via === "PayPal" ? '<button type="button" class="linkbtn td-o" data-pp>Дізнатися назви зі звіту PayPal</button>' : "") + '<button type="button" class="linkbtn td-o" data-o="' + D.groups.indexOf(o) + '">Показати операції</button>' : "") + '</div>' + sel(o) + '</div>'; };
  openSheet(PM ? "Звіт PayPal" : "Навести лад", '<p class="muted" style="margin-top:0">' + (PM ? LT("Знайдено {a} із {b} операцій без назви. Перевірте категорії й натисніть кнопку внизу.", { a: PM.found, b: PM.of }) + (D.groups.some(o => o.alt) ? " " + L("Позначені «≈» могли бути й іншим магазином: сума та дата збігаються з двома рядками.") : "") : D.groups.length ? "У виписці видно, що саме ви купували через PayPal і Klarna. Перевірте категорії, і програма розкладе операції по справжніх магазинах." : "Назви з банку стануть короткими й зрозумілими.") + '</p>' +
    ["PayPal", "Klarna"].map(v => { const L2 = D.groups.filter(o => o.via === v); return L2.length ? '<h3 class="lh"><span data-noi18n>' + v + '</span> · ' + nOp(L2.reduce((x, o) => x + o.n, 0)) + '</h3><div class="card td-c">' + L2.map(row).join("") + '</div>' : ""; }).join("") +
    (D.names.length ? '<h3 class="lh">' + L("Назви з банку") + ' · ' + D.names.length + '</h3><div class="card td-c" id="tdN"></div>' : "") +
    '<div class="txfoot"><button type="button" class="btn wide" id="tdGo"></button></div>', el => {
    const pick = () => D.names.filter(x => !off.has(x.p));
    const cnt = () => { const g = D.groups.filter(o => !o.kind || o.to).reduce((x, o) => x + o.n, 0), m = pick().reduce((x, o) => x + o.n, 0), b = q(el, "#tdGo"); b.disabled = !(g + m); b.textContent = (PM ? L("Підписати") : L("Навести лад")) + " · " + nOp(g + m); };
    const names = () => { const box = q(el, "#tdN"); if (!box) return; const L2 = all ? D.names : D.names.slice(0, 5);
      box.innerHTML = L2.map((x, i) => '<label class="td-n"><span class="td-m" data-noi18n><small>' + esc(x.p) + '</small><b>' + esc(x.to) + '</b></span><input type="checkbox" class="tg" data-n="' + i + '"' + (off.has(x.p) ? "" : " checked") + ' aria-label="' + esc(x.to) + '"></label>').join("") + (all || D.names.length <= 5 ? "" : '<button type="button" class="linkbtn" id="tdAll">' + L("Показати всі") + " (" + D.names.length + ')</button>');
      const b = q(el, "#tdAll"); if (b) b.onclick = () => { all = true; names(); }; };
    names(); cnt();
    el.addEventListener("change", e => { const s = e.target.closest("[data-g]"), c = e.target.closest("[data-n]");
      if (s){ const o = D.groups[+s.dataset.g]; o.to = s.value; const k = catById(o.to || o.now); q(el, '[data-i="' + s.dataset.g + '"]').textContent = k && !k.pay ? catIcon(k) : "🧾"; cnt(); }
      if (c){ const x = D.names[+c.dataset.n]; if (c.checked) off.delete(x.p); else off.add(x.p); cnt(); } });
    el.addEventListener("click", e => { if (e.target.closest("[data-pp]")) return ppSheet(); const b = e.target.closest("[data-o]"); if (!b) return; const L2 = D.groups[+b.dataset.o].L.slice().sort((x, y) => x.amt - y.amt), p = document.createElement("div"); p.className = "num td-x"; p.setAttribute("data-noi18n", ""); p.innerHTML = L2.slice(0, 40).map(t => '<span>' + shortDate(t.date).replace(/ 20(\d\d)$/, " $1") + '<b>' + eur(-t.amt) + '</b></span>').join(""); b.closest(".td-r").appendChild(p); b.remove(); });
    q(el, "#tdGo").onclick = () => { const n = tidyApply(D.groups, pick()); note((PM ? "Назви зі звіту PayPal: " : "Наведено лад у назвах: ") + n); haptic(); closeSheet(); refresh(); toast(L("Готово:") + " " + nOp(n)); };
  });
}
/* Нагадування у «Звітах → Витрати»: усе, що за PayPal, лежить в одній категорії */
function tidyCard(){
  const T0 = tidyGroups().groups, NN = S.meta.ppHide ? [] : ppNone(), G = S.meta.tidyHide ? [] : T0.filter(o => !o.kind).map(o => (o.n = o.L.length, o)).sort((a, b) => b.n - a.n);
  if (G.reduce((x, o) => x + o.n, 0) < 8) return NN.length >= 5 ? '<div class="tip td-t"><div class="tt"><b>' + LT("{n} PayPal без назви магазину", { n: nOp1(NN.length) }) + '</b><br>' + LT("Це {x}, про які звіт мовчить. Їх підпише звіт із PayPal.", { x: '<span class="num">' + eur0(NN.reduce((s, t) => s - t.amt, 0)) + '</span>' }) + '</div><div class="tb"><button class="btn small" data-act="ppRep">Як це зробити</button><button class="btn sec small" data-act="ppHide">Сховати</button></div></div>' : "";
  const pp = G.filter(o => o.via === "PayPal"), via = pp.length ? "PayPal" : "Klarna", X = pp.length ? pp : G, n = X.reduce((x, o) => x + o.n, 0);
  return '<div class="tip td-t"><div class="tt"><b>' + LT("За «{v}» сховано {n}", { v: via, n: X.length + " " + plural(X.length, "магазин", "магазини", "магазинів") }) + '</b><br>' + LT("{n} зараз під однією назвою, тому звіт неточний. У виписці видно справжні: {x}…", { n: nOp1(n), x: '<span data-noi18n>' + X.slice(0, 3).map(o => esc(o.name)).join(", ") + '</span>' }) + '</div><div class="tb"><button class="btn small" data-act="tidy">Розкласти</button><button class="btn sec small" data-act="tidyHide">Сховати</button></div></div>';
}
const nOp1 = n => n + " " + plural(n, "операція", "операції", "операцій");
/* ---------- Звіт PayPal (CSV): банк часто не передає назви магазину, а у звіті вона є. Шукаємо ту саму суму поруч за датою ---------- */
const PP_H = { date:/^(datum|date|дата)$/, time:/^(uhrzeit|time|час)$/, name:/^(name|ім я|назва)$/, desc:/^(beschreibung|description|typ|type|опис|тип)$/, cur:/^(währung|currency|валюта)$/, gross:/^(brutto|gross|betrag|amount|сума)$/, net:/^(netto|net)$/, id:/^(transaktionscode|transaktions id|transaction id|ідентифікатор операції)$/, ref:/^(zugehöriger transaktionscode|reference txn id|related transaction id)$/, status:/^(status|статус)$/, item:/^(artikelbezeichnung|item title|betreff|subject)$/ };
const PP_BANK = /bankgutschrift|bankeinzug|lastschrift|bank deposit|bank account|einzahlung|kreditkarte|card deposit|general card|debit card/i, PP_SKIP = /^(paypal( .*)?|bank( .*)?)$/i;
function ppParse(text){                        // null — це не звіт PayPal; інакше покупки: { date, name, amts (центи €), desc }
  text = String(text || "").replace(/^\uFEFF/, ""); const l0 = text.split(/\r?\n/)[0] || "", sep = ["\t", ",", ";"].sort((a, b) => l0.split(b).length - l0.split(a).length)[0], rows = csvRows(text, sep).filter(r => r.length > 5); if (rows.length < 2) return null;
  const h = rows[0].map(normTxt), C = {}; for (const k in PP_H) C[k] = h.findIndex(x => PP_H[k].test(x)); const code = i => rows.slice(1, 30).filter(r => /^[A-Z0-9]{15,20}$/.test(String(r[i] || "").trim())).length >= Math.min(20, rows.length - 1) * .8;
  if ((C.date < 0 || C.cur < 0 || C.id < 0 || C.name < 0 || (C.gross < 0 && C.net < 0)) && h.length === 18 && code(9)) Object.assign(C, { date:0, time:1, desc:3, cur:4, gross:5, net:7, id:9, name:11, ref:17 });      // інша мова: порядок стовпців той самий
  if (C.date < 0 || C.cur < 0 || C.id < 0 || C.name < 0 || (C.gross < 0 && C.net < 0) || !code(C.id)) return null;
  const S1 = rows.slice(1).map(r => String(r[C.date] || "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/)).filter(Boolean), us = S1.some(m => +m[2] > 12), dt = v => { const m = us && String(v || "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? m[3] + "-" + pad2(+m[1]) + "-" + pad2(+m[2]) : csvDate(v); }, cell = (r, i) => i < 0 ? "" : String(r[i] || "").trim();
  const R = rows.slice(1).map(r => { const n = C.net >= 0 ? csvAmt(cell(r, C.net)) : null, g = C.gross >= 0 ? csvAmt(cell(r, C.gross)) : null; return { date: dt(r[C.date]), at: cell(r, C.date) + cell(r, C.time), name: cell(r, C.name), item: cell(r, C.item), desc: cell(r, C.desc), cur: cell(r, C.cur).toUpperCase(), amt: g || n, id: cell(r, C.id), ref: cell(r, C.ref), st: cell(r, C.status) }; }).filter(x => x.date && x.amt && x.id && !/^(abgelehnt|storniert|denied|canceled|cancelled)/i.test(x.st));
  const by = {}; R.forEach(x => { by[x.id] = x; }); const root = x => { for (let i = 0; i < 5 && x.ref && by[x.ref] && by[x.ref] !== x; i++) x = by[x.ref]; return x; }, G = {}, loose = [];
  R.forEach(x => { const r = root(x), k = r.id; if (r === x && !(x.amt < 0) && (!x.name || PP_SKIP.test(x.name))) return loose.push(x); const o = G[k] = G[k] || { L: [] }; o.L.push(x); });
  Object.values(G).forEach(o => { const p = o.L.filter(x => x.amt < 0 && x.name && !PP_SKIP.test(x.name)).sort((a, b) => a.amt - b.amt)[0]; o.p = p; });
  loose.forEach(x => { const o = Object.values(G).find(g => g.p && g.p.at === x.at && g.L.some(y => y.cur === x.cur && Math.abs(y.amt) === Math.abs(x.amt))); if (o) o.L.push(x); });      // без зв’язку: той самий час і сума
  const E = Object.values(G).filter(o => o.p).map(o => { const eu = o.L.filter(x => x.cur === "EUR"), dep = eu.filter(x => x.amt > 0 && (PP_BANK.test(x.desc) || !x.name)), a = (dep.length ? dep : eu.filter(x => x.amt < 0)).map(x => Math.abs(x.amt)); return { date: o.p.date, name: o.p.name, item: o.p.item, desc: o.p.desc, amts: [...new Set(a)] }; }).filter(e => e.amts.length);
  return { E, n: R.length, from: R.reduce((m, x) => !m || x.date < m ? x.date : m, ""), to: R.reduce((m, x) => x.date > m ? x.date : m, "") };
}
const ppVia = t => !t.to && !t.sys && t.amt < 0 && (/(^| )paypal( |$)/.test(normTxt(t.payee)) || /(^|\/)\s*PP\.\d+\.PP/.test(t.memo || ""));
const ppNone = () => allTx().filter(t => { const r = t.amt < 0 && realShop(t); return r && r.via === "PayPal" && r.kind === "none"; });
/* Кожен рядок звіту — лише для однієї операції. Спершу операції, де магазин уже відомий: вони забирають свої рядки */
function ppMatch(P){
  const own = ownNames(), used = new Set(), gap = (t, e) => dayDiff(t.date, e.date), fits = (t, e) => e.amts.includes(-t.amt) && gap(t, e) >= -1 && gap(t, e) <= 12, none = ppNone(), nid = new Set(none.map(t => t.id)), M = [];
  allTx().filter(t => ppVia(t) && !nid.has(t.id)).forEach(t => { const r = realShop(t), k = flatNm(r && !r.kind ? r.name : prettyShop(t.payee)).slice(0, 5); if (r && r.kind) return; const c = P.E.filter(e => !used.has(e) && fits(t, e) && (flatNm(prettyShop(e.name)).slice(0, 5) === k || flatNm(e.name).includes(k))).sort((a, b) => Math.abs(gap(t, a) - 2) - Math.abs(gap(t, b) - 2))[0]; if (c) used.add(c); });
  const pairs = []; none.forEach(t => P.E.forEach(e => { if (!used.has(e) && fits(t, e)) pairs.push({ t, e, d: Math.abs(gap(t, e) - 2) }); })); pairs.sort((a, b) => a.d - b.d); const done = new Set();
  pairs.forEach(p => { if (done.has(p.t.id) || used.has(p.e)) return; const alt = pairs.some(x => x.t === p.t && x.e !== p.e && x.d - p.d < 2 && flatNm(prettyShop(x.e.name)) !== flatNm(prettyShop(p.e.name))); done.add(p.t.id); used.add(p.e); M.push({ t: p.t, e: p.e, alt }); });
  const G = {}; M.forEach(({ t, e, alt }) => { const nm = own(prettyShop(e.name)), k = flatNm(nm), o = G[k] = G[k] || { via: "PayPal", kind: "", name: nm, L: [], sum: 0, alt: 0 }; o.L.push(t); o.sum -= t.amt; if (alt) o.alt++; });
  const groups = Object.values(G).map(o => { const now = {}; o.L.forEach(t => { const c = t.cat || ""; now[c] = (now[c] || 0) + 1; }); o.now = Object.keys(now).sort((a, b) => now[b] - now[a])[0] || ""; const sg = suggestCat({ id:"", payee:o.name, memo:"", amt:-1, acc:o.L[0].acc }), c = catById(sg); o.to = c && !c.pay && sg !== o.now ? sg : ""; o.n = o.L.length; return o; }).sort((a, b) => b.n - a.n || b.sum - a.sum);
  return { groups, names: [], found: M.length, of: none.length, sum: none.reduce((s, t) => s - t.amt, 0) };
}
async function ppImport(file, text){
  const P = ppParse(text != null ? text : csvDecode(await file.arrayBuffer())); if (!P) return toast("Це не звіт PayPal: потрібен файл CSV зі сторінки «Aktivitäten herunterladen»");
  const M = ppMatch(P); if (!M.of) return toast("Операцій PayPal без назви немає"); if (!M.found) return openSheet("Звіт PayPal", '<p style="margin-top:0">' + LT("У звіті {n} (з {a} до {b}), але жодна не збіглася з операціями без назви. Перевірте, чи звіт охоплює потрібні місяці.", { n: nOp1(P.n), a: shortDate(P.from), b: shortDate(P.to) }) + '</p><button class="btn wide" data-x>Зрозуміло</button>');
  tidySheet(M);
}
function ppSheet(){                            // як отримати звіт і куди його додати
  const N = ppNone(), y0 = addMonth(curMonth(), -11) + "-01", ms = N.map(t => t.date).sort(), y = !ms.length ? "" : ms[0] > y0 ? ms[0].slice(0, 7) + "-01" : y0, old = N.filter(t => t.date < y0).length;
  openSheet("Звіт PayPal", (N.length ? '<p style="margin-top:0">' + LT("Банк не передав назву магазину для {n} на {x}. У звіті PayPal вона є: програма знайде ту саму суму й підпише операції.", { n: '<b>' + nOp1(N.length) + '</b>', x: '<b class="num">' + eur0(N.reduce((s, t) => s - t.amt, 0)) + '</b>' }) + '</p>' : '<p style="margin-top:0">Усі операції PayPal уже мають назви.</p>') +
    '<div class="card pp-s"><ol><li>' + L("Відкрийте сторінку звітів. Увійдіть у браузері, а не в додатку PayPal.") + '<a class="btn sec small" href="https://www.paypal.com/reports/dlog" target="_blank" rel="noopener">' + L("Відкрити PayPal") + '</a></li><li>' + (y ? LT("Виберіть період з {d} до сьогодні, усі операції та формат CSV. Тоді «Bericht erstellen».", { d: dMon(y) + " " + y.slice(0, 4) }) : L("Виберіть період, усі операції та формат CSV. Тоді «Bericht erstellen».")) + (old ? " " + LT("PayPal дає до 12 місяців за раз, тож старіші ({n}) підпише ще один звіт.", { n: nOp1(old) }) : "") + '</li><li>' + L("За кілька хвилин натисніть «Herunterladen» і додайте файл сюди.") + '</li></ol></div><label class="btn wide mv-file">Вибрати файл CSV<input type="file" id="ppF" accept=".csv,text/csv,text/plain,text/comma-separated-values" hidden></label><p class="muted" style="font-size:13px;margin:10px 4px 0">Файл читається лише на вашому пристрої. Перед змінами ви побачите список і зможете все скасувати.</p>', el => {
    q(el, "#ppF").onchange = e => { const f = e.target.files[0]; if (f) ppImport(f).catch(() => toast("Не вдалося прочитати файл")); }; });
}
let payTab = "all";
function rulesSheet(filter, tab){
  if (tab) payTab = tab;
  const pc = S.meta.payeeCat = S.meta.payeeCat || {}, P = payStats(), hid = new Set(S.meta.payHide || []), T = payTwins(P);
  const sysN = new Set(allTx().filter(t => t.sys && t.payee).map(t => t.payee)), nOf = k => P[k] ? P[k].n : 0;             // «Початковий баланс» і коригування — не одержувачі
  const keys = [...new Set(Object.keys(pc).concat(Object.keys(P)))].filter(k => P[k] || !sysN.has(k)).sort((a, b) => nOf(b) - nOf(a) || payClean(a).localeCompare(payClean(b), "uk", { sensitivity:"base" }));
  if (payTab === "twin" && !T.length || payTab === "hid" && !hid.size) payTab = "all";
  const TD = tidyGroups(), tdy = TD.names.length + TD.groups.filter(o => !o.kind).length;
  openSheet("Одержувачі", `
    <div class="seg" id="rlT"><button data-v="all">Усі</button><button data-v="twin">Схожі${T.length ? " · " + T.length : ""}</button><button data-v="hid">Приховані${hid.size ? " · " + hid.size : ""}</button></div>
    ${tdy ? '<button type="button" class="btn sec wide td-b" id="rlTidy">✨ ' + L("Навести лад") + ' · ' + tdy + '</button>' : ""}
    <p class="muted" id="rlI" style="font-size:13px;margin:10px 4px"></p>
    <label class="search rl-q">${IC.search}<input type="text" id="rlQ" placeholder="Пошук одержувача або категорії" value="${esc(filter || "")}" autocomplete="off"></label>
    <div id="rlL" style="margin-top:10px"></div>
    <button class="btn sec wide" id="rlAdd" style="margin-top:12px">＋ Нове правило</button>`, el => {
    const nOp = n => n + " " + plural(n, "операція", "операції", "операцій");
    const row = k => { const c0 = pc[k], rta = c0 === "rta", c = rta ? null : catById(c0), o = P[k];
      return '<div class="row-i" data-rule="' + esc(k) + '" role="button">' + (rta ? avatar("💰", "#2fd480") : c ? avatar(catIcon(c), hue(c.id)) : avatar(c0 ? "⚠️" : "🏷️", "#8b92a1")) +
        '<div class="m"><div class="t" data-noi18n>' + esc(k) + '</div><div class="st">' + (rta ? "Готово до розподілу" : c ? '<span data-noi18n>' + esc(c.name) + '</span>' : c0 ? '<span class="negl">категорію видалено</span>' : "без категорії") +
        (o ? " · " + nOp(o.n) : "") + (hid.has(k) && payTab !== "hid" ? " · " + "приховано" : "") + '</div></div>' + (payTab === "hid" ? '<button type="button" class="chip" data-show="' + esc(k) + '">Повернути</button>' : '<span class="chev">' + IC.chev + '</span>') + '</div>'; };
    const paint = () => {
      const f = q(el,"#rlQ").value.trim().toLowerCase(), hit = k => !f || k.toLowerCase().includes(f) || ((catById(pc[k]) || {}).name || "").toLowerCase().includes(f);
      el.querySelectorAll("#rlT button").forEach(b => b.classList.toggle("on", b.dataset.v === payTab));
      q(el,"#rlI").textContent = payTab === "twin" ? "Схоже, це ті самі магазини під різними назвами. Об’єднання перейменує операції, суми й категорії лишаться."
        : payTab === "hid" ? "Ці назви не з’являються в підказках, коли ви додаєте витрату. Операції з ними лишаються." : "Звідси беруться підказки й категорії. Торкніться назви, щоб перейменувати, об’єднати або прибрати з підказок.";
      if (payTab === "twin"){
        const L2 = T.map((g, i) => [g, i]).filter(([g]) => hit(g.main) || g.rest.some(hit));
        q(el,"#rlL").innerHTML = (L2.length > 1 ? '<button class="btn wide" id="rlAllT" style="margin-bottom:10px">Об’єднати всі (' + L2.length + ')</button>' : "") + (L2.length ? '<div class="list">' + L2.map(([g, i]) => '<div class="row-i tw" style="cursor:default"><div class="m"><div class="t" data-noi18n>' + esc(g.main) + '</div><div class="st" data-noi18n>← ' + g.rest.map(esc).join(", ") + '</div></div><button type="button" class="chip" data-tw="' + i + '">Об’єднати</button></div>').join("") + '</div>' : '<div class="empty">Нічого не знайдено</div>');
        const all = q(el,"#rlAllT"); if (all) all.onclick = () => confirmSheet(L("Об’єднати назви:") + " " + L2.length + "? " + L("Операції, суми й категорії лишаться. Дію можна скасувати."), "Об’єднати", () => { let n = 0; L2.forEach(([g]) => { n += mergePayees(g.rest, g.main); }); note("Об’єднано назви: " + L2.length); refresh(); rulesSheet("", "all"); toast(L("Об’єднано назв:") + " " + L2.length + " · " + nOp(n)); });
        return;
      }
      const ks = (payTab === "hid" ? keys.filter(k => hid.has(k)) : keys).filter(hit);
      q(el,"#rlL").innerHTML = ks.length ? '<div class="list">' + ks.slice(0, 400).map(row).join("") + '</div>' : '<div class="empty">' + (keys.length ? "Нічого не знайдено" : "Одержувачів ще немає. Вони з’являться, коли ви додасте операції.") + '</div>';
    };
    if (q(el,"#rlTidy")) q(el,"#rlTidy").onclick = tidySheet;
    paint(); q(el,"#rlQ").addEventListener("input", paint); segBind(q(el,"#rlT"), v => { payTab = v; paint(); });
    q(el,"#rlL").addEventListener("click", e => {
      const s = e.target.closest("[data-show]"); if (s){ S.meta.payHide = (S.meta.payHide || []).filter(p => p !== s.dataset.show); markDirty("meta"); note("Повернено в підказки: " + s.dataset.show); rulesSheet(q(el,"#rlQ").value, (S.meta.payHide.length ? "hid" : "all")); return toast("Знову в підказках"); }
      const m = e.target.closest("[data-tw]"); if (m){ const g = T[+m.dataset.tw], n = mergePayees(g.rest, g.main); note("Об’єднано в «" + g.main + "»: " + g.rest.join(", ")); haptic(); refresh(); const y = el.scrollTop; rulesSheet(q(el,"#rlQ").value, "twin"); const nw = document.querySelector(".sheet"); if (nw){ nw.style.animation = "none"; nw.scrollTop = y; } return toast(L("Об’єднано в") + " «" + g.main + "» · " + nOp(n)); }
      const r = e.target.closest("[data-rule]"); if (r) ruleSheet(r.dataset.rule);
    });
    q(el,"#rlAdd").onclick = () => ruleSheet(null);
  });
}
function ruleSheet(payee){
  const pc = S.meta.payeeCat, cur = payee != null ? pc[payee] || "" : "", hid = new Set(S.meta.payHide || []);
  const mine = p => allTx().filter(t => t.payee === p && !t.to && !t.sys && !t.split);
  const txs = payee != null ? mine(payee) : [], uncN = txs.filter(isUnc).length, P = payStats(), allN = payee != null && P[payee] ? P[payee].n : 0;
  const opts = catOptions(cur, false).replace('</option>', '</option><option value="rta"' + (cur === "rta" ? " selected" : "") + '>💰 Готово до розподілу (дохід)</option>');
  const key = payee != null ? merchKey({ payee }) : "", others = payee != null ? Object.keys(P).filter(p => p !== payee).sort((a, b) => ((merchKey({ payee:b }) === key) - (merchKey({ payee:a }) === key)) || payClean(a).localeCompare(payClean(b), "uk", { sensitivity:"base" })) : [];
  openSheet(payee != null ? "Одержувач" : "Нове правило", `
    <div class="f"><label for="rlP">${payee != null ? "Назва" : "Одержувач (як у виписці)"}</label><input type="text" id="rlP" value="${esc(payee || "")}" maxlength="60" placeholder="Напр.: REWE" autocomplete="off"></div>
    <div class="f"><label for="rlC">Категорія</label><select id="rlC">${opts}</select></div>
    ${txs.length ? '<label class="rl-all"><input type="checkbox" id="rlAll"> Змінити категорію й у ' + txs.length + ' ' + plural(txs.length, "транзакції", "транзакціях", "транзакціях") + ' цього одержувача</label>' : ""}
    ${payee != null ? '<label class="rl-all"><input type="checkbox" id="rlShow"' + (hid.has(payee) ? "" : " checked") + '> Показувати в підказках</label>' : ""}
    ${uncN ? '<p class="muted" style="font-size:13px;margin:6px 0 0">' + uncN + ' ' + plural(uncN, "транзакція", "транзакції", "транзакцій") + ' без категорії отримають її одразу.</p>' : ""}
    <button class="btn wide" id="rlOk" style="margin-top:14px">Зберегти</button>
    ${allN ? '<button class="btn sec wide" id="rlTx" style="margin-top:8px">☰ Операції (' + allN + ')</button>' : ""}
    ${allN && others.length ? '<div class="f" style="margin-top:14px"><label for="rlM">Це те саме, що…</label><select id="rlM"><option value="">' + L("Об’єднати з іншою назвою") + '</option>' + others.slice(0, 300).map(p => '<option value="' + esc(p) + '">' + esc(p) + '</option>').join("") + '</select></div>' : ""}
    ${payee != null && cur ? '<button class="btn danger wide" id="rlDel" style="margin-top:8px">Забути категорію</button>' : ""}`, el => {
    if (payee == null) setTimeout(() => q(el,"#rlP").focus(), 60);
    q(el,"#rlOk").onclick = () => {
      const np = q(el,"#rlP").value.trim(), c = q(el,"#rlC").value, all = !!(q(el,"#rlAll") && q(el,"#rlAll").checked), show = !q(el,"#rlShow") || q(el,"#rlShow").checked; let ren = 0;
      if (!np) return toast("Введіть одержувача"); if (!c && payee == null) return toast("Виберіть категорію");
      if (payee != null && np !== payee){ ren = mergePayees([payee], np); if (!allN){ if (pc[payee] !== undefined) pc[np] = pc[payee]; delete pc[payee]; } }
      if (q(el,"#rlShow")){ const H = (S.meta.payHide || []).filter(p => p !== np && p !== payee); if (!show) H.push(np); if (H.length || S.meta.payHide) S.meta.payHide = H; }
      let n = 0;
      if (c){
        const debt = c !== "rta" && catById(c) && catById(c).pay ? catById(c).pay : null;
        mine(np).forEach(t => {
          if (!(isUnc(t) || (all && t.cat !== c))) return;
          if (c === "rta" ? t.amt <= 0 : debt && t.amt >= 0) return;            // дохід — лише надходження, борг — лише платежі
          const f = findTx(t.id); if (!f) return; const x = clone(f.t);
          if (debt && !x.hist && x.acc !== debt){ x.to = debt; x.cat = null; x.memo = (x.payee && !normTxt(x.memo || "").includes(normTxt(x.payee)) ? [x.payee, x.memo] : [x.memo]).filter(Boolean).join(" · "); x.payee = ""; putTx(x); coverDebtPayment(x); }
          else { x.cat = c; putTx(x); }
          n++;
        });
        pc[np] = c;
      }
      markDirty("meta");
      note((ren ? "«" + payee + "» → «" + np + "»" : "Одержувач «" + np + "»") + (c ? ": " + (c === "rta" ? "Готово до розподілу" : catById(c).name) : "") + (n ? ", змінено транзакцій: " + n : ""));
      refresh(); rulesSheet("", "all"); toast(n ? "Збережено, змінено " + n + " " + plural(n, "транзакцію", "транзакції", "транзакцій") : ren ? L("Перейменовано операцій:") + " " + ren : "Збережено");
    };
    if (q(el,"#rlTx")) q(el,"#rlTx").onclick = () => { closeSheet(); txClear(); S.search = payee; S.tab = "tx"; refresh(); window.scrollTo(0, 0); };
    if (q(el,"#rlM")) q(el,"#rlM").onchange = e => { const main = e.target.value; if (!main) return;
      confirmSheet("«" + payee + "» → «" + main + "»: " + L("перейменувати операцій") + " — " + allN + ". " + L("Суми й категорії лишаться."), "Об’єднати", () => { const n = mergePayees([payee], main); note("Об’єднано в «" + main + "»: " + payee); refresh(); rulesSheet("", "all"); toast(L("Об’єднано в") + " «" + main + "» · " + n + " " + plural(n, "операція", "операції", "операцій")); }); };
    if (q(el,"#rlDel")) q(el,"#rlDel").onclick = () => confirmSheet("Забути категорію для «" + payee + "»? Уже записані транзакції не зміняться.", "Забути", () => { delete pc[payee]; markDirty("meta"); note("Забуто категорію «" + payee + "»"); refresh(); rulesSheet("", "all"); });
  });
}
/* Після зміни мови: перекласти стандартні назви категорій і груп (ті, що збігаються зі стандартними в будь-якій мові) */
function renamePlan(){
  const known = {}; Object.keys(I18N_NAMES).forEach(uk => { known[uk] = uk; known[I18N_NAMES[uk].de] = uk; known[I18N_NAMES[uk].en] = uk; });
  const out = [];
  S.meta.groups.forEach(g => { const k = known[g.name]; if (k && nameL(k) !== g.name) out.push([g, nameL(k), null]);
    g.cats.forEach(c => { if (c.pay){ const m = c.name.match(PAY_RE); if (m){ const nn = L("Погашення") + ": " + c.name.replace(PAY_RE, ""); if (nn !== c.name) out.push([c, nn, c]); } return; }
      const k2 = known[c.name]; if (k2 && nameL(k2) !== c.name) out.push([c, nameL(k2), c]); }); });
  return out;
}
function offerRename(){
  const plan = renamePlan(); if (!plan.length) return;
  openSheet("Перекласти назви стандартних категорій", '<p>' + plan.slice(0, 6).map(x => esc(x[0].name) + " → " + esc(x[1])).join("<br>") + (plan.length > 6 ? "<br>…" : "") + '</p><p class="muted" style="font-size:13px">Назви, які ви змінювали самі, залишаться як є.</p>' +
    '<div class="row"><button class="btn sec" data-x>Залишити</button><button class="btn" id="rnGo">Перекласти</button></div>', el => {
    q(el,"#rnGo").onclick = () => { plan.forEach(([o, nn, c]) => { if (c && !c.icon) c.icon = catIcon(c); o.name = nn; }); markDirty("meta"); note("Назви категорій перекладено"); closeSheet(); refresh(); toast("Назви категорій перекладено"); };
  });
}
function addCatSheet(gid){
  const gs = S.meta.groups.filter(g => !g.debts), g0 = S.meta.groups.find(g => g.id === gid) || gs[0] || S.meta.groups[0];
  let icon = "🏷️";
  openSheet("Нова категорія", `
    <div class="f"><label>Назва</label><input type="text" id="aName" maxlength="40" placeholder="Напр.: Кава"></div>
    <div class="f"><label>Група</label><select id="aGrp">${S.meta.groups.map(x => '<option value="' + x.id + '"' + (x === g0 ? " selected" : "") + '>' + esc(x.name) + '</option>').join("")}</select></div>
    <div class="f"><label>Іконка</label><div class="emojis" id="aIco">${EMOJIS.map(e => '<button type="button" data-e="' + e + '">' + e + '</button>').join("")}</div></div>
    <button class="btn wide" id="aOk">Додати категорію</button>`, el => {
    const n = q(el,"#aName"); setTimeout(() => n.focus(), 60);
    q(el,"#aIco").onclick = e => { const b = e.target.closest("button"); if (!b) return; icon = b.dataset.e; el.querySelectorAll("#aIco button").forEach(x => x.classList.toggle("on", x === b)); };
    const ok = () => { const v = n.value.trim(); if (!v) return toast("Введіть назву");
      const g = S.meta.groups.find(x => x.id === q(el,"#aGrp").value) || g0;
      g.cats.push({ id:rid(), name:v, icon, ts:Date.now() }); S.collapsed[g.id] = false; markDirty("meta"); note("Нова категорія «" + v + "»"); closeSheet(); refresh(); toast("Категорію додано"); };
    q(el,"#aOk").onclick = ok; n.addEventListener("keydown", e => { if (e.key === "Enter") ok(); });
  });
}
function editCatSheet(catId){
  const c = catById(catId); const g = S.meta.groups.find(g => g.cats.includes(c));
  const used = allTx().some(t => hasCat(t, catId)) || Object.values(S.meta.assigned).some(a => a[catId]) || S.meta.sched.some(x => x.cat === catId);
  const locked = !!(c.pay && accById(c.pay));
  let icon = catIcon(c);
  openSheet("Категорія", `
    <div class="f"><label>Іконка</label><div class="emojis" id="eIco">${EMOJIS.map(e => '<button data-e="' + e + '"' + (e === icon ? ' class="on"' : "") + '>' + e + '</button>').join("")}</div></div>
    <div class="f"><label>Назва</label><input type="text" id="eName" value="${esc(c.name)}" maxlength="40"></div>
    <div class="f"><label>Група</label><select id="eGrp">${S.meta.groups.map(x => '<option value="' + x.id + '"' + (x === g ? " selected" : "") + '>' + esc(x.name) + '</option>').join("")}</select></div>
    <button class="btn wide" id="eSave">Зберегти</button>
    <div class="row" style="margin-top:8px"><button class="btn sec" id="eHide">${c.hidden ? "Показати" : "Приховати"}</button>
    ${locked ? "" : '<button class="btn danger" id="eDel">' + (used ? "Видалити…" : "Видалити") + '</button>'}</div>
    ${locked ? '<p class="muted" style="font-size:12.5px">Ця категорія прив’язана до рахунку-боргу, тому видалити її не можна.</p>' : used ? '<p class="muted" style="font-size:12.5px">Категорія вже використовується. Під час видалення її транзакції й гроші буде перенесено в іншу категорію.</p>' : ""}`, el => {
    q(el,"#eIco").onclick = e => { const b = e.target.closest("button"); if (!b) return; icon = b.dataset.e; el.querySelectorAll("#eIco button").forEach(x => x.classList.toggle("on", x === b)); };
    q(el,"#eSave").onclick = () => {
      c.name = q(el,"#eName").value.trim() || c.name; c.icon = icon;
      const ng = S.meta.groups.find(x => x.id === q(el,"#eGrp").value);
      if (ng && ng !== g){ g.cats.splice(g.cats.indexOf(c), 1); ng.cats.push(c); }
      markDirty("meta"); note("Змінено категорію «" + c.name + "»"); closeSheet(); refresh();
    };
    q(el,"#eHide").onclick = () => { c.hidden = !c.hidden; markDirty("meta"); note((c.hidden ? "Приховано" : "Показано") + " категорію «" + c.name + "»"); closeSheet(); refresh(); toast(c.hidden ? "Категорію приховано" : "Категорію показано"); };
    if (!locked) q(el,"#eDel").onclick = () => {
      if (!used) return confirmSheet("Видалити категорію «" + c.name + "»?", "Видалити", () => { g.cats.splice(g.cats.indexOf(c), 1); markDirty("meta"); note("Видалено категорію «" + c.name + "»"); refresh(); toast("Категорію видалено"); });
      openSheet("Видалити «" + c.name + "»", '<div class="f"><label>Перенести транзакції та гроші в</label><select id="rTo">' + catOptions("", false).replace('<option value="">— виберіть категорію —</option>', "").replace('value="' + c.id + '"', 'value="' + c.id + '" disabled') + '</select></div><button class="btn danger wide" id="rGo">Перенести й видалити</button>', el2 => {
        q(el2,"#rGo").onclick = () => {
          const to = q(el2,"#rTo").value; if (!to || to === c.id) return toast("Виберіть категорію");
          for (const k in S.tx){ let ch = false; S.tx[k].forEach(t => { if (t.cat === c.id){ t.cat = to; ch = true; } if (t.split) t.split.forEach(x => { if (x.cat === c.id){ x.cat = to; ch = true; } }); }); if (ch) markDirty(k); }
          for (const m in S.meta.assigned){ const a = S.meta.assigned[m]; if (a[c.id]){ a[to] = (a[to] || 0) + a[c.id]; delete a[c.id]; } }
          for (const p in S.meta.payeeCat) if (S.meta.payeeCat[p] === c.id) S.meta.payeeCat[p] = to;
          S.meta.sched.forEach(x => { if (x.cat === c.id) x.cat = to; });
          g.cats.splice(g.cats.indexOf(c), 1); markDirty("meta"); note("Видалено категорію «" + c.name + "»"); closeSheet(); refresh(); toast("Категорію видалено");
        };
      });
    };
  });
}
function nameSheet(title, value, fn, extra){
  openSheet(title, '<div class="f"><input type="text" id="nVal" value="' + esc(value) + '" maxlength="40"></div><button class="btn wide" id="nOk">Зберегти</button>' + (extra ? '<button class="btn danger wide" style="margin-top:8px" id="nExtra">' + esc(extra.label) + '</button>' : ""), el => {
    const i = q(el,"#nVal"); setTimeout(() => i.focus(), 50);
    const ok = () => { const v = i.value.trim(); if (!v) return toast("Введіть назву"); closeSheet(); fn(v); };
    q(el,"#nOk").onclick = ok; i.addEventListener("keydown", e => { if (e.key === "Enter") ok(); });
    if (extra) q(el,"#nExtra").onclick = () => { closeSheet(); extra.fn(); };
  });
}

/* ---------- Konto ---------- */
function addAccSheet(presetType){
  const ty0 = presetType || "checking";
  openSheet(ty0 === "debt" ? "Новий борг" : "Новий рахунок", `
    <div class="f"><label>Назва</label><input type="text" id="aName" maxlength="40"></div>
    <div class="f"><label>Тип</label><select id="aType">${Object.entries(ACC_TYPES).map(([k, l]) => '<option value="' + k + '"' + (k === ty0 ? " selected" : "") + '>' + l + '</option>').join("")}</select></div>
    <div class="f" id="aCurF"><label for="aCur">Валюта рахунку</label><select id="aCur">${curOptions("EUR")}</select></div>
    <div class="f fx-rate" id="aRateF" hidden><span>1 € =</span><input type="text" inputmode="decimal" id="aRate" aria-label="Курс" placeholder="курс"><b id="aRateSym"></b><button type="button" class="btn sec small" id="aRateGet">Курс сьогодні</button><div class="fx-eur">У бюджеті все рахується в євро — за цим курсом</div></div>
    <div class="f"><label id="aBalL"></label><input type="text" id="aBal" inputmode="decimal" placeholder="0,00"></div>
    <label class="chk" id="aNegF"><input type="checkbox" id="aNeg"><span>Рахунок зараз у мінусі (овердрафт)</span></label>
    <div class="f" id="aLimF"><label>Кредитний ліміт (Dispo / ліміт картки), €</label><input type="text" id="aLim" inputmode="decimal" placeholder="немає"></div>
    <div id="aPlan">
      <div class="f"><label>План погашення</label><div class="seg" id="aPlanT"><button data-v="" class="on">Без плану</button><button data-v="monthly">Щомісяця</button><button data-v="date">До дати</button></div></div>
      <div class="f" id="aPlanAmtF"><label>Скільки резервувати щомісяця, €</label><input type="text" id="aPlanAmt" inputmode="decimal" placeholder="0,00"></div>
      <div class="f" id="aPlanMonthF"><label>Погасити до місяця</label><input type="month" id="aPlanMonth" value="${addMonth(curMonth(), 3)}"></div>
      <p class="muted" style="font-size:12.5px;margin:0 0 12px">Борг не зменшує «Готово до розподілу». У бюджеті з’явиться категорія «Погашення»: резервуйте в ній гроші, а коли заплатите — запишіть платіж.</p>
    </div>
    <button class="btn wide" id="aOk">Додати</button>`, el => {
    let plan = "";
    const upd = () => {
      const ty = q(el,"#aType").value, d = ty === "debt" || ty === "credit";
      const cur = d ? "EUR" : q(el,"#aCur").value;
      q(el,"#aCurF").hidden = d; q(el,"#aRateF").hidden = cur === "EUR"; q(el,"#aRateSym").textContent = CUR[cur] || "";
      if (cur !== "EUR" && !q(el,"#aRate").value && fxRate(cur)) q(el,"#aRate").value = rateStr(fxRate(cur));
      q(el,"#aBalL").textContent = d ? "Скільки ви винні зараз, €" : "Поточний залишок, " + (CUR[cur] || "€");
      q(el,"#aNegF").hidden = d; q(el,"#aPlan").hidden = !d; q(el,"#aLimF").hidden = ty === "debt" || ty === "savings";
      q(el,"#aPlanAmtF").hidden = plan !== "monthly"; q(el,"#aPlanMonthF").hidden = plan !== "date";
      q(el,"#aName").placeholder = ty === "debt" ? "напр. Klarna" : ty === "credit" ? "напр. Visa" : "напр. Sparkasse, Готівка";
    };
    q(el,"#aType").onchange = upd; q(el,"#aCur").onchange = () => { q(el,"#aRate").value = ""; upd(); }; segBind(q(el,"#aPlanT"), pv => { plan = pv; upd(); }); upd();
    rateBtn(q(el,"#aRateGet"), () => q(el,"#aCur").value, r => { q(el,"#aRate").value = rateStr(r); });
    q(el,"#aOk").onclick = () => {
      const name = q(el,"#aName").value.trim(); if (!name) return toast("Введіть назву");
      const ty = q(el,"#aType").value, d = ty === "debt" || ty === "credit";
      let bal = q(el,"#aBal").value.trim() ? parseAmt(q(el,"#aBal").value) : 0; if (isNaN(bal)) return toast("Перевірте суму");
      bal = Math.abs(bal);
      const a = { id:rid(), name, type:ty }, cur = d ? "EUR" : q(el,"#aCur").value, rate = cur === "EUR" ? 0 : parseRate(q(el,"#aRate").value);
      if (cur !== "EUR"){ if (!rate) return toast("Вкажіть курс " + cur); a.cur = cur; setFx(cur, rate); }
      const lv = !q(el,"#aLimF").hidden && q(el,"#aLim").value.trim() ? parseAmt(q(el,"#aLim").value) : 0; if (isNaN(lv)) return toast("Перевірте ліміт"); if (lv) a.limit = Math.abs(lv);
      if (d){
        const cat = { id:rid(), name:L("Погашення") + ": " + name, icon: ty === "credit" ? "💳" : "🧾", pay:a.id };
        if (plan === "monthly"){ const pa = parseAmt(q(el,"#aPlanAmt").value); if (!pa || isNaN(pa) || pa <= 0) return toast("Введіть щомісячну суму"); cat.target = { type:"monthly", amt:pa }; }
        if (plan === "date") cat.target = { type:"date", amt:1, month: q(el,"#aPlanMonth").value || addMonth(curMonth(), 3) };
        let g = S.meta.groups.find(x => x.debts);
        if (!g){ g = { id:rid(), name:L("Борги"), cats:[], debts:true }; S.meta.groups.unshift(g); }
        g.cats.push(cat); a.payCat = cat.id;
        S.meta.accounts.push(a); markDirty("meta");
        if (bal) putTx({ id:rid(), ts:Date.now(), date:todayStr(), amt:-bal, acc:a.id, cat:null, payee:"Початковий борг", memo:"", sys:"start" });
      } else {
        if (q(el,"#aNeg").checked) bal = -bal;
        S.meta.accounts.push(a); markDirty("meta");
        if (bal) putTx(Object.assign({ id:rid(), ts:Date.now(), date:todayStr(), amt: rate ? Math.round(bal / rate) || Math.sign(bal) : bal, acc:a.id, cat:"rta", payee:"Початковий баланс", memo:"", sys:"start" }, rate ? { fx:{ cur, amt:Math.abs(bal), rate } } : {}));
      }
      note((d ? "Новий борг «" : "Новий рахунок «") + name + "»"); closeSheet(); refresh(); toast(d ? "Борг додано" : "Рахунок додано");
    };
  });
}
/* ---------- Звірка з банком ----------
   Вводите залишок із банку → видно різницю одразу. Операції після останньої звірки можна позначати «є у виписці»:
   непозначені — це те, що ще не пройшло банк. Підказки шукають типові причини різниці. */
function accDelta(t, id){                 // зміна залишку рахунку від операції (у валюті рахунку)
  const v = t.acc === id ? t.amt : t.to === id ? -t.amt : 0, cur = accCur(id); if (!cur) return v;
  return t.fx && t.fx.cur === cur ? (v < 0 ? -1 : 1) * Math.abs(t.fx.amt) : Math.round(v * fxRate(cur));
}
const reconAgo = a => { const r = a && a.recon; if (!r) return null; return Math.round((new Date(todayStr() + "T12:00") - new Date(r.date + "T12:00")) / 864e5); };
const reconLabel = a => { const n = reconAgo(a); return n == null ? "ще не звіряли" : n === 0 ? "звірено сьогодні" : n === 1 ? "звірено вчора" : "остання звірка " + shortDate(a.recon.date); };
function reconSheet(id){
  const a = accById(id); if (!a) return;
  const cur = accCur(id), app = cur ? accNative(id) : accBalance(id), f = v => cur ? curStr(v, cur) : eur(v), today = todayStr(), rc = a.recon;
  const since = allTx().filter(t => !t.hist && t.date <= today && (t.acc === id || t.to === id) && accDelta(t, id) && (rc ? t.ts > rc.ts : t.date >= addDays(today, -14)))
    .sort((x, y) => x.date < y.date ? 1 : x.date > y.date ? -1 : y.ts - x.ts).slice(0, 80);
  const ok = new Set(), fresh = !allTx().some(t => t.acc === id || t.to === id);
  const title = t => esc(t.to ? (t.acc === id ? "→ " + ((accById(t.to) || {}).name || "") : "← " + ((accById(t.acc) || {}).name || "")) : t.payee || (catById(t.cat) || {}).name || t.memo || "—");
  openSheet("Звірка з банком", `
    <div class="card rc-top"><div><div class="muted">У програмі</div><b class="num">${f(app)}</b></div><div><div class="muted">${a.name ? esc(a.name) : ""}</div><span class="rc-last${reconAgo(a) == null || reconAgo(a) > 7 ? " old" : ""}">${reconLabel(a)}${rc ? " · " + f(rc.bal) : ""}</span></div></div>
    <div class="f"><label for="rBank">Скільки зараз у банку${cur ? ", " + CUR[cur] : ", €"}</label><input type="text" id="rBank" inputmode="decimal" placeholder="${amtStr(Math.abs(app)) || "0,00"}" autocomplete="off"></div>
    <label class="chk"><input type="checkbox" id="rNeg"${app < 0 ? " checked" : ""}><span>Залишок у мінусі</span></label>
    <div id="rRes"></div>
    ${since.length ? '<h3 class="rc-h">' + (rc ? "Операції після звірки " + shortDate(rc.date) : "Операції за 2 тижні") + '</h3><p class="muted rc-p">Позначте ті, що вже є у виписці банку. Непозначені — ще «в дорозі».</p><div class="card rc-list">' +
      since.map(t => { const v = accDelta(t, id); return '<label class="rc-r"><input type="checkbox" data-id="' + t.id + '"><span class="rc-n"><span data-noi18n>' + title(t) + '</span><small>' + shortDate(t.date) + (t.sys ? " · " + L("коригування") : "") + '</small></span><b class="num' + (v > 0 ? " pos" : "") + '">' + (v > 0 ? "+" : "") + f(v) + '</b></label>'; }).join("") + '</div>' : ""}`, el => {
    const bank = () => { const v = parseAmt(q(el,"#rBank").value); if (isNaN(v)) return null; const x = Math.abs(v); return q(el,"#rNeg").checked ? -x : x; };
    const adjust = (diff, payee, sys) => {
      if (cur){ const rt = fxRate(cur); if (!rt){ toast("Вкажіть курс " + cur); return false; }
        putTx({ id:rid(), ts:Date.now(), date:today, amt: Math.round(diff / rt) || Math.sign(diff), acc:id, cat:"rta", payee, memo:"", sys, fx:{ cur, amt:Math.abs(diff), rate:rt } }); }
      else putTx({ id:rid(), ts:Date.now(), date:today, amt:diff, acc:id, cat:"rta", payee, memo:"", sys });
      return true;
    };
    const done = (real, msg) => { a.recon = { date: today, ts: Date.now(), bal: real }; if (a.needsCheck) delete a.needsCheck; markDirty("meta"); note("Звірено «" + a.name + "»" + (msg ? ": " + msg : "")); closeSheet(); refresh(); toast("Звірено ✓"); };
    const hints = diff => {                // diff = банк − програма
      const H = [], L2 = since.map(t => ({ t, v: accDelta(t, id) })), add = (ic, h, t) => { if (H.length < 3 && !H.some(x => x.t === t)) H.push({ ic, h, t }); };
      L2.forEach((x, i) => L2.slice(i + 1).forEach(y => { if (x.v === y.v && x.v === -diff && (x.t.payee || "") === (y.t.payee || "") && Math.abs(new Date(x.t.date) - new Date(y.t.date)) <= 3 * 864e5) add("⧉", "<span>Записано двічі?</span> <b data-noi18n>" + title(y.t) + "</b> " + f(y.v) + " · " + shortDate(x.t.date) + " / " + shortDate(y.t.date), y.t); }));
      L2.filter(x => !ok.has(x.t.id) && x.v === -diff && !H.some(h => h.t && h.t.payee === x.t.payee && accDelta(h.t, id) === x.v)).forEach(x => add("⏳", "<span>Ще не пройшла в банку?</span> <b data-noi18n>" + title(x.t) + "</b> " + f(x.v) + " · " + shortDate(x.t.date), x.t));
      L2.filter(x => 2 * x.v === -diff).forEach(x => add("±", "<span>Може, неправильний знак (дохід замість витрати)?</span> <b data-noi18n>" + title(x.t) + "</b> " + f(x.v), x.t));
      if (!H.length){ const U = L2.filter(x => !ok.has(x.t.id)).slice(0, 40);
        U.forEach((x, i) => U.slice(i + 1).forEach(y => { if (H.length < 1 && x.v + y.v === -diff) H.push({ ic:"⏳", h:"<span>Разом ще не пройшли в банку?</span> <b data-noi18n>" + title(x.t) + "</b> " + f(x.v) + " + <b data-noi18n>" + title(y.t) + "</b> " + f(y.v) }); })); }
      return H;
    };
    const paint = () => {
      const real = bank(), box = q(el,"#rRes");
      const unc = since.filter(t => !ok.has(t.id)).reduce((x, t) => x + accDelta(t, id), 0), cnt = ok.size;
      if (real == null){ box.innerHTML = '<p class="muted rc-p">Відкрийте банківський додаток і впишіть залишок, який там показано зараз.</p>'; return; }
      const diff = real - app, diffCl = real - (app - unc);
      if (!diff){ box.innerHTML = '<div class="rc-ok">✓ Усе сходиться</div><button class="btn wide" id="rDone">Підтвердити звірку</button>'; q(el,"#rDone").onclick = () => done(real); return; }
      if (cnt && !diffCl){ box.innerHTML = '<div class="rc-ok">✓ Сходиться без непозначених операцій</div><p class="muted rc-p">Ще «в дорозі»: ' + (since.length - cnt) + ' (' + f(unc) + '). Це нормально — нічого виправляти не треба.</p><button class="btn wide" id="rDone">Підтвердити звірку</button>';
        q(el,"#rDone").onclick = () => done(real, L("без операцій «в дорозі»")); return; }
      if (fresh){                          // новий рахунок: просто записати початковий залишок
        box.innerHTML = '<div class="rc-diff"><span>Різниця</span><b class="num ' + (diff > 0 ? "pos" : "neg") + '">' + (diff > 0 ? "+" : "") + f(diff) + '</b></div><button class="btn wide" id="rStart" style="margin-top:10px">Зберегти як початковий залишок</button><p class="muted rc-p">Гроші з’являться в «Готово до розподілу».</p>';
        q(el,"#rStart").onclick = () => { q(el,"#rStart").disabled = true; adjust(diff, "Початковий баланс", "start"); done(real, f(real)); }; return;
      }
      const H = hints(diff);
      box.innerHTML = '<div class="rc-diff"><span>Різниця</span><b class="num ' + (diff > 0 ? "pos" : "neg") + '">' + (diff > 0 ? "+" : "") + f(diff) + '</b></div>' +
        '<p class="muted rc-p">' + (diff > 0 ? "У банку більше, ніж у програмі: можливо, не записано дохід чи повернення." : "У банку менше, ніж у програмі: можливо, не записано витрату, комісію чи списання.") + '</p>' +
        (H.length ? '<div class="card rc-hints"><div class="rc-ht">Можлива причина</div>' + H.map(x => '<div class="rc-hint"' + (x.t ? ' data-tx="' + x.t.id + '"' : "") + '><i>' + x.ic + '</i><div>' + x.h + '</div>' + (x.t ? '<span class="rc-go">›</span>' : "") + '</div>').join("") + '</div>' : "") +
        '<button class="btn wide" id="rMiss">＋ Записати пропущену операцію (' + (diff > 0 ? "+" : "") + f(diff) + ')</button>' +
        '<button class="btn sec wide" id="rAdj" style="margin-top:8px">Просто виправити залишок на ' + (diff > 0 ? "+" : "") + f(diff) + '</button>' +
        '<p class="muted rc-p" style="margin-top:6px">«Виправити» додасть коригування в «Готово до розподілу» — без категорії.</p>';
      box.querySelectorAll("[data-tx]").forEach(n => n.onclick = () => { closeSheet(); setTimeout(() => txSheet(n.dataset.tx), 0); });
      q(el,"#rMiss").onclick = () => { closeSheet(); const amt = cur ? Math.round(diff / (fxRate(cur) || 1)) : diff; setTimeout(() => txSheet(null, { kind: diff > 0 ? "in" : "out", amt, acc: id, date: today }), 0); };
      q(el,"#rAdj").onclick = () => { if (adjust(diff, "Коригування при звірці", "adj")) done(real, (diff > 0 ? "+" : "") + f(diff)); };
    };
    q(el,"#rBank").addEventListener("input", paint); q(el,"#rNeg").onchange = paint;
    el.querySelectorAll(".rc-r input").forEach(c => c.onchange = () => { if (c.checked) ok.add(c.dataset.id); else ok.delete(c.dataset.id); haptic(); paint(); });
    paint(); setTimeout(() => { try { q(el,"#rBank").focus(); } catch(_){} }, 250);
  });
}
function accSheet(id){
  const a = accById(id), bal = accBalance(id), d = !!(a.payCat && catById(a.payCat)), fu = futureOf(id), cur = d ? null : accCur(id), nat = cur ? accNative(id) : 0, rt = cur ? fxRate(cur) : 0;
  const fxd = cur && rt ? Math.round(nat / rt) - bal : 0;          // курсова різниця: скільки в євро зараз проти записаного
  const p = d ? compute(curMonth()).per[a.payCat] : null, auto = d ? debtSched(id) : null;
  openSheet(a.name, `
    <div class="card" style="text-align:center"><div class="muted" style="font-size:12.5px">${d ? "Борг зараз" : "Залишок за записами"}</div><div class="big num"${bal < 0 ? ' style="color:var(--neg-t,var(--neg))"' : ""}>${cur ? curStr(nat, cur) : eur(d ? -bal : bal)}</div>${cur ? '<div class="muted num" style="font-size:12.5px;margin-top:2px">У бюджеті: ' + eur(bal) + (rt ? ' · курс 1 € = ' + rateStr(rt) + " " + CUR[cur] : "") + '</div>' + (Math.abs(fxd) >= 100 ? '<div class="fxd">За поточним курсом це ' + eur(bal + fxd) + ' (' + (fxd > 0 ? "+" : "") + eur(fxd) + ')<button class="btn sec small" id="aFxAdj">Врахувати курсову різницю</button></div>' : "") : ""}${fu ? '<div class="muted" style="font-size:12.5px;margin-top:2px">Після майбутніх операцій (з ' + shortDate(fu.next) + '): ' + eur(d ? -accBalance(id, true) : accBalance(id, true)) + '</div>' : ""}${d ? '<div class="muted" style="font-size:13px;margin-top:4px">Зарезервовано в бюджеті: <span class="num">' + eur(p.available) + '</span>' + (auto ? "<br>Автоплатіж: " + eur(-auto.amt) + ", " + FREQ[auto.freq].toLowerCase() + ", наступний " + shortDate(auto.next) : "") + '</div>' : ""}</div>
    ${d && !a.closed ? '<button class="btn wide" id="aPay" style="margin-bottom:8px">Записати платіж</button><div class="row" style="margin-bottom:14px"><button class="btn sec" id="aAuto">🔁 ' + (auto ? "Змінити автоплатіж" : "Автоплатіж") + '</button><button class="btn sec" id="aBuy">Покупка в борг</button></div>' : ""}
    ${d ? '<div class="f"><label>Звірити: скільки ви винні за даними кредитора, €</label><div class="row"><input type="text" id="rBal" inputmode="decimal" placeholder="' + (amtStr(Math.abs(bal)) || "0,00") + '"><button class="btn" style="flex:none" id="rOk">Звірити</button></div></div>'
        : '<button class="btn wide" id="aRecon" style="margin-bottom:8px">🏦 Звірити з банком</button><div class="muted rc-sub' + (reconAgo(a) == null || reconAgo(a) > 7 ? " old" : "") + '">' + reconLabel(a) + '</div>'}
    <button class="btn sec wide" id="aTx">☰ Транзакції рахунку</button>
    ${a.closed ? "" : '<div class="row" style="margin-top:8px">' + (d ? "" : '<button class="btn sec" id="aUp">📅 Найближчі платежі</button>') + '<label class="btn sec" style="text-align:center">⬆ Виписка CSV<input type="file" id="aCsv" accept=".csv,text/csv,text/plain,text/comma-separated-values" hidden></label></div>'}
    <div class="sep"></div>
    <div class="f"><label>Назва</label><input type="text" id="aName" value="${esc(a.name)}" maxlength="40"></div>
    ${d ? "" : '<div class="f"><label>Тип</label><select id="aType">' + Object.entries(ACC_TYPES).filter(([k]) => k !== "debt").map(([k, l]) => '<option value="' + k + '"' + (k === a.type ? " selected" : "") + '>' + l + '</option>').join("") + '</select></div>'}
    ${d ? "" : '<div class="f"><label for="aCur">Валюта рахунку</label><select id="aCur">' + curOptions(a.cur || "EUR") + '</select></div><div class="f fx-rate" id="aRateF"' + (cur ? "" : " hidden") + '><span>1 € =</span><input type="text" inputmode="decimal" id="aRate" aria-label="Курс" value="' + (rt ? rateStr(rt) : "") + '"><b id="aRateSym">' + (cur ? CUR[cur] : "") + '</b><button type="button" class="btn sec small" id="aRateGet">Курс сьогодні</button></div>'}
    ${a.type === "debt" ? "" : '<div class="f"><label>Кредитний ліміт (Dispo / ліміт картки), €</label><input type="text" id="aLim" inputmode="decimal" placeholder="немає" value="' + (a.limit ? amtStr(a.limit) : "") + '"></div>'}
    <div class="row"><button class="btn sec" id="aSave">Зберегти</button><button class="btn sec" id="aClose">${a.closed ? "↩ Відновити" : "🗄 В архів"}</button></div>${a.closed ? '<button class="btn danger wide" id="aDel" style="margin-top:8px">Видалити з архіву</button>' : ""}`, el => {
    if (q(el,"#aRecon")) q(el,"#aRecon").onclick = () => { closeSheet(); setTimeout(() => reconSheet(id), 0); };
    if (q(el,"#rOk")) q(el,"#rOk").onclick = () => {
      let real = parseAmt(q(el,"#rBal").value); if (isNaN(real)) return toast("Введіть суму");
      real = Math.abs(real); if (d || q(el,"#rNeg").checked) real = -real;
      if (a.needsCheck){ delete a.needsCheck; markDirty("meta"); }
      if (cur){                                 // звірка у валюті рахунку: різниця у валюті → у євро за курсом
        const dn = real - nat; if (!dn){ closeSheet(); refresh(); return toast("Усе збігається ✓"); }
        if (!rt) return toast("Вкажіть курс " + cur);
        putTx({ id:rid(), ts:Date.now(), date:todayStr(), amt: Math.round(dn / rt) || Math.sign(dn), acc:id, cat:"rta", payee:"Коригування при звірці", memo:"", sys:"adj", fx:{ cur, amt:Math.abs(dn), rate:rt } });
        note("Звірено «" + a.name + "»: " + (dn > 0 ? "+" : "") + curStr(dn, cur)); closeSheet(); refresh(); return toast("Залишок оновлено: " + curStr(real, cur));
      }
      const diff = real - bal;
      if (!diff){ closeSheet(); refresh(); return toast("Усе збігається ✓"); }
      putTx(d ? { id:rid(), ts:Date.now(), date:todayStr(), amt:diff, acc:id, cat:null, payee:"Коригування боргу", memo:"", sys:"adj" }
              : { id:rid(), ts:Date.now(), date:todayStr(), amt:diff, acc:id, cat:"rta", payee:"Коригування при звірці", memo:"", sys:"adj" });
      note("Звірено «" + a.name + "»: " + (diff > 0 ? "+" : "") + eur(diff));
      closeSheet(); refresh(); toast(d ? "Борг оновлено: " + eur(-real) : "Залишок оновлено: " + eur(real));
    };
    if (q(el,"#aPay")){
      q(el,"#aPay").onclick = () => payDebt(id);
      q(el,"#aAuto").onclick = () => auto ? txSheet(null, null, auto.id) : payDebt(id, "monthly");
      q(el,"#aBuy").onclick = () => txSheet(null, { kind:"out", acc:id });
    }
    if (q(el,"#aFxAdj")) q(el,"#aFxAdj").onclick = () => {
      putTx({ id:rid(), ts:Date.now(), date:todayStr(), amt:fxd, acc:id, cat:"rta", payee:"Курсова різниця", memo:cur + " " + rateStr(rt), sys:"adj", fx:{ cur, amt:0, rate:rt } });
      note("Курсова різниця «" + a.name + "»: " + (fxd > 0 ? "+" : "") + eur(fxd)); closeSheet(); refresh(); toast("Курсова різниця: " + (fxd > 0 ? "+" : "") + eur(fxd));
    };
    if (q(el,"#aCur")){
      const upc = () => { const c = q(el,"#aCur").value; q(el,"#aRateF").hidden = c === "EUR"; q(el,"#aRateSym").textContent = CUR[c] || ""; if (c !== "EUR" && fxRate(c) && c !== a.cur) q(el,"#aRate").value = rateStr(fxRate(c)); };
      q(el,"#aCur").onchange = upc; rateBtn(q(el,"#aRateGet"), () => q(el,"#aCur").value, r => { q(el,"#aRate").value = rateStr(r); });
    }
    q(el,"#aTx").onclick = () => { closeSheet(); txClear(); S.accFilter = id; S.tab = "tx"; refresh(); };
    const bUp = q(el,"#aUp"); if (bUp) bUp.onclick = () => { closeSheet(); upSheet(id); };
    const bCsv = q(el,"#aCsv"); if (bCsv) bCsv.onchange = e => { const f = e.target.files[0]; e.target.value = ""; if (f){ closeSheet(); csvImport(f, id); } };
    q(el,"#aSave").onclick = () => {
      const nn = q(el,"#aName").value.trim() || a.name, pcat = d ? catById(a.payCat) : null;
      if (pcat && pcat.name.replace(PAY_RE, "") === a.name) pcat.name = pcat.name.replace(/^([^:]*:\s*).*$/, "$1") + nn;
      if (!d){
        const c = q(el,"#aCur").value, r = c === "EUR" ? 0 : parseRate(q(el,"#aRate").value);
        if (c !== "EUR" && !r) return toast("Вкажіть курс " + c);
        if (c === "EUR") delete a.cur; else { a.cur = c; if (r !== fxRate(c)) setFx(c, r); }
      }
      a.name = nn; if (!d) a.type = q(el,"#aType").value;
      if (q(el,"#aLim")){ const lv = q(el,"#aLim").value.trim() ? parseAmt(q(el,"#aLim").value) : 0; if (isNaN(lv)) return toast("Перевірте ліміт"); if (lv > 0) a.limit = Math.abs(lv); else delete a.limit; }
      markDirty("meta"); note("Змінено рахунок «" + nn + "»"); closeSheet(); refresh(); toast("Збережено");
    };
    q(el,"#aClose").onclick = () => { if (a.closed){ closeSheet(); restoreAcc(id); } else if (!accBalance(id, true)){ closeSheet(); archiveAcc(id); } else toast(d ? "Спочатку погасіть борг до 0 €" : "Спочатку переведіть залишок на інший рахунок (до 0 €)"); };
    if (q(el,"#aDel")) q(el,"#aDel").onclick = () => deleteAcc(id);
  });
}

/* ---------- Einstellungen / Sicherung ---------- */
let dlP = null;
const getDl = () => dlP || (dlP = (window.claude && window.claude.use) ? window.claude.use("downloads").catch(() => null) : Promise.resolve(null));
/* Файл: у програмі з App Store — меню «Поділитися»; у Claude — завантаження; на iPhone у браузері — «Поділитися»; інакше звичайне завантаження */
async function saveFile(name, data, mime){
  if (NATIVE){
    try {
      const r = await capCall("Filesystem", "writeFile", { path:name, data, directory:"CACHE", encoding:"utf8" });
      await capCall("Share", "share", { title:name, url:r.uri, dialogTitle:name });
      return true;
    } catch(e){ if (!/cancel/i.test(String(e && (e.message || e.errorMessage || e)))) toast("Не вдалося зберегти файл"); return false; }
  }
  const dl = await getDl();
  if (dl){ try { await dl.save({ filename:name, data }); return true; } catch(e){ toast(e && e.code === "declined" ? "Скасовано" : "Не вдалося зберегти файл"); return false; } }
  try {
    const file = new File([data], name, { type: mime });
    if (window.matchMedia && matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({ files:[file] })){ await navigator.share({ files:[file], title:name }); return true; }
  } catch(e){ if (e && e.name === "AbortError") return false; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type: mime })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); return true;
}
async function exportBackup(){
  const ok = await saveFile("budget-backup-" + todayStr() + ".json", JSON.stringify({ app:"my-budget", v:1, exported:new Date().toISOString(), meta:S.meta, tx:S.tx }, null, 1), "application/json");
  if (!ok) return;
  if (store.kind === "local") localInfo({ lastBackup: Date.now() });
  closeSheet(); toast("Резервну копію збережено"); if (S.tab === "budget") refresh();
}
/* ---------- Розібрати операції без категорії ----------
   Підказка: ваша категорія для цього одержувача, інакше — категорія останньої операції того ж магазину
   («VISA DM DROGERIE» і «dm-drogerie markt» → «dm»). Одним дотиком або свайпом вправо — так. */
const MK_NOISE = /^(visa|mastercard|maestro|debitkarte|debitkartenumsatz|kartenzahlung|kartenumsatz|lastschrift|sepa|girocard|sumup|zettle|izettle|sq|ec|nr|xxxx|pos|kauf|kaufumsatz)$/;
const MK_TWO = /^(deutsche[rs]?|die|der|das|the|la|le|burger|pizza|best|open|privat|hering)$/;      // саме перше слово ще нічого не каже
const mkC = new Map();
const merchKey = t => { const s = t.payee || t.memo || ""; let k = mkC.get(s); if (k === undefined){ if (mkC.size > 6000) mkC.clear(); mkC.set(s, k = merchKey0(s)); } return k; };
const merchKey0 = s => { const w = normTxt(s).split(" ").filter(x => x.length >= 2 && !/^\d+$/.test(x) && !MK_NOISE.test(x)); return !w.length ? "" : MK_TWO.test(w[0]) && w[1] ? w[0] + " " + w[1] : w[0]; };
const openDebtCat = c => { const x = catById(c); return !!(x && x.pay && accById(x.pay) && !accById(x.pay).closed); };
/* ---------- Відомі магазини: категорія за назвою, поки програма ще не вивчила ваші звички ----------
   Шукаємо серед ваших категорій ту, чия назва підходить (укр., нім., англ.). Ваш власний вибір завжди важливіший. */
const SHOPS = [
  ["food", /(^| )(rewe|lidl|aldi|edeka|netto|penny|kaufland|norma|tegut|globus|nahkauf|alnatura|denns|vollcorner|mix ?markt|v markt|marktkauf|supermarkt|lebensmittel|getränkemarkt|backwaren|bäckerei|metzgerei|billa|spar|tesco|biedronka|carrefour|auchan|сільпо|атб|новус|фора|ашан|варус|продукти)( |$)/],
  ["eat", /(^| )(mcdonalds?|mc donalds?|burger king|kfc|subway|starbucks|lieferando|wolt|uber eats|restaurant|ristorante|pizz\w*|döner|kebap|kebab|sushi|café|cafe|caffe|kaffee|coffee|backwerk|yormas?|vapiano|nordsee|dunkin|five guys|l osteria|hans im glück|dean david|mensa|kantine|кафе|ресторан|кава|піцерія|пузата хата)( |$)/],
  ["home", /(^| )(dm|rossmann|müller|mueller|ikea|obi|hornbach|bauhaus|toom|tedi|action|woolworth|depot|poco|xxxlutz|segmüller|drogerie|eva|єва)( |$)/],
  ["health", /(^| )(apotheke|shop apotheke|docmorris|zahnarzt\w*|arztpraxis|praxis|fielmann|apollo|аптека|аптеки)( |$)/],
  ["move", /(^| )(mvg|mvv|bvg|hvv|rmv|vgn|vrr|deutsche bahn|db vertrieb|db|flixbus|укрзалізниця)( |$)/],
  ["ride", /(^| )(bolt|uber|uklon|lime|limebike\w*|voi|tier|dott|miles|share now|free now|sixt|taxi)( |$)/],
  ["fuel", /(^| )(aral|shell|esso|omv|agip|jet|tankstelle|okko|wog)( |$)/],
  ["net", /(^| )(o2|telekom|vodafone|1und1|1 1|congstar|lebara|lycamobile|drillisch|freenet|klarmobil|blau|fraenk|kyivstar|київстар|lifecell)( |$)/],
  ["sport", /(^| )(mcfit|rsg group|fitx|fitness\w*|clever fit|john reed|urban sports|fit star|спортзал)( |$)/],
  ["subs", /(^| )(netflix|spotify|youtube|disney|disney plus|apple com|itunes|icloud|google play|google one|google storage|prime video|amazon prime|dazn|openai|chatgpt|claude|anthropic|audible|microsoft|adobe|notion|canva|patreon|playstation|xbox|nintendo|telegram)( |$)/],
  ["wear", /(^| )(zara|h m|hm|c a|primark|uniqlo|deichmann|snipes|foot locker|zalando|about you|asos|nike|adidas|pull bear|bershka|new yorker|tk maxx|vinted|shein|only|jack jones)( |$)/],
  ["shop", /(^| )(amazon|amzn|ebay|temu|aliexpress|otto|media ?markt|saturn|kleinanzeigen|etsy|rozetka|розетка)( |$)/],
  ["fun", /(^| )(kino|cinemaxx|cineplex|mathäser|cinema|eventim|theater|museum|steam|ticketmaster|bowling|tierpark|zoo|escape room|кіно|театр|музей)( |$)/],
  ["ins", /(^| )(allianz|huk|huk coburg|axa|ergo|versicherung\w*|aok|tk|techniker krankenkasse|barmer|dak|generali|devk|cosmosdirekt|getsafe|haftpflicht\w*)( |$)/],
  ["rent", /(^| )(miete|kaltmiete|warmmiete|hausverwaltung|studentenwerk|studierendenwerk|münchner wohnen|оренда|квартира)( |$)/],
  ["util", /(^| )(stadtwerke|swm|vattenfall|eprimo|yello|eon|e on|strom|rundfunk|rundfunkbeitrag|beitragsservice)( |$)/],
  ["post", /(^| )(dhl|hermes|dpd|gls|ups|deutsche post|нова пошта|nova post|укрпошта)( |$)/],
  ["travel", /(^| )(airbnb|booking|booking com|hotel|hostel|ryanair|wizz\w*|lufthansa|eurowings|easyjet|expedia|trivago)( |$)/],
  ["edu", /(^| )(udemy|coursera|duolingo|thalia|hugendubel|volkshochschule|vhs)( |$)/],
  ["fee", /(^| )(entgelt|kontoführung\w*|abschluss|gebühr\w*|комісія)( |$)/]
];
const SHOP_CAT = { food:/продукт|їжа|lebensmittel|einkauf|grocer|food/i, eat:/кафе|ресторан|доставк|restaurant|essen|caf|dining|eating|takeaway|обід|перекус/i, home:/побут|господар|haushalt|drogerie|household|toiletr/i, health:/здоров|аптек|gesund|apothek|health|pharm|medic/i,
  move:/транспорт|проїзд|авто|transport|mobilität|verkehr|fahr|commut|\bcar\b/i, ride:/транспорт|проїзд|авто|transport|mobilität|verkehr|fahr|commut|\bcar\b/i, fuel:/авто|пальн|бензин|транспорт|\bcar\b|fuel|tank|transport|mobilität|verkehr|fahr/i, net:/інтернет|мобіл|зв.язок|internet|handy|mobil|phone/i, sport:/спорт|фітнес|fitness|gym/i, subs:/підписк|\babo|subscr/i, wear:/одяг|взутт|kleid|cloth|shoe/i, shop:/онлайн|покупк|online|shopping/i,
  fun:/розваг|freizeit|unterhalt|\bfun\b|entertain/i, ins:/страх|versicher|insur/i, rent:/оренд|квартир|miete|\brent/i, util:/комун|nebenkost|strom|utilit/i, post:/пошт|посилк|\bpost|paket|parcel|shipping/i, travel:/поїздк|подорож|відпуст|reise|urlaub|travel|trip|vacation/i, edu:/навчан|освіт|книг|bildung|lernen|educat/i, fee:/комісі|gebühr|\bfee|bank/i };
function shopKind(hit){                        // куди людина вже відносить такі самі місця: Lime, Uber і Voi — «Поїздки». Лише якщо звичка очевидна й сильніша за категорію з такою назвою
  const own = {}, P = payStats(), def = (allCats().find(x => !x.hidden && !x.pay && SHOP_CAT[hit[0]].test(x.name)) || {}).id;
  for (const p in S.meta.payeeCat){ const c = catById(S.meta.payeeCat[p]); if (!c || c.pay || c.hidden || rawName(p) || !hit[1].test(normTxt(p))) continue; const o = own[c.id] = own[c.id] || { k:0, n:0 }; o.k++; o.n += (P[p] || {}).n || 0; }
  const best = Object.keys(own).sort((a, b) => own[b].k - own[a].k || own[b].n - own[a].n)[0], b = own[best], d = own[def] || { k:0, n:0 };
  return b && best !== def && b.k >= 2 && b.k >= d.k * 3 && b.n >= d.n * 1.5 ? best : null;
}
function shopCat(name){
  const n = normTxt(name); if (!n) return null;
  const hit = SHOPS.find(([, re]) => re.test(n)); if (!hit) return null;
  const own = shopKind(hit); if (own) return own;
  const c = allCats().find(x => !x.hidden && !x.pay && SHOP_CAT[hit[0]].test(x.name)); return c ? c.id : null;
}
function suggestCat(t){
  const ok = c => c && c !== "rta" && catById(c) && (!catById(c).pay || openDebtCat(c)) ? c : null;   // категорія або платіж за відкритим боргом
  if (t.amt > 0){ const c = S.meta.payeeCat[t.payee]; return c === "rta" || (c && catById(c) && !catById(c).pay) ? c : "rta"; }
  const direct = ok(S.meta.payeeCat[t.payee]); if (direct) return direct;
  const k = merchKey(t);
  if (k){
    for (const p in S.meta.payeeCat) if (merchKey({ payee:p }) === k && ok(S.meta.payeeCat[p])) return S.meta.payeeCat[p];
    let best = null; for (const x of allTx()) if (x.id !== t.id && !x.to && x.amt < 0 && ok(x.cat) && merchKey(x) === k && (!best || x.date > best.date)) best = x; if (best) return best.cat;
  }
  const kn = csvKnown(t.payee, t.memo); if (kn && ok(S.meta.payeeCat[kn])) return S.meta.payeeCat[kn];
  if (t.amt < 0){ const sc = ok(shopCat(t.payee) || shopCat(t.memo)); if (sc) return sc; }
  if (t.amt < 0){                                 // назва боргу у виписці (Klarna тощо)
    const hay = " " + normTxt(t.payee + " " + t.memo) + " ";
    const da = S.meta.accounts.find(a => !a.closed && a.id !== t.acc && debtAcc(a.id) && normTxt(a.name).split(" ").some(w => w.length >= 4 && !/^(кредит|розстрочка|борг|kredit|rate|raten|loan|card|karte)$/.test(w) && !/\d/.test(w) && hay.includes(" " + w + " ")));
    if (da) return da.payCat;
  }
  return null;
}
/* ---------- Одним рядком: «лідл 23,40 вчора», «кава 3,20 і dm 8», чек або повідомлення банку. Без суми — відповідь, скільки пішло ----------
   Усе розбирається на пристрої, без інтернету. Диктування й «Сканувати текст» дає клавіатура iPhone. */
const TRL = { "а":"a","б":"b","в":"v","г":"g","ґ":"g","д":"d","е":"e","є":"e","ё":"e","э":"e","ж":"s","з":"s","и":"i","і":"i","ї":"i","й":"i","ы":"i","к":"k","л":"l","м":"m","н":"n","о":"o","п":"p","р":"r","с":"s","т":"t","у":"u","ф":"f","х":"h","ц":"s","ч":"h","ш":"s","щ":"s","ь":"","ъ":"","ю":"iu","я":"ia" };
const skelC = {};
function skel(s){                              // «кістяк» назви: Лідл = Lidl, Реве = REWE, макдональдс = McDonald's
  if (skelC[s] != null) return skelC[s];
  return skelC[s] = normTxt(s).replace(/[а-яіїєґё]/g, c => TRL[c] || "").replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "s").replace(/ /g, "")
    .replace(/^mc/, "mak").replace(/oo/g, "u").replace(/ph/g, "f").replace(/th/g, "t").replace(/sch|sh|sz/g, "s").replace(/ch/g, "h").replace(/ck/g, "k").replace(/qu/g, "kv").replace(/x/g, "ks").replace(/w/g, "v").replace(/z/g, "s").replace(/c(?=[eiy])/g, "s").replace(/c/g, "k").replace(/[yj]/g, "i").replace(/ie|ee/g, "i").replace(/ei/g, "ai").replace(/(.)\1+/g, "$1");
}
const SK_ALIAS = { laim:"Lime", epl:"Apple", apl:"Apple", aipl:"Apple", ikaia:"IKEA", kfs:"KFC", maek:"McDonald’s", mak:"McDonald’s", makdak:"McDonald’s", ekshn:"Action", aksion:"Action", tsa:"C&A", dieem:"dm", daihman:"Deichmann", miuler:"Müller", obi:"OBI", hugl:"Google", gugl:"Google", iutub:"YouTube", iutiub:"YouTube", hatgpt:"ChatGPT", hatgipiti:"ChatGPT" };
function near(a, b, max){                      // відстань Левенштейна, але не більше max
  if (Math.abs(a.length - b.length) > max) return false; let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++){ const c = [i]; let m = i; for (let j = 1; j <= b.length; j++){ c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (c[j] < m) m = c[j]; } if (m > max) return false; p = c; }
  return p[b.length] <= max;
}
const Q_MON = [/^(січ(ень|ня|ні)|янв(арь|аря|аре)|jan(uar|uary)?)$/, /^(лют(ий|ого|ому)|февр(аль|аля|але)|feb(ruar|ruary)?)$/, /^(берез(ень|ня|ні)|март(а|е)?|märz|maerz|march|mar)$/, /^(квіт(ень|ня|ні)|апрел(ь|я|е)|apr(il)?)$/, /^(трав(ень|ня|ні)|ма(й|я|е)|mai|may)$/, /^(черв(ень|ня|ні)|июн(ь|я|е)|june?|juni)$/, /^(лип(ень|ня|ні)|июл(ь|я|е)|july?|juli)$/, /^(серп(ень|ня|ні)|август(а|е)?|aug(ust)?)$/, /^(верес(ень|ня|ні)|сентябр(ь|я|е)|sept?(ember)?)$/, /^(жовт(ень|ня|ні)|октябр(ь|я|е)|o[ck]t(ober)?)$/, /^(листопад(а|і)?|ноябр(ь|я|е)|nov(ember)?)$/, /^(груд(ень|ня|ні)|декабр(ь|я|е)|de[zc](ember)?)$/];
const Q_WD = [/^(неділ\w*|воскресень\w*|sonntag\w*|sunday)$/, /^(понеділ\w*|понедельник\w*|montag\w*|monday)$/, /^(вівтор\w*|вторник\w*|dienstag\w*|tuesday)$/, /^(серед[ауи]|сред[ауы]|mittwoch\w*|wednesday)$/, /^(четвер\w*|donnerstag\w*|thursday)$/, /^(п.?ятниц\w*|freitag\w*|friday)$/, /^(субот\w*|суббот\w*|samstag\w*|saturday)$/].map(r => new RegExp(r.source.replace(/\\w/g, "[a-zа-яіїєґё]")));
const Q_CUR = [["EUR", /^(€|eur|euros?|євро|евро|єврів)$/], ["UAH", /^(₴|uah|грн|грив(ень|ні|ня|на|ен|ны))$/], ["USD", /^(\$|usd|дол(ар|ари|арів|лар|лара|ларов|лари)?|dollars?)$/], ["PLN", /^(zł|zl|pln|злот(ий|их|і|ых|ые))$/], ["GBP", /^(£|gbp|фунт(ів|и|ов|а)?|pfund|pounds?)$/], ["CHF", /^(chf|франк(ів|и|ов|а)?|franken)$/], ["CZK", /^(kč|czk|крон(а|и|ы)?)$/], ["HUF", /^(ft|huf|форинт(ів|и|ов|а)?)$/], ["TRY", /^(₺|try|лір(а|и)?|лир(а|ы)?)$/]];
const Q_NUM = { "один":1,"одна":1,"одне":1,"одно":1,"два":2,"дві":2,"две":2,"три":3,"чотири":4,"четыре":4,"п'ять":5,"пять":5,"шість":6,"шесть":6,"сім":7,"семь":7,"вісім":8,"восемь":8,"дев'ять":9,"девять":9,"десять":10,"одинадцять":11,"одиннадцать":11,"дванадцять":12,"двенадцать":12,"тринадцять":13,"тринадцать":13,"чотирнадцять":14,"четырнадцать":14,"п'ятнадцять":15,"пятнадцать":15,"шістнадцять":16,"шестнадцать":16,"сімнадцять":17,"семнадцать":17,"вісімнадцять":18,"восемнадцать":18,"дев'ятнадцять":19,"девятнадцать":19,
  "двадцять":20,"двадцать":20,"тридцять":30,"тридцать":30,"сорок":40,"п'ятдесят":50,"пятьдесят":50,"шістдесят":60,"шестьдесят":60,"сімдесят":70,"семьдесят":70,"вісімдесят":80,"восемьдесят":80,"дев'яносто":90,"девяносто":90,"сто":100,"двісті":200,"двести":200,"триста":300,"чотириста":400,"четыреста":400,"п'ятсот":500,"пятьсот":500,"шістсот":600,"шестьсот":600,"сімсот":700,"семьсот":700,"вісімсот":800,"восемьсот":800,"дев'ятсот":900,"девятьсот":900,"тисяча":1000,"тисячу":1000,"тисячі":1000,"тысяча":1000,"тысячу":1000,"тысячи":1000 };
const Q_IN = /^(зарплат[аиуо]ю?|дохід|доход|прийшл[оаи]|надійшл[оаи]|отрима(в|ла|ли|но)|получил[аи]?|пришл[оаи]|gehalt|lohn|eingang|erhalten|bekommen|income|salary|received|подарували|кіндергельд|kindergeld)$/;
const Q_BACK = /^(поверненн?я|повернул[иао]|возврат|вернул[иао]|rückerstattung|erstattung|rückgabe|refund)$/;
const Q_CASH = /^(зня(в|ла|ли|ти)|снял[аи]?|abgehoben|geldautomat|withdrawal|withdrew|банкомат[іу]?)$/;
const Q_MOVE = /^(переказ(ав|ала|ати|у)?|перекину(в|ла|ти)|перевел[аи]?|перевів|перевод|umbuchung|umgebucht|transfer|transferred)$/;
const Q_DEBT = /^(борг[уи]?|погаси(в|ла|ти)|погашення|платіж|платеж|розстрочк[аиу]|рассрочк[аиу]|кредит[уа]?|rate|tilgung|abbezahlt|debt)$/;
const Q_NOISE = /^(в|у|на|за|з|із|зі|до|по|і|й|та|а|от|от|из|с|со|и|ще|еще|ещё|потім|потом|плюс|це|було|сума|суму|сумою|купи(в|ла|ли)|покупка|заплати(в|ла|ли|л)|витрати(в|ла|ли)|потрати(в|ла|ли|л)|оплати(в|ла|ли|л)|коштувал[оаи]|обійшлося|мені|я|ми|the|at|in|on|im|beim|bei|für|an|am|ans|und|and|for|to|a|spent|paid|bought|plus|von|vom|mit|per|der|die|das|den|ein|eine|einen|du|hast|wurde|wurden|bezahlt|gekauft|ausgegeben|gezahlt|zahlung|kartenzahlung|lastschrift|betrag|abgebucht|heutige|uhr|цент(ів|и|ов|а)?|cent|ct)$/;
const Q_ASK = /^(скільки|сколько|wieviel|wie|viel|how|much|many|пішло|ушло|витрачено|витратив|витратила|потрачено|потратив|потратила|потратил|всього|всего|разом|загалом|покажи|показати|zeig|show|було|spent|ausgegeben|habe|ich|did|have|total|insgesamt)$/;
const Q_KIND = [["food", /^(продукт|хліб|хлеб|молок|м.яс[оа]|мяс[оа]|овоч|овощ|фрукт|яйц|їж[аіу]|lebensmittel|einkauf|brot$|milch|grocer|bread$|milk$)/], ["eat", /^(кав[аиуою]+$|коф|чай$|обід|обед|вечер[яіюе]|ужин|снідан|завтрак|піц|пицц|бургер|кебаб|кебап|дьонер|донер|шаурм|шаверм|суші|суши|морозив|мороженое|десерт|тістечк|пирож|ресторан|кафе|перекус|булоч|круасан|випічк|brötchen|croissant|kaffee|coffee|mittag|abendessen|frühstück|pizza|burger|döner|kebab|kebap|sushi|eis$|lunch|dinner|breakfast|snack)/],
  ["fuel", /^(бензин|палив|топлив|заправ|benzin|tanken|diesel|fuel|petrol)/], ["ride", /^(таксі|такси|самокат|каршер|taxi|roller|scooter)/], ["move", /^(проїзд|проезд|квит(ок|к)|билет|потяг|поїзд$|поезд|метро$|автобус|парков|fahrkarte|parken|parking|ticket)/], ["home", /^(шампун|порош|мило$|мыло|серветк|салфетк|туалетн|shampoo|seife|waschmittel|soap|detergent)/], ["health", /^(лік(и|ів|ар)|табл|аптек|стоматолог|зубн|врач|лекарств|medizin|medikament|apotheke|arzt|medicine|doctor|pharmacy|dentist)/],
  ["wear", /^(кросівк|кроссовк|футболк|штан|куртк|светр|свитер|джинс|взутт|обув|schuhe|hose$|jacke|shirt|clothes|shoes|jeans)/], ["fun", /^(кіно|кино|концерт|бар$|пив[оа]|клуб|вечірк|вечеринк|ігр|игр|kino|konzert|bier|party|cinema|concert|beer)/], ["look", /^(стрижк|перукар|парикмах|манікюр|маникюр|барбер|friseur|haircut|nails)/], ["gift", /^(подарун|подарок|подарк|квіти|цвет[ыо]|букет|geschenk|blumen|gift|flowers)/], ["kin", /^(мам[іиае]|тат[ові]+$|сестр|брат[уа]?$|родин|бабус|дідус|mutter|vater|mama|papa|mom|dad)/]];
const Q_KCAT = { look:/крас|догляд|уход|beauty|pflege|kosmet|schönheit/i, gift:/подар|geschenk|gift/i, kin:/рідн|родин|сім|famil|eltern/i };
function kindCat(k){
  const s = SHOPS.find(x => x[0] === k); if (s){ const own = shopKind(s); if (own) return own; }
  const re = SHOP_CAT[k] || Q_KCAT[k], c = re && allCats().find(x => !x.hidden && !x.pay && re.test(x.name)); return c ? c.id : null;
}
let qBase = null;
function quickBase(){                          // назви й рахунки, з якими порівнюємо слова; рахуємо раз, а не на кожну літеру
  const sig = allTx().length + "|" + Object.keys(S.meta.payeeCat).length + "|" + S.meta.accounts.length; if (qBase && qBase.sig === sig) return qBase;
  const P = payStats(), pc = S.meta.payeeCat, own = ownNames(), R = {}, add = (nm, n) => { const k = skel(nm); if (k.length < 2) return; if (!R[k] || R[k].n < n) R[k] = { nm, k, n }; };
  Object.keys(P).forEach(p => { if (/^Початков|^Коригув|^Звірка/.test(p)) return; add(rawName(p) ? own(prettyShop(p)) : p, P[p].n); });
  SHOP_NM.forEach(([, nm]) => { const k = skel(nm); if (!R[k]) R[k] = { nm: own(nm), k, n: 0 }; });
  for (const a in SK_ALIAS) if (!R[a]) R[a] = { nm: own(SK_ALIAS[a]), k: a, n: 0 };
  return qBase = { sig, R, L: Object.values(R).sort((a, b) => b.n - a.n), pc };
}
function quickAcc(w, B){                       // рахунок за словом: «готівкою», «карткою», «кларна», «ING»
  const open = S.meta.accounts.filter(a => !a.closed), own = open.filter(a => !debtAcc(a.id)), k = skel(w), n = normTxt(w);
  if (/^(готівк|нал(ичн|ом|ічк)|кеш(ем|ом)?$|bargeld|bar$|cash$)/.test(n)) return own.find(a => a.type === "cash" || /готівк|bar|cash|нал/i.test(a.name)) || null;
  if (/^(карт(к|о|а|у|е)|karte|card$)/.test(n)) return own.find(a => a.type !== "cash") || null;
  return open.find(a => { const s = skel(a.name.replace(/\d.*$/, "")); return s.length >= 3 && (k === s || (s.length >= 4 && k.startsWith(s) && k.length - s.length <= 2)); }) || null;
}
function quickName(ws, B){                     // відома назва серед слів: спершу довші збіги, потім точні
  let best = null; const st = (c, i, n, q) => { const sc = n * 10 + q + Math.min(4, c.n / 20); if (!best || sc > best.sc) best = { nm:c.nm, i, n, sc }; };
  for (let n = Math.min(4, ws.length); n >= 1; n--) for (let i = 0; i + n <= ws.length; i++){
    const raw = ws.slice(i, i + n).join(" "), k = skel(raw); if (k.length < 2) continue;
    if (B.R[k]){ st(B.R[k], i, n, 5); continue; }
    if (k.length >= 4 && /[а-яіїєґ]/i.test(raw) && /[aeiou]$/.test(k)){ const c = B.L.find(x => x.k.length === k.length && /[aeiou]$/.test(x.k) && x.k.slice(0, -1) === k.slice(0, -1)); if (c){ st(c, i, n, 4); continue; } }      // «в зарі» → Zara
    if (k.length < 4) continue;
    const c = B.L.find(x => x.k.length >= 4 && ((k.startsWith(x.k) && k.length - x.k.length <= 2) || (x.k.length >= 6 && near(k, x.k, x.k.length >= 10 ? 2 : 1)))); if (c) st(c, i, n, 3);
  }
  return best;
}
function quickCat(ws){                         // категорія за словом: її назва або звичне слово («кава», «квиток»)
  for (const w of ws){ const n = normTxt(w); if (n.length < 3) continue;
    const c = allCats().find(x => !x.hidden && !x.pay && normTxt(x.name).split(" ").some(y => y.length >= 3 && (y === n || (Math.min(y.length, n.length) >= 4 && y.slice(0, Math.max(4, Math.min(y.length, n.length) - 2)) === n.slice(0, Math.max(4, Math.min(y.length, n.length) - 2)))))); if (c) return { id:c.id, w, own:true }; }
  for (const w of ws){ const n = normTxt(w), k = Q_KIND.find(([, re]) => re.test(n)), id = k && kindCat(k[0]); if (id) return { id, w }; }
  return null;
}
/* Слова → числа, дати, валюта */
function quickTok(text){
  let s = String(text || "").replace(/\s*\n+\s*/g, " ; ").replace(/[\u00a0\u202f\u2009]/g, " ").replace(/[’ʼ`´]/g, "'").replace(/[–—−]/g, "-").replace(/(\d)\s?(€|₴|\$|£|₺|zł|kč|ft\b)/gi, "$1 $2 ").replace(/(€|₴|\$|£|₺)\s?(\d)/g, " $1 $2").replace(/([+\-])\s+(?=\d)/g, "$1").replace(/(\d)(eur|euro|євро|евро|грн|uah|usd|pln)/gi, "$1 $2");
  const raw = s.split(/\s+/).filter(Boolean), T = [];
  for (let i = 0; i < raw.length; i++){
    const end = /[,;.!?:]$/.test(raw[i]) ? raw[i].slice(-1) : "", w = raw[i].replace(/^[("«„“]+|[)"»“”!?;:]+$/g, ""), b = w.replace(/[.,;:!?]+$/, ""), lw = b.toLowerCase();
    if (!b) continue;
    let m;
    if (Q_NUM[lw] !== undefined && !/^\d/.test(b)){                // числа словами: «двадцять три сорок» → 23,40
      const ns = []; let cur = null, low = 1e9, j = i;
      for (; j < raw.length; j++){ const v = Q_NUM[raw[j].toLowerCase().replace(/[.,;:!?]+$/, "").replace(/[’ʼ]/g, "'")]; if (v === undefined) break;
        if (v === 1000){ cur = (cur || 1) * 1000; low = 1000; continue; } const mag = v >= 100 ? 100 : v >= 20 ? 10 : 1; if (cur !== null && mag < low && !(low === 10 && v >= 10 && v < 20)){ cur += v; low = v >= 10 && v < 20 ? 1 : mag; } else { if (cur !== null) ns.push(cur); cur = v; low = v >= 10 && v < 20 ? 1 : mag; } }
      if (cur !== null) ns.push(cur); ns.forEach(v => T.push({ t:"n", v:v * 100, int:true, w:String(v), word:true })); i = j - 1; continue;
    }
    if ((m = b.match(/^(\d{1,2})\.(\d{1,2})(?:\.(\d{2}|\d{4}))?$/)) && +m[1] >= 1 && +m[1] <= 31 && +m[2] >= 1 && +m[2] <= 12 && (m[3] || /\.$/.test(w) || m[2].length === 2)) T.push({ t:"d", d:[+m[1], +m[2], m[3] ? +(m[3].length === 2 ? "20" + m[3] : m[3]) : 0], sure: !!m[3] || /\.$/.test(w), v: Math.round(parseFloat(m[1] + "." + m[2].padEnd(2, "0")) * 100), w:b });
    else if ((m = b.match(/^(\d{4})-(\d{2})-(\d{2})$/))) T.push({ t:"d", d:[+m[3], +m[2], +m[1]], sure:true, w:b });
    else if ((m = b.match(/^([+\-]?)(\d{1,3}(?:[.\s]\d{3})+|\d+)(?:[.,:](\d{1,2}))?(-?)$/)) && m[2].replace(/\D/g, "").length <= 7) T.push({ t:"n", v:(+m[2].replace(/\D/g, "")) * 100 + (m[3] ? +m[3].padEnd(2, "0") : 0), int: !m[3], dec: !!m[3], sg: m[1] || (m[4] ? "-" : ""), w:b, n2: /^\d{2}$/.test(b), n3: /^\d{3}$/.test(b), clock: /:/.test(b) });
    else if ((m = b.match(/^([+\-]?)(\d{3}),(\d{2})$/))) T.push({ t:"n", v:+m[2] * 100 + +m[3], dec:true, sg:m[1], w:b });
    else { const c = Q_CUR.find(([, re]) => re.test(lw)); if (c) T.push({ t:"c", cur:c[0], w:b }); else T.push({ t:"w", w:b, l:lw, end }); }
    if (end && end !== "." && end !== ":") T.push({ t:"s", w:end });
  }
  // «1 300,52», «23 40», «23 € 40» — частини одного числа
  for (let i = 0; i < T.length; i++){ const a = T[i]; if (a.t !== "n" || a.dec) continue; const b = T[i + 1], c = T[i + 2];
    if (b && b.t === "n" && !b.sg && a.int && a.v < 100000 && (b.n3 || (b.dec && b.v >= 10000 && b.v < 100000 && /^\d{3},/.test(b.w)))){ a.v = a.v * 1000 + b.v; a.dec = b.dec; a.int = !b.dec; T.splice(i + 1, 1); i--; continue; }
    if (b && b.t === "n" && !b.sg && b.int && (b.n2 || (b.word && b.v >= 1000 && b.v < 10000)) && !(c && c.t === "n" && c.n2)){ a.v += b.v / 100; a.dec = true; a.int = false; T.splice(i + 1, 1); continue; }
    if (b && b.t === "c" && c && c.t === "n" && c.int && (c.n2 || c.word) && c.v < 10000 && !(T[i + 3] && T[i + 3].t === "c")){ a.v += c.v / 100; a.dec = true; a.int = false; T.splice(i + 2, 1); } }
  return T;
}
function quickDate(d, m, y){ const t = todayStr(); let yy = y || +t.slice(0, 4), s = yy + "-" + pad2(m) + "-" + pad2(d); if (d > daysIn(yy + "-" + pad2(m))) return ""; if (!y && s > addDays(t, 31)) s = (yy - 1) + s.slice(4); return s; }
function parseQuick(text){
  const today = todayStr(), B = quickBase(), rc = quickReceipt(text, B); if (rc) return { items:[rc] };
  const T = quickTok(text), items = []; let per = null;
  // дати
  for (let i = 0; i < T.length; i++){ const a = T[i], p = T[i - 1], nx = T[i + 1]; let D = "";
    if (a.t === "w"){
      if (/^(сьогодні|сегодня|heute|today)$/.test(a.l)) D = today; else if (/^(вчора|вчера|gestern|yesterday)$/.test(a.l)) D = addDays(today, -1); else if (/^(позавчора|позавчера|vorgestern)$/.test(a.l)) D = addDays(today, -2);
      else { const mi = Q_MON.findIndex(r => r.test(a.l)); if (mi >= 0){ if (p && p.t === "n" && p.int && p.v >= 100 && p.v <= 3100 && !p.cur){ D = quickDate(p.v / 100, mi + 1, 0); T.splice(i - 1, 1); i--; } else per = { m:mi + 1 }; a.t = "x"; }
        const wi = Q_WD.findIndex(r => r.test(a.l)); if (wi >= 0){ const td = new Date(today + "T12:00:00").getDay(); D = addDays(today, -(((td - wi) + 7) % 7 || 7)); }
        if (/^(тому|назад|ago)$/.test(a.l) && p && p.t === "w" && /^(дн|день|дня|day)/.test(p.l) && T[i - 2] && T[i - 2].t === "n"){ D = addDays(today, -Math.round(T[i - 2].v / 100)); T.splice(i - 2, 2); i -= 2; } } }
    if (a.t === "d"){ const other = T.some(x => x !== a && x.t === "n"), money = nx && nx.t === "c"; if ((a.sure || other) && !money) D = quickDate(a.d[0], a.d[1], a.d[2]); if (!D){ a.t = "n"; a.dec = true; } }
    if (D){ a.t = "D"; a.D = D; } }
  for (let i = 0; i < T.length; i++) if (T[i].t === "c"){ const a = T[i - 1], b = T[i + 1]; const x = a && a.t === "n" && !a.cur ? a : b && b.t === "n" && !b.cur ? b : null; if (x) x.cur = T[i].cur; T[i].t = "x"; }
  const V = T.filter(x => x.t !== "x"), rank = x => x.cur ? 3 : x.dec ? 2 : 1, side = w => Q_NOISE.test(w.l) || !!quickAcc(w.w, B), segs = [[]];
  V.forEach(x => { if (x.t === "s") segs.push([]); else segs[segs.length - 1].push(x); });
  if (!V.some(x => x.t === "n" && x.v > 0)) return { items:[], ask: quickAsk(T, B, per) };
  let carry = [];
  segs.forEach(sg0 => {                       // частина між комами — зазвичай одна покупка
    const sg = carry.concat(sg0), N = sg.filter(x => x.t === "n"), last = items[items.length - 1]; if (!sg0.length) return;
    if (!N.some(x => x.v > 0)){ const w = sg0.filter(x => x.t === "w"), D = sg0.find(x => x.t === "D"); if (last && w.every(side)){ last.ws.push(...w); if (D && !last.D) last.D = D.D; } else carry = sg; return; }
    carry = [];
    const top = N.reduce((m, x) => Math.max(m, rank(x)), 0);
    N.forEach(x => { const i = sg.indexOf(x), p = sg[i - 1], nx = sg[i + 1]; x.money = x.v > 0 && (rank(x) === top || (top === 3 && rank(x) === 2) || (p && p.t === "w" && (!nx || nx.t !== "w"))); });
    if (N.length > 1 && N[0] === sg.find(x => x.t === "n" || x.t === "w") && N[0].int && N[0].v <= 1000 && !N[0].cur && !N[0].sg && sg[sg.length - 1] === N[N.length - 1]) N[0].money = false;       // «2 кави 6»
    N.forEach(x => { if (!x.money){ x.t = "w"; x.l = x.w; x.qty = true; } });
    const M = sg.filter(x => x.t === "n"), dt = x => (x.find(y => y.t === "D") || {}).D || "", wd = x => x.filter(y => y.t === "w");
    if (M.length === 1){ items.push({ n:M[0], ws:wd(sg), D:dt(sg) }); return; }
    const f = sg.find(x => x.t === "n" || (x.t === "w" && !Q_NOISE.test(x.l))), front = f && f.t === "n"; let cur = null, buf = [];       // кілька сум без ком: «лідл 23 кава 3» або «23 лідл 3 кава»
    sg.forEach(x => { if (x.t === "n"){ cur = { n:x, ws: front ? [] : wd(buf), D: front ? "" : dt(buf) }; if (front && buf.length) cur.D = dt(buf); buf = []; items.push(cur); } else if (front && cur){ if (x.t === "D"){ if (!cur.D) cur.D = x.D; } else cur.ws.push(x); } else buf.push(x); });
    if (buf.length && cur){ cur.ws.push(...wd(buf)); if (!cur.D) cur.D = dt(buf); }
  });
  if (carry.length && items.length){ const it = items[items.length - 1]; it.ws.push(...carry.filter(x => x.t === "w")); if (!it.D) it.D = (carry.find(x => x.t === "D") || {}).D || ""; }
  const end = V[V.length - 1], lastD = V[0].t === "D" ? V[0].D : end.t === "D" ? end.D : "";       // «вчора: …» або «…, кава 3,20 вчора» — дата стосується всього
  return { items: items.map(x => quickItem(x, B, x.D || lastD || today)).filter(Boolean) };
}
function quickItem(x, B, date){
  const open = S.meta.accounts.filter(a => !a.closed), own = open.filter(a => !debtAcc(a.id)), cash = own.find(a => a.type === "cash"), main = own.find(a => a.id === S.lastAcc) || own.find(a => a.type !== "cash") || own[0] || open[0];
  let kind = x.n.sg === "+" ? "in" : "out", acc = null, to = null, back = false, debt = false, take = false, move = false; const W = [];
  x.ws.forEach(a => { const w = a.l; if (Q_IN.test(w)){ kind = "in"; if (/зарплат|gehalt|lohn|salary|кіндергельд|kindergeld/.test(w)) W.push(a.w); return; } if (Q_BACK.test(w)){ kind = "in"; back = true; return; } if (Q_CASH.test(w)){ take = true; return; } if (Q_MOVE.test(w)){ move = true; return; } if (Q_DEBT.test(w)){ debt = true; return; }
    const ac = quickAcc(a.w, B); if (ac && !a.qty){ if (!acc) acc = ac; else if (ac.id !== acc.id) to = ac; return; } W.push(a.w); });
  if (!main) return null;
  while (W.length && Q_NOISE.test(W[0].toLowerCase())) W.shift(); while (W.length && Q_NOISE.test(W[W.length - 1].toLowerCase())) W.pop();
  const eurRate = x.n.cur && x.n.cur !== "EUR" ? fxRate(x.n.cur) : 0, o = { amt:x.n.v, k:x.n.v + (x.n.cur || ""), date, memo:"", payee:"", cat:null, acc:main.id, to:null };
  if (x.n.cur && x.n.cur !== "EUR"){ if (eurRate){ o.fx = { cur:x.n.cur, amt:x.n.v, rate:eurRate }; o.amt = Math.round(x.n.v / eurRate); } else o.need = x.n.cur; }
  const bank = own.find(a => a.type !== "cash" && acc && a.id === acc.id) || (main.type !== "cash" && !debtAcc(main.id) ? main : own.find(a => a.type !== "cash"));
  if (take && cash && bank) return Object.assign(o, { kind:"xfer", acc:bank.id, to:cash.id });
  if (acc && debtAcc(acc.id) && (debt || move || !W.length) && kind === "out") return Object.assign(o, { kind:"xfer", acc:main.id, to:acc.id });
  if (acc && to && (move || !W.length)) return Object.assign(o, { kind:"xfer", acc:acc.id, to:to.id });
  if (acc) o.acc = acc.id;
  const hit = quickName(W, B); let rest = W;
  if (hit){ o.payee = hit.nm; rest = W.slice(0, hit.i).concat(W.slice(hit.i + hit.n)).filter(w => !Q_NOISE.test(w.toLowerCase())); o.memo = rest.join(" "); }
  o.kind = kind;
  if (kind === "in"){ o.cat = "rta"; if (!o.payee) o.payee = capName(W.join(" ")); if (back){ const c = suggestCat({ id:"", payee:o.payee, memo:"", amt:-1, acc:o.acc }); if (c && !(catById(c) || {}).pay) o.cat = c; } return o; }
  const pcat = o.payee ? suggestCat({ id:"", payee:o.payee, memo:"", amt:-1, acc:o.acc }) : null, wc = quickCat(rest.length || hit ? rest : W);
  if (pcat && !(catById(pcat) || {}).pay && !(wc && wc.own)) o.cat = pcat; else if (wc) o.cat = wc.id;
  if (!o.payee) o.payee = wc && wc.own && W.length === 1 && normTxt(W[0]).length >= 4 && normTxt((catById(wc.id) || {}).name).startsWith(normTxt(W[0]).slice(0, 5)) ? "" : capName(W.join(" "));
  if (!o.cat && o.payee){ const k = suggestCat({ id:"", payee:o.payee, memo:"", amt:-1, acc:o.acc }); if (k && !(catById(k) || {}).pay) o.cat = k; }
  if (!o.cat){ const k = amtCat(o.amt, o.date); if (k && !o.payee) o.cat = k; }
  return o;
}
const capName = s => { s = String(s || "").trim().slice(0, 60); return s ? s[0].toUpperCase() + s.slice(1) : ""; };
/* Текст чека («Сканувати текст» на iPhone) або повідомлення банку: магазин, сума, дата */
function quickReceipt(text, B){
  const L2 = String(text || "").split(/\n+/).map(s => s.trim()).filter(Boolean); if (L2.length < 4) return null;
  const num = s => { const m = s.replace(/\s(?=[.,]\d{2}\b)|(\d)\s(?=[.,])/g, "$1").match(/-?\d{1,3}(?:[. ]\d{3})*[.,]\d{2}(?!\d)/g); return m ? m.map(x => Math.round(parseFloat(x.replace(/[ .](?=\d{3})/g, "").replace(",", ".")) * 100)) : []; };
  const SUM = /(zu\s?zahlen|summe|gesamt|total|endbetrag|kartenzahlung|betrag|сума|до сплати|разом|всього|итого|к оплате|amount due|balance)/i, NO = /(mwst|ust|netto|steuer|rabatt|ersparnis|rückgeld|gegeben|пдв|решта|subtotal|zwischensumme|punkte|bonus)/i;
  let best = 0; L2.forEach((s, i) => { if (!SUM.test(s) || NO.test(s)) return; const v = num(s).concat(num(s).length ? [] : num(L2[i + 1] || "")); v.forEach(x => { if (x > best) best = x; }); });
  const all = L2.flatMap(num); if (all.length < 2 && !best) return null; if (!best) best = Math.max(...all.filter(x => x > 0), 0); if (!(best > 0)) return null;
  let shop = null; const hay = L2.slice(0, 8).concat(L2.slice(-6)); for (const s of hay){ const n = normTxt(s), h = SHOP_NM.find(([re]) => n.split(" ").some((_, i, A) => re.test(A.slice(i).join(" ")))); if (h && !/^(Google|Apple|C&A|HIT|JET|Bolt)$/.test(h[1])){ shop = h[1]; break; } }
  const own = ownNames(), nm = shop ? own(shop) : (() => { const s = L2.find(x => /[a-zа-яіїєäöü]{3}/i.test(x) && !/\d{3}/.test(x) && !/(str|weg|platz|tel|kasse|bon|rechnung|quittung|beleg)/i.test(x)); if (!s) return ""; const h = quickName(s.split(/\s+/), B); return h ? h.nm : prettyShop(s); })();
  const dm = String(text).match(/\b(\d{1,2})[.\/](\d{1,2})[.\/](\d{4}|\d{2})\b/), D = dm && +dm[2] <= 12 ? quickDate(+dm[1], +dm[2], +(dm[3].length === 2 ? "20" + dm[3] : dm[3])) : "", today = todayStr();
  const it = quickItem({ n:{ v:best, sg:"" }, ws:[] }, B, D && D <= today && D > addDays(today, -400) ? D : today); if (!it) return null;
  it.payee = nm; const c = nm && suggestCat({ id:"", payee:nm, memo:"", amt:-1, acc:it.acc }); it.cat = c && !(catById(c) || {}).pay ? c : null; it.receipt = true; return it;
}
/* Питання без суми: «скільки на лідл у листопаді» */
function quickAsk(T, B, per){
  const ws = []; let year = 0, days = null; const today = todayStr(), nowM = curMonth(); let D = "";
  T.forEach(a => { if (a.t === "D"){ D = a.D; return; } if (a.t !== "w") return; if (/^20\d\d$/.test(a.l)){ year = +a.l; return; } if (/^(року|рік|год|году|jahr|year)$/.test(a.l)){ year = year || +today.slice(0, 4); return; } if (/^(місяць|місяця|місяці|месяц|месяце|monat|month|цього|цьому|этом|dieses|diesen|this|минулого|минулому|прошлом|letzten|last)$/.test(a.l)){ if (/^(минул|прошл|letzt|last)/.test(a.l)) days = addMonth(nowM, -1); return; } if (Q_ASK.test(a.l) || Q_NOISE.test(a.l)) return; ws.push(a.w); });
  if (per){ const y = year || (per.m > +nowM.slice(5, 7) ? +nowM.slice(0, 4) - 1 : +nowM.slice(0, 4)); days = y + "-" + pad2(per.m); }
  if (!ws.length && !days && !year) return null;
  const nm = quickName(ws, B), ct = quickCat(ws), all = ws.length === 0; if (!nm && !ct && !all) return { none: ws.join(" ") };
  const useCat = ct && ct.own && !(nm && nm.sc >= 15), key = nm ? skel(nm.nm) : "", own = ownNames(), kOf = {}, pk = p => kOf[p] || (kOf[p] = skel(rawName(p) ? own(prettyShop(p)) : p) || "-");
  const hit = t => all ? true : useCat || !nm ? tparts(t).some(x => x.cat === ct.id) : pk(t.payee || "") === key;
  const by = {}; let n = 0, sum = 0, N = 0, S0 = 0, last = null;
  for (const t of allTx()){ if (t.to || isTech(t) || t.date > today || t.cat === "rta" || !t.cat || !hit(t)) continue; const v = -tparts(t).reduce((s, x) => s + (useCat || !nm && !all ? (x.cat === ct.id ? x.amt : 0) : debtCat(catById(x.cat)) && all ? 0 : x.amt), 0); if (!v) continue;
    const m = t.date.slice(0, 7); by[m] = (by[m] || 0) + v; S0 += v; if (v > 0) N++; if (D ? t.date === D : days ? m === days : year ? +m.slice(0, 4) === year : m === nowM){ sum += v; if (v > 0) n++; } if (!last || t.date > last.date) last = t; }
  const c = catById(ct && ct.id); return { title: all ? "" : useCat || !nm ? c.name : nm.nm, icon: useCat || !nm ? (c ? catIcon(c) : "🧾") : "", cat: useCat || !nm ? (ct || {}).id : "", payee: useCat || !nm ? "" : nm.nm, sum, n, by, total:S0, N, D, m: days || (year || D ? "" : nowM), year, last };
}
/* Вікно «Одним рядком» */
function quickSheet(pre){
  if (!S.meta.accounts.some(a => !a.closed)) return addAccSheet();
  let R = { items:[] }, own = {}, off = new Set(); const today = todayStr();
  const key = (x, i) => x.kind + "|" + (x.k || x.amt) + "|" + x.payee + "|" + i, open = S.meta.accounts.filter(a => !a.closed);
  openSheet("Одним рядком", '<div class="qk-f"><textarea id="qkT" rows="2" enterkeyhint="done" autocapitalize="none" autocomplete="off" spellcheck="false" aria-label="' + esc(L("Що ви купили й за скільки")) + '" placeholder="' + esc(L("лідл 23,40 вчора, кава 3,20")) + '">' + esc(pre || "") + '</textarea><button type="button" class="qk-x" id="qkX" aria-label="' + esc(L("Очистити")) + '" hidden>✕</button></div>' +
    '<div id="qkR"></div><div class="txfoot" id="qkF" hidden><button type="button" class="btn wide" id="qkGo"></button></div>', el => {
    const ta = q(el, "#qkT"), box = q(el, "#qkR"), val = (x, i) => Object.assign({}, x, own[key(x, i)] || {}), list = () => R.items.map((x, i) => val(x, i)).filter((x, i) => !off.has(key(R.items[i], i)));
    const chip = (cls, text, ctl) => '<label class="tf' + cls + '"><span data-noi18n>' + text + '</span>' + CHEV_D + ctl + '</label>';
    const card = (x0, i) => { if (off.has(key(x0, i))) return ""; const x = val(x0, i), c = catById(x.cat), a = accById(x.acc) || {}, to = accById(x.to) || {}, X = x.kind === "xfer", inn = x.kind === "in";
      const nm = X ? (debtAcc(x.to) ? L("Платіж за боргом") : L("Переказ")) : esc(x.payee || (c ? c.name : inn ? L("Дохід") : L("Витрата")));
      const day = x.date === today ? L("Сьогодні") : x.date === addDays(today, -1) ? L("Вчора") : dayLabel(x.date);
      return '<div class="card qk-i" data-i="' + i + '"><div class="qk-h">' + (X ? avatar(IC.swap, "#8b92a1") : x.cat === "rta" ? avatar("💰", "#2fd480") : c ? avatar(catIcon(c), hue(c.id)) : avatar("❓", "#8b92a1")) +
        '<div class="m"><b data-noi18n>' + nm + '</b><small data-noi18n>' + esc(X ? (a.name || "") + " → " + (to.name || "") : x.memo || (x.fx ? fxStr(x.fx) : x.receipt ? L("з чека") : "")) + '</small></div><b class="num amt' + (inn ? " in" : "") + '">' + (inn ? "+" : "−") + (x.need ? NF.format(x.amt / 100) + " " + CUR[x.need] : eur(x.amt)) + '</b><button type="button" class="qk-d" data-del aria-label="' + esc(L("Прибрати")) + '">✕</button></div>' +
        (x.need ? '<div class="fx-rate qk-fx"><span>1 € =</span><input type="text" inputmode="decimal" data-rate aria-label="Курс" placeholder="курс"><b>' + CUR[x.need] + '</b><button type="button" class="btn sec small" data-rget>Курс сьогодні</button></div>' : "") +
        '<div class="qk-c">' + (X ? "" : chip(x.cat ? "" : " miss", x.cat === "rta" ? "💰 " + L("Дохід") : c ? esc(catIcon(c) + " " + c.name) : L("Категорія?"), '<select data-f="cat" aria-label="Категорія">' + catOptions(x.cat || "", inn) + '</select>')) +
        chip("", esc(day), '<input type="date" data-f="date" aria-label="Дата" value="' + x.date + '">') + (X ? "" : chip("", esc(a.name || ""), '<select data-f="acc" aria-label="Рахунок">' + open.map(y => '<option value="' + y.id + '"' + (y.id === x.acc ? " selected" : "") + '>' + esc(y.name) + '</option>').join("") + '</select>')) + '</div></div>'; };
    const HELP = [["🎤", "Скажіть уголос", "Мікрофон — на клавіатурі. Можна кілька покупок одразу."], ["📷", "Зчитайте чек", "Торкніться поля ще раз → «Сканувати текст» — і наведіть камеру."], ["💬", "Вставте повідомлення банку", "Програма сама знайде магазин, суму й дату."], ["🔎", "Запитайте без суми", "«Скільки на лідл у листопаді» — і побачите відповідь."]];
    const EX = ["лідл 23,40 вчора", "кава 3,20 і dm 8,15", "зняв готівку 50", "скільки на продукти цього року"];
    const help = () => '<div class="card qk-help">' + HELP.map(h => '<div><i>' + h[0] + '</i><span><b>' + h[1] + '</b><small>' + h[2] + '</small></span></div>').join("") + '</div><div class="chips qk-ex">' + EX.map(x => '<button type="button" data-ex="' + esc(L(x)) + '" data-noi18n>' + esc(L(x)) + '</button>').join("") + '</div>';
    const ask = A => { if (!A) return help(); if (A.none != null) return '<div class="card empty">' + LT("Про «{x}» записів немає. Щоб записати витрату, додайте суму.", { x: '<span data-noi18n>' + esc(A.none) + '</span>' }) + '</div>';
      const per = A.D ? dayLabel(A.D) : A.m ? capMonth(A.m) + (A.m.slice(0, 4) === today.slice(0, 4) ? "" : " " + A.m.slice(0, 4)) : A.year ? String(A.year) : "", end = A.m || curMonth(), ms = [5, 4, 3, 2, 1, 0].map(k => addMonth(end, -k)), mx = Math.max(1, ...ms.map(m => A.by[m] || 0)), y = +end.slice(0, 4), yr = Object.keys(A.by).filter(m => +m.slice(0, 4) === y).reduce((s, m) => s + A.by[m], 0);
      return '<div class="card qk-a"><small>' + (A.title ? '<span data-noi18n>' + esc((A.icon ? A.icon + " " : "") + A.title) + '</span>' : L("Усі витрати")) + ' · <span>' + esc(per) + '</span></small><b class="num">' + eur(A.sum) + '</b><p>' + (A.n ? nOp1(A.n) + (A.n > 1 ? " · " + LT("≈ {x} за раз", { x: eur(Math.round(A.sum / A.n)) }) : "") : L("Нічого не витрачено")) + '</p>' +
        '<div class="qk-b" aria-hidden="true">' + ms.map(m => '<div' + (m === A.m ? ' class="on"' : "") + '><small class="num">' + (A.by[m] > 0 ? k0(A.by[m]) : "") + '</small><i style="height:' + Math.max(2, Math.round(Math.max(0, A.by[m] || 0) / mx * 72)) + 'px"></i><span>' + MSHORT[+m.slice(5, 7) - 1] + '</span></div>').join("") + '</div>' +
        '<p>' + LT("За {y} рік: {x}", { y, x: '<b class="num">' + eur(yr) + '</b>' }) + '</p>' + (A.payee || A.cat ? '<button type="button" class="btn sec wide" id="qkOps">Показати операції</button>' : "") + '</div>'; };
    const paint = () => { const L2 = list(), txt = ta.value.trim(); q(el, "#qkX").hidden = !txt;
      box.innerHTML = !txt ? help() : R.items.length ? R.items.map(card).join("") : R.ask ? ask(R.ask) : '<p class="muted qk-w">' + L("Додайте суму, наприклад: лідл 23,40") + '</p>';
      q(el, "#qkF").hidden = !L2.length; const net = L2.reduce((s, x) => s + (x.kind === "xfer" ? 0 : x.kind === "in" ? x.amt : -x.amt), 0), nd = L2.some(x => x.need);
      q(el, "#qkGo").textContent = (L2.length > 1 ? L("Додати") + " " + nOp1(L2.length) : L("Додати")) + (net && !nd ? " · " + (net > 0 ? "+" : "") + eur(net) : "");
      const ops = q(el, "#qkOps"); if (ops) ops.onclick = () => { const A = R.ask; txClear(); if (A.cat){ S.catFilter = A.cat; } else S.search = A.payee; if (A.m){ S.txPer = "m"; S.txM = A.m; } S.tab = "tx"; closeSheet(); window.scrollTo(0, 0); refresh(); }; };
    const run = () => { try { R = ta.value.trim() ? parseQuick(ta.value) : { items:[] }; } catch(_){ R = { items:[] }; } ta.style.height = "auto"; ta.style.height = Math.min(168, ta.scrollHeight) + "px"; paint(); };
    ta.addEventListener("input", () => { off = new Set(); run(); }); q(el, "#qkX").onclick = () => { ta.value = ""; own = {}; off = new Set(); run(); ta.focus(); };
    const set = (i, o) => { const k = key(R.items[i], i); own[k] = Object.assign(own[k] || {}, o); };
    box.addEventListener("change", e => { const f = e.target.dataset.f, cd = e.target.closest("[data-i]"); if (!f || !cd) return; const i = +cd.dataset.i; if (f === "date" && !e.target.value) return; set(i, { [f]: e.target.value || null }); haptic(); paint(); });
    box.addEventListener("click", e => { const x = e.target.closest("[data-ex]"); if (x){ ta.value = x.dataset.ex; run(); return ta.focus(); }
      const cd = e.target.closest("[data-i]"); if (!cd) return; const i = +cd.dataset.i, it = R.items[i];
      if (e.target.closest("[data-del]")){ off.add(key(it, i)); haptic(); paint(); }
      const g = e.target.closest("[data-rget]"); if (g){ g.disabled = true; g.textContent = "…"; fetchRate(it.need).then(r => { setFx(it.need, Math.round(r * 10000) / 10000); if (el.isConnected) run(); }).catch(() => { g.disabled = false; g.textContent = L("Курс сьогодні"); toast("Не вдалося отримати курс — впишіть його вручну"); }); } });
    box.addEventListener("focusout", e => { if (!e.target.matches("[data-rate]")) return; const r = parseRate(e.target.value), it = R.items[+e.target.closest("[data-i]").dataset.i]; if (r && it && it.need){ setFx(it.need, r); setTimeout(run); } });
    const save = () => { const L2 = list(); if (!L2.length) return; if (L2.some(x => x.need)) return toast(L("Вкажіть курс") + " " + L2.find(x => x.need).need);
      if (L2.some(x => x.kind !== "xfer" && !x.cat)){ const m = q(box, ".tf.miss"); if (m) m.scrollIntoView({ block:"center" }); return toast("Виберіть категорію"); }
      const n = quickSave(L2); closeSheet(); refresh(); toast(n > 1 ? L("Додано:") + " " + nOp1(n) : L("Додано:") + " " + quickLabel(L2[0])); };
    q(el, "#qkGo").onclick = save; ta.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && list().length && !R.items.some(x => x.receipt)){ e.preventDefault(); save(); } });
    run(); try { ta.focus({ preventScroll:true }); } catch(_){ ta.focus(); } ta.setSelectionRange(ta.value.length, ta.value.length);
  });
}
const quickLabel = x => (x.kind === "xfer" ? (accById(x.to) || {}).name || "" : x.payee || (catById(x.cat) || {}).name || "") + " " + (x.kind === "in" ? "+" : "−") + eur(x.amt);
function quickSave(L2){
  let ts = Date.now();
  L2.forEach(x => { const pc = catById(x.cat), n = { id:rid(), ts: ts++, date:x.date, acc:x.acc, memo:x.memo || "" };
    if (x.kind === "xfer" || (pc && pc.pay && accById(pc.pay) && pc.pay !== x.acc)){ n.to = x.kind === "xfer" ? x.to : pc.pay; n.amt = -x.amt; n.cat = null; n.payee = ""; }
    else { n.cat = x.cat; n.payee = x.payee || ""; n.amt = x.kind === "in" ? x.amt : -x.amt; }
    if (x.fx) n.fx = clone(x.fx); else { const c = n.to ? accCur(n.acc) || accCur(n.to) : accCur(n.acc), r = c ? fxRate(c) : 0; if (r) n.fx = { cur:c, amt: Math.round(x.amt * r), rate:r }; }
    putTx(n); if (!debtAcc(n.acc)) S.lastAcc = n.acc; });
  note(L2.length > 1 ? "Одним рядком: " + nOp1(L2.length) : quickLabel(L2[0])); haptic(); if (L2.length === 1){ const x = L2[0], pc = catById(x.cat), d = x.kind === "xfer" ? x.to : pc && pc.pay !== x.acc && pc.pay; if (d && debtAcc(d) && x.date <= todayStr()) arenaHit(d, x.amt); } return L2.length;
}
function triageSheet(){
  const skip = new Set(), since = addDays(todayStr(), -180), d30 = addDays(todayStr(), -30), cc = {};
  for (const x of allTx()) if (!x.to && x.amt < 0 && x.cat && x.cat !== "rta" && x.date >= since) cc[x.cat] = (cc[x.cat] || 0) + (x.date >= d30 ? 10 : 1);
  const top = allCats().filter(c => !c.hidden && !c.pay).sort((a, b) => (cc[b.id] || 0) - (cc[a.id] || 0)).slice(0, 8);
  const catLabel = c => c === "rta" ? "Готово до розподілу" : catById(c).pay ? "💳 Борг: " + ((accById(catById(c).pay) || {}).name || catById(c).name) : (catIcon(catById(c)) ? catIcon(catById(c)) + " " : "") + catById(c).name;
  const debtCats = allCats().filter(c => c.pay && openDebtCat(c.id));
  openSheet("Розібрати без категорії", '<div id="trBox"></div>', el => {
    const paint = () => {
      const list = allTx().filter(t => isUnc(t) && !skip.has(t.id)).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
      const box = q(el,"#trBox");
      if (!list.length){ box.innerHTML = '<div class="card empty" style="text-align:center">Усе розібрано 🎉</div><button class="btn wide" data-x>Готово</button>'; return; }
      const t = list[0], sug = suggestCat(t), k = merchKey(t), same = k ? list.filter(x => x !== t && merchKey(x) === k && (x.amt > 0) === (t.amt > 0)) : [];
      const a = accById(t.acc);
      const sugAll = list.length > 1 ? list.map(x => [x, suggestCat(x)]).filter(([, c]) => c) : [];
      box.innerHTML = '<div class="muted tr-n">Залишилось: ' + list.length + '</div>' +
        (sugAll.length > 1 ? '<button class="btn sec wide" id="trBulk" style="margin:0 0 10px">⚡ Прийняти всі підказки (' + sugAll.length + ')</button>' : "") +
        '<div class="card tr-card" id="trCard"><div class="tr-amt num ' + (t.amt > 0 ? "pos" : "") + '">' + (t.amt > 0 ? "+" : "") + eur(t.amt) + '</div><div class="tr-p">' + esc(t.payee || t.memo || "—") + '</div>' +
        '<div class="muted tr-s">' + dayLabel(t.date) + (a ? " · " + esc(a.name) : "") + (t.hist ? " · історія" : "") + (t.memo && t.payee ? '<br>' + esc(t.memo) : "") + '</div></div>' +
        (sug ? '<button class="btn wide" id="trYes">✓ ' + esc(catLabel(sug)) + '</button>' : '<p class="muted" style="text-align:center;margin:4px 0 10px">Оберіть категорію: програма запам’ятає її для «' + esc(k || t.payee || "цього одержувача") + '»</p>') +
        (sug && same.length ? '<button class="btn sec wide" id="trAll" style="margin-top:8px">✓ Усі «' + esc(k) + '» (' + (same.length + 1) + ') → ' + esc(catLabel(sug)) + '</button>' : "") +
        '<div class="qrow tr-cats">' + (t.amt > 0 ? '<button data-c="rta">Готово до розподілу</button>' : "") + top.filter(c => c.id !== sug).map(c => '<button data-c="' + c.id + '">' + esc(catLabel(c.id)) + '</button>').join("") + '</div>' +
        (t.amt < 0 && debtCats.length ? '<div class="qrow tr-cats tr-debts"><span class="muted" style="width:100%;text-align:center;font-size:12.5px">Платіж за боргом:</span>' + debtCats.filter(c => c.id !== sug).map(c => '<button data-c="' + c.id + '">💳 ' + esc((accById(c.pay) || {}).name || c.name) + '</button>').join("") + '</div>' : "") +
        '<div class="row"><select id="trSel" class="btn sec"><option value="">Інша…</option>' + (t.amt < 0 && debtCats.length ? '<optgroup label="Борги (платіж)">' + debtCats.map(c => '<option value="' + c.id + '">' + esc((accById(c.pay) || {}).name || c.name) + '</option>').join("") + '</optgroup>' : "") + S.meta.groups.filter(g => !g.debts).map(g => '<optgroup label="' + esc(g.name) + '">' + g.cats.filter(c => !c.hidden && !c.pay).map(c => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join("") + '</optgroup>').join("") + '</select><button class="btn sec" id="trSkip">Пропустити</button></div>' +
        '<p class="muted" style="font-size:12.5px;text-align:center;margin:10px 0 0">Свайп вправо — так, вліво — пропустити</p>';
      const apply = (ids, c) => {
        const debt = c !== "rta" && catById(c).pay ? catById(c).pay : null;
        ids.forEach(id => { const f = findTx(id); if (!f) return; const n = clone(f.t);
          if (debt && !n.hist && n.acc !== debt){ n.to = debt; n.cat = null; n.memo = (n.payee && !normTxt(n.memo || "").includes(normTxt(n.payee)) ? [n.payee, n.memo] : [n.memo]).filter(Boolean).join(" · "); n.payee = ""; putTx(n); coverDebtPayment(n); }   // платіж зменшує борг
          else { n.cat = c; putTx(n); } });
        if (t.payee && c !== "rta" && S.meta.payeeCat[t.payee] !== c){ S.meta.payeeCat[t.payee] = c; markDirty("meta"); }
        note((debt ? "Платіж за боргом «" + ((accById(debt) || {}).name || "") + "»" : "Категорія «" + (c === "rta" ? "Готово до розподілу" : catById(c).name) + "»") + ": " + ids.length + " " + plural(ids.length, "операція", "операції", "операцій"));
        refresh(); paint();
      };
      if (sug) q(el,"#trYes").onclick = () => apply([t.id], sug);
      if (q(el,"#trBulk")) q(el,"#trBulk").onclick = () => {
        const g = {}; sugAll.forEach(([x, c]) => (g[c] = g[c] || []).push(x));
        const lines = Object.keys(g).sort((a, b) => g[b].length - g[a].length).map(c => catLabel(c) + " — " + g[c].length);
        openSheet("Розкласти за підказками", '<p>' + sugAll.length + ' ' + plural(sugAll.length, "операцію", "операції", "операцій") + ' буде розкладено так:</p><div class="card lst" style="padding:4px 16px">' +
          Object.keys(g).sort((a, b) => g[b].length - g[a].length).map(c => '<div class="kv"><span>' + esc(catLabel(c)) + '</span><b class="num">' + g[c].length + '</b></div>').join("") +
          '</div><p class="muted" style="font-size:13px">Програма запам’ятає вибір для цих одержувачів. Скасувати можна кнопкою ↩︎.</p><div class="row"><button class="btn sec" data-x>Скасувати</button><button class="btn" id="bOk">Розкласти</button></div>', el2 => el2.querySelector("#bOk").onclick = () => {
          Object.keys(g).forEach(c => { const debt = c !== "rta" && catById(c).pay ? catById(c).pay : null;
            g[c].forEach(x => { const f = findTx(x.id); if (!f) return; const n = clone(f.t);
              if (debt && !n.hist && n.acc !== debt){ n.to = debt; n.cat = null; n.memo = (n.payee && !normTxt(n.memo || "").includes(normTxt(n.payee)) ? [n.payee, n.memo] : [n.memo]).filter(Boolean).join(" · "); n.payee = ""; putTx(n); coverDebtPayment(n); }
              else { n.cat = c; putTx(n); }
              if (x.payee && c !== "rta" && !S.meta.payeeCat[x.payee]){ S.meta.payeeCat[x.payee] = c; markDirty("meta"); } }); });
          note("Розкладено за підказками: " + sugAll.length); closeSheet(); refresh(); triageSheet();
        });
      };
      if (q(el,"#trAll")) q(el,"#trAll").onclick = () => apply([t.id, ...same.map(x => x.id)], sug);
      el.querySelectorAll(".tr-cats").forEach(x => x.onclick = e => { const b = e.target.closest("button"); if (b) apply([t.id], b.dataset.c); });
      q(el,"#trSel").onchange = e => { if (e.target.value) apply([t.id], e.target.value); };
      const skipIt = () => { skip.add(t.id); paint(); };
      q(el,"#trSkip").onclick = skipIt;
      const card = q(el,"#trCard"); let x0 = null;
      card.onpointerdown = e => { x0 = e.clientX; try { card.setPointerCapture(e.pointerId); } catch(_){} };
      card.onpointermove = e => { if (x0 == null) return; const dx = e.clientX - x0; card.style.transform = "translateX(" + dx + "px) rotate(" + (dx / 30) + "deg)"; card.style.opacity = String(1 - Math.min(.5, Math.abs(dx) / 400)); };
      card.onpointerup = card.onpointercancel = e => {
        if (x0 == null) return; const dx = e.clientX - x0; x0 = null; card.style.transform = ""; card.style.opacity = "";
        if (dx > 90 && sug) apply([t.id], sug); else if (dx < -90) skipIt();
      };
    };
    paint();
  });
}
/* ---------- Імпорт виписки з банку (CSV): ING, Sparkasse, N26, DKB, comdirect … ----------
   Колонки шукаються за назвами. Уже наявні операції пропускаються: та сама виписка (позначка imp)
   або ваша ручна операція з тією ж сумою в межах 3 днів. Операції раніше за початковий баланс рахунку не додаються. */
const normTxt = s => String(s || "").toLowerCase().replace(/[^a-zа-яіїєґёäöüß0-9]+/g, " ").trim();
function csvDecode(buf){ try { return new TextDecoder("utf-8", { fatal:true }).decode(buf); } catch(_){ return new TextDecoder("windows-1252").decode(buf); } }
function csvRows(text, sep){
  const rows = []; let row = [], f = "", qt = false;
  for (let i = 0; i < text.length; i++){
    const ch = text[i];
    if (qt){ if (ch === '"'){ if (text[i + 1] === '"'){ f += '"'; i++; } else qt = false; } else f += ch; }
    else if (ch === '"') qt = true;
    else if (ch === sep){ row.push(f); f = ""; }
    else if (ch === "\n" || ch === "\r"){ if (ch === "\r" && text[i + 1] === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; }
    else f += ch;
  }
  if (f || row.length){ row.push(f); rows.push(row); }
  return rows;
}
function csvAmt(v){
  let x = String(v == null ? "" : v).replace(/[\s\u00a0€]|EUR/gi, ""); if (!x || !/\d/.test(x)) return null;
  const neg = /^[-−]|[-−]$/.test(x); x = x.replace(/[-−+]/g, "");
  if (x.lastIndexOf(",") > x.lastIndexOf(".")) x = x.replace(/\./g, "").replace(",", "."); else x = x.replace(/,/g, "");
  const n = parseFloat(x); return isFinite(n) ? Math.round(n * 100) * (neg ? -1 : 1) : null;
}
function csvDate(v){
  const x = String(v || "").trim(); let m;
  if ((m = x.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2,4})/))) return (m[3].length === 2 ? "20" + m[3] : m[3]) + "-" + pad2(+m[2]) + "-" + pad2(+m[1]);
  if ((m = x.match(/^(\d{4})-(\d{2})-(\d{2})/))) return m[1] + "-" + m[2] + "-" + m[3];
  if ((m = x.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/))) return m[3] + "-" + pad2(+m[1]) + "-" + pad2(+m[2]);
  return null;
}
function csvParse(text){
  text = text.replace(/^\uFEFF/, "");
  const head = text.split(/\r?\n/).slice(0, 60), cnt = ch => head.reduce((n, l) => n + l.split(ch).length - 1, 0);
  const sep = cnt(";") >= cnt(",") && cnt(";") >= cnt("\t") ? ";" : cnt("\t") > cnt(",") ? "\t" : ",";
  const rows = csvRows(text, sep); let hi = -1, col = null;
  for (let i = 0; i < Math.min(rows.length, 60) && hi < 0; i++){
    const h = rows[i].map(normTxt), find = re => h.findIndex(x => re.test(x));
    const c = { date: find(/^(buchung|buchungstag|buchungsdatum|datum|date|booking date|transaction date|started date|дата)( |$)/), amt: find(/^(betrag|amount|umsatz|summe|сума)( |$)/),
      soll: find(/^(soll|debit|ausgang)( |$)/), haben: find(/^(haben|credit|eingang)( |$)/), text: find(/^(buchungstext|umsatzart|umsatztyp|vorgang|transaction type|type|тип)( |$)/),
      payee: find(/(auftraggeber|empfänger|empfaenger|begünstigter|beguenstigter|zahlungspflichtiger|payee|counterparty|partner name|^name|^description$|одержувач|отримувач)/),
      memo: find(/(verwendungszweck|payment reference|^reference|zweck|beschreibung|details|призначення)/) };
    if (c.date >= 0 && (c.amt >= 0 || (c.soll >= 0 && c.haben >= 0))){ hi = i; col = c; }
  }
  if (hi < 0) return null;
  const meta = rows.slice(0, hi).map(r => r.join(" ")).join("\n"), items = [], L = rows[hi].length;
  for (const r0 of rows.slice(hi + 1)){
    let r = r0;                                   // «;» усередині призначення платежу: зайві поля зливаємо назад у призначення
    if (r.length > L && col.memo >= 0){ const x = r.length - L; r = r.slice(0, col.memo).concat([r.slice(col.memo, col.memo + x + 1).join(sep)], r.slice(col.memo + x + 1)); }
    const date = csvDate(r[col.date]); if (!date) continue;
    let amt = col.amt >= 0 ? csvAmt(r[col.amt]) : null;
    if (amt == null && col.soll >= 0){ const so = csvAmt(r[col.soll]), ha = csvAmt(r[col.haben]); amt = (ha ? Math.abs(ha) : 0) - (so ? Math.abs(so) : 0); }
    if (!amt) continue;
    const text = col.text >= 0 ? String(r[col.text] || "").trim() : "";
    items.push({ date, amt, payee: (col.payee >= 0 ? String(r[col.payee] || "").trim() : "") || text, memo: col.memo >= 0 ? String(r[col.memo] || "").trim() : "" });
  }
  const sm = meta.match(/saldo\W+(-?[\d.,]+)/i);
  return { items, bank: /\bING\b/.test(meta) ? "ING" : /sparkasse/i.test(meta) ? "Sparkasse" : "", saldo: sm ? csvAmt(sm[1]) : null };
}
const csvName = p => String(p || "").split(/\s\/\/|\ssagt danke/i)[0].replace(/\b\w*\d{4,}\w*\b/g, "").replace(/(^|\s)(gmbh|mbh|ag|ab|se|kg|ug|ltd|inc|s\.?a\.?r\.?l\.?|s\.?c\.?a\.?|et cie\.?)(?=\s|$|[.,])\.?/gi, " ").replace(/\s{2,}/g, " ").trim().slice(0, 40);
const csvMemo = m => String(m || "").replace(/\bNR\s+\S+\s+\d+\b/gi, "").replace(/\b(kaufumsatz|debitkartenumsatz|visa|mastercard|apple pay|google pay|lastschrift|sepa)\b/gi, "").replace(/\b\w*\d{5,}\w*\b/g, "").replace(/\s{2,}/g, " ").trim().slice(0, 50);
function csvKnown(payee, memo){                // ваша назва платника, якщо вона трапляється у виписці
  const hay = " " + normTxt(payee + " " + memo) + " "; let best = null, bl = 0;
  for (const k in S.meta.payAlias || {}){ const nk = normTxt(k); if (nk.length >= 3 && nk.length > bl && hay.includes(" " + nk + " ") && S.meta.payeeCat[S.meta.payAlias[k]] !== undefined){ best = S.meta.payAlias[k]; bl = nk.length; } }      // об’єднані назви
  if (best) return best;
  for (const k in S.meta.payeeCat){ if (k.includes("(")) continue; const nk = normTxt(k);   // короткі назви (dm) — лише на початку платника
    if (nk.length >= 2 && nk.length > bl && (nk.length >= 3 ? hay.includes(" " + nk + " ") : hay.startsWith(" " + nk + " "))){ best = k; bl = nk.length; } }
  return best;
}
const dayDiff = (a, b) => Math.round((Date.parse(a + "T12:00:00") - Date.parse(b + "T12:00:00")) / 864e5);
function csvPlan(P, accId){
  const own = allTx().filter(t => (t.acc === accId || t.to === accId) && !t.sys).map(t => ({ t, amt: t.acc === accId ? t.amt : -t.amt, used:false }));
  const keys = {}; own.forEach(o => { if (o.t.imp) keys[o.t.imp] = (keys[o.t.imp] || 0) + 1; });
  const start = allTx().filter(t => t.sys === "start" && t.acc === accId).reduce((m, t) => !m || t.date < m ? t.date : m, "");
  const fresh = [], own2 = ownNames(); let dup = 0, hist = 0;
  for (const it of P.items){
    const key = "csv:" + it.date + "|" + it.amt + "|" + normTxt(it.payee).slice(0, 30) + "|" + normTxt(it.memo).slice(0, 30);
    if (keys[key]){ keys[key]--; const o = own.find(x => !x.used && x.t.imp === key); if (o) o.used = true; dup++; continue; }
    let m = null; own.forEach(o => { if (!o.used && o.amt === it.amt && Math.abs(dayDiff(o.t.date, it.date)) <= 3 && (!m || Math.abs(dayDiff(o.t.date, it.date)) < Math.abs(dayDiff(m.t.date, it.date)))) m = o; });
    if (m){ m.used = true; dup++; continue; }
    const old = !!(start && it.date < start); if (old) hist++;
    const rs = realShop({ payee:it.payee, memo:csvMemo(it.memo) }), rn = rs && !rs.kind ? own2(rs.name) : "";          // PayPal, Klarna: у виписці є справжній магазин
    const k = rn ? "" : csvKnown(it.payee, it.memo); let cat = rn ? (it.amt < 0 ? suggestCat({ id:"", payee:rn, memo:"", amt:-1, acc:accId }) : null) : k ? S.meta.payeeCat[k] : null, to = null;
    if (cat && cat !== "rta" && !catById(cat)) cat = null;
    if (it.amt > 0){ if (cat !== "rta" && !(cat && catById(cat) && !catById(cat).pay)) cat = "rta"; }
    else if (cat === "rta") cat = null;
    else if (cat && catById(cat).pay){ const da = S.meta.accounts.find(a => a.payCat === cat && !a.closed); if (da && da.id !== accId){ to = da.id; cat = null; } else cat = null; }
    if (it.amt < 0 && !cat && !to){
      const hay = " " + normTxt(it.payee + " " + it.memo) + " ";
      const da = S.meta.accounts.find(a => !a.closed && a.id !== accId && debtAcc(a.id) && normTxt(a.name).split(" ").some(w => w.length >= 4 && !/^(кредит|розстрочка|борг|kredit|rate|raten|loan|card|karte)$/.test(w) && !/\d/.test(w) && hay.includes(" " + w + " ")));
      if (da) to = da.id;
    }
    if (old && to){ cat = (accById(to) || {}).payCat || null; to = null; }       // в історії не переказ, а категорія погашення (лише для статистики)
    fresh.push({ date:it.date, amt:it.amt, key, name: rn || k || own2(prettyShop(it.payee)) || csvMemo(it.memo).slice(0, 30), memo: csvMemo(it.memo), cat, to, hist: old });
  }
  return { fresh, dup, hist, start };
}
async function csvImport(file, accPre){
  let P = null;
  try { const txt = csvDecode(await file.arrayBuffer()); if (ppParse(txt)) return ppImport(file, txt); P = csvParse(txt); } catch(_){}
  if (!P || !P.items.length) return toast("Це не схоже на виписку: потрібен CSV з онлайн-банкінгу");
  const accs = S.meta.accounts.filter(a => !a.closed);
  const pre = (accPre && accById(accPre)) ? accPre : ((P.bank && accs.find(a => normTxt(a.name).split(" ").includes(normTxt(P.bank)))) || accs.find(a => !debtAcc(a.id)) || accs[0] || {}).id;
  if (!pre) return toast("Спочатку додайте рахунок");
  const ds = P.items.map(i => i.date).sort();
  openSheet("Імпорт виписки", `
    <p class="muted" style="margin-top:0">${esc(file.name)} · ${P.items.length} ${plural(P.items.length, "операція", "операції", "операцій")}, ${dayMon(ds[0])}–${dayMon(ds[ds.length - 1])}${ds[0].slice(0, 4) !== ds[ds.length - 1].slice(0, 4) ? "" : ds[0].slice(0, 4)}</p>
    <div class="f"><label>На рахунок</label><select id="cAcc">${accs.map(a => '<option value="' + a.id + '"' + (a.id === pre ? " selected" : "") + '>' + esc(a.name) + '</option>').join("")}</select></div>
    <div id="cRes"></div>
    <button class="btn wide" id="cGo">Додати</button>`, el => {
    let R = null;
    const paint = () => {
      const acc = q(el,"#cAcc").value; R = csvPlan(P, acc);
      const noCat = R.fresh.filter(x => !x.cat && !x.to).length, list = R.fresh.slice().sort((a, b) => a.date < b.date ? 1 : -1);
      q(el,"#cRes").innerHTML = '<div class="card"><div class="kv"><span>Нових</span><b>' + R.fresh.length + (R.fresh.length ? " · без категорії: " + noCat : "") + '</b></div>' +
        '<div class="kv"><span>Уже є (пропущено)</span><b>' + R.dup + '</b></div>' +
        (R.hist ? '<div class="kv"><span>З них історія (до ' + dayMon(R.start) + R.start.slice(0, 4) + ')</span><b>' + R.hist + '</b></div><p class="muted" style="font-size:12.5px;margin:6px 0 0">Історія потрапляє у звіти й статистику, але не змінює залишки та бюджет: стартовий баланс уже її містить.</p>' : "") + '</div>' +
        (list.length ? '<div class="list csv-l">' + list.slice(0, 40).map(x => '<div class="row-i"><div class="m"><div class="t">' + esc(x.name || "—") + '</div><div class="st">' + dayMon(x.date) + " · " +
          (x.to ? "→ " + esc(accById(x.to).name) : x.cat === "rta" ? "Готово до розподілу" : x.cat ? esc(catById(x.cat).name) : '<span class="negl">без категорії</span>') + '</div></div><div class="r"><div class="v num ' + (x.amt > 0 ? "pos" : "") + '">' + (x.amt > 0 ? "+" : "") + eur(x.amt) + '</div></div></div>').join("") +
          (list.length > 40 ? '<div class="row-i"><div class="m"><div class="st">… і ще ' + (list.length - 40) + '</div></div></div>' : "") + '</div>' : "");
      const b = q(el,"#cGo"); b.textContent = R.fresh.length ? "Додати " + R.fresh.length + " " + plural(R.fresh.length, "операцію", "операції", "операцій") : "Нічого нового"; b.disabled = !R.fresh.length;
    };
    q(el,"#cAcc").onchange = paint; paint();
    q(el,"#cGo").onclick = () => {
      const acc = q(el,"#cAcc").value, ts = Date.now(), fc = accCur(acc), fr = fc ? fxRate(fc) : 0; let n = 0;
      if (fc && !fr) return toast("Вкажіть курс " + fc + " у картці рахунку");
      for (const x of R.fresh){
        const t = { id:rid(), ts: ts + n, date:x.date, amt: fc ? Math.round(x.amt / fr) || Math.sign(x.amt) : x.amt, acc, cat:x.cat || null, payee: x.to ? "" : x.name, memo:x.memo, imp:x.key };   // виписка валютного рахунку — суми у валюті
        if (fc) t.fx = { cur:fc, amt:Math.abs(x.amt), rate:fr };
        if (x.to) t.to = x.to;
        if (x.hist) t.hist = true;
        putTx(t); n++;
        if (x.to && !x.hist) coverDebtPayment(t);
      }
      note("Імпорт виписки: " + n + " " + plural(n, "операція", "операції", "операцій")); closeSheet(); refresh();
      const nc = R.fresh.filter(x => !x.cat && !x.to).length, diff = P.saldo != null && !fc ? P.saldo - accBalance(acc) : 0;
      toast("Додано " + n + (nc ? " · без категорії: " + nc + ". Розберіть їх: Транзакції → «Розібрати»" : ""));
      if (diff && Math.abs(diff) < 10000000) confirmSheet("За випискою в банку " + eur(P.saldo) + ", у програмі " + eur(accBalance(acc)) + ". Звірити рахунок із банком (різниця " + (diff > 0 ? "+" : "") + eur(diff) + ")?", "Звірити", () => {
        putTx({ id:rid(), ts:Date.now(), date:todayStr(), amt:diff, acc, cat:null, payee:"Звірка з банком", memo:"", sys:"adj" }); note("Звірка з банком"); refresh(); toast("Рахунок звірено");
      });
    };
  });
}
/* Імпорт «додати» (файл з merge:true): рахунки й категорії зіставляються за id, інакше за назвою.
   Нічого не видаляється, крім старого початкового балансу рахунку, якщо файл приносить новий. */
function mergeState(o, label){
  const M = S.meta, F = normMeta(clone(o.meta)), accMap = {}, catMap = {}, r = { acc:0, cat:0, tx:0, upd:0, skip:0, unc:0, adj:[] };
  const nm = x => String(x || "").trim().toLowerCase().replace(/[’ʼ`]/g, "'");
  markDirty("meta");
  F.accounts.forEach(a => {
    let e = accById(a.id) || M.accounts.find(x => !x.closed && nm(x.name) === nm(a.name) && !!x.payCat === !!a.payCat);
    if (!e){ e = clone(a); delete e.payCat; M.accounts.push(e); r.acc++; }
    else if (a.limit && !e.limit) e.limit = a.limit;
    accMap[a.id] = e.id;
  });
  F.groups.forEach(g => {
    let eg = M.groups.find(x => x.id === g.id) || M.groups.find(x => g.debts ? x.debts : nm(x.name) === nm(g.name));
    if (!eg){ eg = { id:g.id, name:g.name, cats:[] }; if (g.debts){ eg.debts = true; M.groups.unshift(eg); } else M.groups.push(eg); }
    g.cats.forEach(c => {
      const pay = c.pay ? accMap[c.pay] : null;
      let ec = catById(c.id) || (pay ? allCats().find(x => x.pay === pay) : allCats().find(x => !x.pay && nm(x.name) === nm(c.name)));
      if (!ec){ ec = clone(c); if (pay) ec.pay = pay; eg.cats.push(ec); r.cat++; }
      else if (c.target && !ec.target) ec.target = clone(c.target);
      catMap[c.id] = ec.id;
    });
  });
  F.accounts.forEach(a => { const e = accById(accMap[a.id]); if (a.payCat && catMap[a.payCat] && !(e.payCat && catById(e.payCat))) e.payCat = catMap[a.payCat]; });
  const list = Object.values(o.tx || {}).flat().map(t0 => {
    const t = clone(t0); t.acc = accMap[t.acc] || t.acc; if (t.to) t.to = accMap[t.to] || t.to;
    if (t.split){ t.split.forEach(x => { x.cat = catMap[x.cat] || (catById(x.cat) ? x.cat : null); }); if (t.split.some(x => !x.cat)){ delete t.split; t.cat = null; } }
    else if (t.cat && t.cat !== "rta") t.cat = catMap[t.cat] || (catById(t.cat) ? t.cat : null);
    return t;
  }).filter(t => accById(t.acc) && (!t.to || accById(t.to)));
  // Замінити попередній імпорт: старі транзакції цього файлу прибрати; категорію, яку користувач змінив вручну, зберегти
  const repl = new Set(o.replaceIds || []), prevById = {}, prevCats = o.prevCats || {};
  if (o.importId) allTx().forEach(t => { if (t.imp === o.importId) repl.add(t.id); });
  if (repl.size) for (const k in S.tx){ const n = S.tx[k].length; S.tx[k] = S.tx[k].filter(t => { if (!repl.has(t.id)) return true; prevById[t.id] = t; return false; }); if (S.tx[k].length !== n) markDirty(k); }
  list.forEach(t => {
    if (o.importId) t.imp = o.importId;
    const e = prevById[t.id], pc = prevCats[t.id];
    if (e && !e.to && !t.to && !t.sys && e.split && e.amt === t.amt){ t.cat = "split"; t.split = clone(e.split); }
    else if (e && !e.to && !t.to && !t.sys && e.cat && e.cat !== (pc ? catMap[pc] || pc : null) && (e.cat === "rta" || catById(e.cat))) t.cat = e.cat;
  });
  const starts = list.filter(t => t.sys === "start"), startAcc = new Set(starts.map(t => t.acc)), startIds = new Set(starts.map(t => t.id));
  for (const k in S.tx){ const n = S.tx[k].length; S.tx[k] = S.tx[k].filter(t => !(t.sys === "start" && startAcc.has(t.acc) && !startIds.has(t.id))); if (S.tx[k].length !== n) markDirty(k); }
  const have = new Set(allTx().map(t => t.id));
  list.forEach(t => {
    if (have.has(t.id)){ if (t.sys === "start") putTx(t); else r.skip++; return; }   // Anfangssaldo aus der Datei gilt
    t.ts = t.ts || Date.now(); putTx(t); if (prevById[t.id]) r.upd++; else r.tx++;
    if (!t.cat && !t.to && !t.sys) r.unc++;
  });
  Object.keys(o.renameAcc || {}).forEach(id0 => {     // перейменування лише тоді, коли назву ще не змінювали вручну
    const a = accById(accMap[id0] || id0), rn = o.renameAcc[id0]; if (!a || a.name !== rn.from) return;
    const pc = a.payCat ? catById(a.payCat) : null; a.name = rn.to; if (pc && pc.name.replace(PAY_RE, "") === rn.from) pc.name = pc.name.replace(/^([^:]*:\s*).*$/, "$1") + rn.to;
  });
  (o.removeCats || []).forEach(id => {                // категорії, які додав попередній імпорт і які тепер порожні
    const c = catById(id); if (!c || c.pay || allTx().some(t => t.cat === id) || Object.values(M.assigned).some(x => x[id])) return;
    M.groups.forEach(g => { g.cats = g.cats.filter(x => x.id !== id); });
  });
  Object.keys(o.balances || {}).forEach(id0 => {      // контроль: залишок рахунку такий, як у банку
    const id = accMap[id0] || id0, a = accById(id); if (!a) return;
    const diff = o.balances[id0] - accBalance(id); if (!diff) return;
    const d = !!(a.payCat && catById(a.payCat));
    putTx(d ? { id:rid(), ts:Date.now(), date:todayStr(), amt:diff, acc:id, cat:null, payee:"Коригування боргу", memo:"після імпорту", sys:"adj" }
            : { id:rid(), ts:Date.now(), date:todayStr(), amt:diff, acc:id, cat:"rta", payee:"Коригування при звірці", memo:"після імпорту", sys:"adj" });
    r.adj.push(a.name + ": " + (diff > 0 ? "+" : "") + eur(diff));
  });
  note(label); closeSheet(); refresh();
  const li = (t, v) => '<div class="kv"><span>' + t + '</span><b class="num">' + v + '</b></div>';
  openSheet("Дані додано", '<div class="card">' + li("Транзакцій додано", r.tx) + (r.upd ? li("Оновлено з попереднього імпорту", r.upd) : "") + (r.skip ? li("Уже були, пропущено", r.skip) : "") + (r.acc ? li("Нових рахунків", r.acc) : "") + (r.cat ? li("Нових категорій", r.cat) : "") + '</div>' +
    (r.adj.length ? '<div class="info" style="margin-bottom:10px">Залишок вирівняно до банку: ' + esc(r.adj.join("; ")) + '</div>' : "") +
    M.accounts.filter(a => a.needsCheck && !a.closed).map(a => '<div class="info" style="margin-bottom:10px">' + esc(a.name) + ': суму боргу ще не звірено. На «Рахунках» торкніться «' + esc(a.name) + '» → «Звірити борг» і введіть суму з додатка.</div>').join("") +
    (r.unc ? '<div class="info" style="margin-bottom:10px">' + r.unc + ' ' + plural(r.unc, "транзакція", "транзакції", "транзакцій") + ' без категорії: у «Бюджеті» внизу натисніть «Показати» й розподіліть їх.</div>' : "") +
    '<button class="btn wide" id="mOk">Готово</button>', el => { q(el, "#mOk").onclick = closeSheet; });
}
function loadState(o, label){        // gemeinsamer Weg für Import und Autokopie; lässt sich rückgängig machen
  Object.keys(S.tx).forEach(k => { if (!o.tx || !o.tx[k]){ S.tx[k] = []; markDirty(k); } });
  S.meta = normMeta(clone(o.meta)); markDirty("meta");
  Object.keys(o.tx || {}).forEach(k => { S.tx[k] = clone(o.tx[k]); markDirty(k); });
  note(label); closeSheet(); refresh(); toast(label);
}
const dayMon = d => d.slice(8, 10) + "." + d.slice(5, 7) + ".";
function setHide(v){
  HIDE = !!v; try { localStorage.setItem("budget-hide-amounts", HIDE ? "1" : "0"); } catch(_){}
  refresh(); toast(HIDE ? "Суми приховано" : "Суми знову видно");
}
const fmtWhen = ts => { const d = new Date(ts), t = d.toLocaleTimeString(LOC(), { hour:"2-digit", minute:"2-digit" }); return (d.toDateString() === new Date().toDateString() ? "сьогодні" : d.toLocaleDateString(LOC())) + ", " + t; };
function settingsSheet(){
  const local = store.kind === "local", baks = local ? readBackups() : [], inf = local ? localInfo() : {};
  const first = budgetStartDate(), nAcc = S.meta.accounts.filter(a => !a.closed).length, nCat = allCats().filter(c => !c.hidden && !c.pay).length;
  const chev = '<span class="chev">' + IC.chev + '</span>';
  const li = (id, icon, title, sub, cls) => '<button type="button" class="li' + (cls ? " " + cls : "") + '" id="' + id + '"><i>' + icon + '</i><span class="t">' + title + (sub ? "<small>" + sub + "</small>" : "") + '</span>' + (cls === "danger" ? "" : chev) + '</button>';
  openSheet("Налаштування", `
    <div class="st-plan"><small>Поточний план</small><b>Мій бюджет</b><span>${first ? "з " + MONTHS_GEN[+first.slice(5, 7) - 1] + " " + first.slice(0, 4) + " · " : ""}${nAcc} ${plural(nAcc, "рахунок", "рахунки", "рахунків")} · ${nCat} ${plural(nCat, "категорія", "категорії", "категорій")}</span></div>
    <div class="card lst">${li("sFresh", IC.leaf, "Почати спочатку", "Стара історія зникне, залишки рахунків стануть стартовими")}</div>
    <h3 class="lh">Програма</h3>
    <div class="card lst">
      <div class="li static"><i>${IC.globe}</i><span class="t">Мова</span></div>
      <div class="li-seg" data-noi18n><div class="seg" id="sLang">${Object.keys(LANGS).map(k => '<button data-v="' + k + '"' + (LANG === k ? ' class="on"' : "") + '>' + LANGS[k] + '</button>').join("")}</div></div>
      <div class="li static"><i>${IC.clock}</i><span class="t">Зарплата в кінці місяця<small>Дохід, що прийшов цього дня або пізніше, рахується на наступний місяць</small></span></div>
      <div class="li-seg"><div class="seg" id="sInc">${[[0,"Вимк."],[20,"з 20-го"],[25,"з 25-го"]].map(([k, l]) => '<button data-v="' + k + '"' + ((S.meta.incNext || 0) === k ? ' class="on"' : "") + '>' + l + '</button>').join("")}</div></div>
      <label class="li" for="sAuto"><i>${IC.repeat}</i><span class="t">Планувати обов’язкові платежі самостійно<small>Оренда, підписки (регулярні платежі) і борги за планом одразу з’являються в бюджеті поточного й наступного місяця</small></span><input type="checkbox" class="tg" id="sAuto" role="switch"${S.meta.autoPlan === false ? "" : " checked"}></label>
      <label class="li" for="sWk"><i>${IC.clock}</i><span class="t">Ціна в робочих годинах<small>Показує, скільки годин треба працювати, щоб заробити суму</small></span><input type="checkbox" class="tg" id="sWk" role="switch"${WK.on() ? " checked" : ""}></label>
      <div class="wk-set" id="sWkBox"${WK.on() ? "" : " hidden"}></div>
      <label class="li" for="sLock"><i>${IC.lock}</i><span class="t">Блокування кодом<small>Код потрібен, коли відкриваєте програму. Лише на цьому пристрої</small></span><input type="checkbox" class="tg" id="sLock" role="switch"${lockCfg() ? " checked" : ""}></label>
      <div class="lk-set" id="sLockBox"${lockCfg() ? "" : " hidden"}></div>
      <label class="li" for="sHide"><i>${IC.eye}</i><span class="t">Приховати суми<small>Щоб показати екран іншим. Лише на цьому пристрої</small></span><input type="checkbox" class="tg" id="sHide" role="switch"${HIDE ? " checked" : ""}></label>
      ${li("sRules", IC.tag, "Одержувачі", (n => n ? n + " " + plural(n, "назва", "назви", "назв") + ": категорії, підказки, об’єднання" : "Що програма запам’ятала про одержувачів")(Object.keys(S.meta.payeeCat || {}).length))}
      ${li("sTpl", IC.plus, "Шаблони", (n => n ? n + " " + plural(n, "шаблон", "шаблони", "шаблонів") + " · утримуйте ＋, щоб додати одним дотиком" : "Часті покупки одним дотиком")((S.meta.tpl || []).length))}
      ${li("sShort", IC.swap, "Швидке додавання з iPhone", "Кнопка на початковому екрані або команда Siri")}
      ${li("sHelp", IC.help, "Як це працює")}
    </div>
    <h3 class="lh">Дані</h3>
    <div class="card lst">
      ${ghOk() ? li("sGh", IC.cloud, "Автоматична копія", ghOn() ? (ghErr ? "⚠ " + (GH_MSG[ghErr] || GH_MSG.srv) : '<span data-noi18n>✓ GitHub · ' + ghWhen(gh.at) + '</span>') : "Зашифровано у вашому GitHub, після кожної зміни") : ""}
      ${li("sMove", IC.swap, "Перенести дані", "Між сайтом і Claude або на інший пристрій")}
      ${li("sExp", IC.down, "Зберегти резервну копію", local ? (inf.lastBackup ? "Остання: " + new Date(inf.lastBackup).toLocaleDateString(LOC()) : "Копію ще не робили") + ". На iPhone — «Зберегти у Файли»" : "Файл, з якого все можна відновити")}
      <label class="li" id="sImpRow"><i>${IC.up}</i><span class="t">Відновити або додати з файлу<small>Резервна копія або файл з новими даними</small></span>${chev}<input type="file" id="sImp" accept="application/json,.json" hidden></label>
      <label class="li" id="sBankRow"><i>${IC.up}</i><span class="t">Імпорт виписки з банку<small>CSV з онлайн-банкінгу: ING, Sparkasse, N26, DKB …</small></span>${chev}<input type="file" id="sBank" accept=".csv,text/csv,text/plain,text/comma-separated-values" hidden></label>
      ${li("sPp", IC.tag, "Звіт PayPal", (n => n ? n + " " + plural(n, "операція", "операції", "операцій") + " без назви магазину" : "Підписує операції PayPal без назви магазину")(ppNone().length))}
      ${li("sCsv", IC.file, "Транзакції у CSV", "Для Excel або Numbers")}
    </div>
    ${baks.length ? '<h3 class="lh">Автокопії на цьому пристрої</h3><div class="card lst">' + baks.map((b, i) => '<button type="button" class="li" data-bak="' + i + '"><i>' + IC.clock + '</i><span class="t">Стан на початок ' + dayMon(b.day) + '<small>Програма запам’ятовує дані щодня під час першого відкриття</small></span>' + chev + '</button>').join("") + '</div>' : ""}
    <div class="card lst">${li("sReset", IC.trash, "Видалити всі дані", "", "danger")}</div>
    <p class="st-foot">Версія ${APP_VER}<br>${local ? (NATIVE ? "Дані зберігаються на цьому пристрої й потрапляють у резервну копію iPhone. На інший пристрій їх переносить резервна копія." : ghOn() ? "Дані лежать у цьому браузері, а зашифрована копія — у вашому GitHub." : "Дані зберігаються лише в цьому браузері на цьому пристрої. Іконка на початковому екрані та Safari мають окремі дані: перенести їх можна резервною копією.") : "Синхронізовано: " + (lastSync ? fmtWhen(lastSync) : "—") + "<br>Дані у вашому приватному сховищі, інші люди їх не бачать."}</p>`, el => {
    segBind(q(el,"#sLang"), lv => ensureLang(lv).then(okL => { if (!okL) return toast("Не вдалося завантажити переклад — перевірте інтернет"); S.meta.lang = lv; markDirty("meta"); setLang(lv); note("Мову змінено"); refresh(); settingsSheet(); setTimeout(offerRename, 50); }));
    q(el,"#sHide").onchange = e => setHide(e.target.checked);
    const lkPaint = async () => {
      const box = q(el,"#sLockBox"), c = lockCfg(); q(el,"#sLock").checked = !!c; if (!c){ box.hidden = true; return; } box.hidden = false;
      const bio = await bioAvailable();
      box.innerHTML = '<div class="wr"><span>Блокувати</span><div class="seg" id="sLkAfter">' + [[0,"Одразу"],[60,"Через 1 хв"],[300,"Через 5 хв"]].map(([k, l]) => '<button data-v="' + k + '"' + ((c.after || 0) === k ? ' class="on"' : "") + '>' + l + '</button>').join("") + '</div></div>' +
        (bio ? '<label class="wr" for="sLkBio"><span>Face ID / Touch ID</span><input type="checkbox" class="tg" id="sLkBio" role="switch"' + (c.cred ? " checked" : "") + '></label>' : "") +
        '<button type="button" class="btn sec small" id="sLkPin" style="margin:8px 0 2px">Змінити код</button>';
      segBind(q(box,"#sLkAfter"), v => { const x = lockCfg(); if (!x) return; x.after = +v; lockSave(x); toast(+v ? "Блокування через " + (+v / 60) + " хв" : "Блокування одразу"); });
      q(box,"#sLkPin").onclick = () => pinSetup(() => settingsSheet());
      if (q(box,"#sLkBio")) q(box,"#sLkBio").onchange = async e => {
        const x = lockCfg(); if (!x) return;
        if (e.target.checked){ try { x.cred = await bioRegister(); lockSave(x); toast("Face ID увімкнено"); } catch(_){ e.target.checked = false; toast("Не вдалося увімкнути Face ID"); } }
        else { x.cred = null; lockSave(x); toast("Face ID вимкнено"); }
      };
    };
    q(el,"#sLock").onchange = e => {
      if (e.target.checked){ e.target.checked = false; pinSetup(() => settingsSheet()); }
      else { lockSave(null); toast("Блокування вимкнено"); lkPaint(); }
    };
    lkPaint();
    const wkPaint = () => {
      const box = q(el,"#sWkBox"), w = WK.cfg(); if (!w || !w.on){ box.hidden = true; return; } box.hidden = false;
      const src = incomeSources(), keys = Object.keys(src).sort((a, b) => src[b].sum - src[a].sum), m = curMonth(); WK.c = {};
      if (!w.sal) w.sal = {};
      const sm = S.wkM || (S.wkM = m), base = workSalaryBase(sm), exs = Object.keys(w.sal).filter(k => w.sal[k]).sort().reverse();
      const mLab = k => { const n = MONTHS[+k.slice(5, 7) - 1]; return n.charAt(0).toUpperCase() + n.slice(1) + " " + k.slice(0, 4); };
      box.innerHTML = '<div class="wr"><span>Звідки брати зарплату</span><select id="sWkSrc">' + keys.map(k => '<option value="' + esc(k) + '"' + (w.src === k ? " selected" : "") + '>з «' + esc(src[k].name) + '»</option>').join("") +
        '<option value="all"' + (w.src === "all" ? " selected" : "") + '>увесь дохід</option><option value="man"' + (w.src === "man" ? " selected" : "") + '>вписувати вручну</option></select></div>' +
        '<div class="wr wk-mon"><button type="button" class="mini" id="sWkP" aria-label="попередній місяць">‹</button><b>' + mLab(sm) + '</b><button type="button" class="mini" id="sWkN" aria-label="наступний місяць">›</button>' +
          '<input type="text" inputmode="decimal" id="sWkSal" value="' + (w.sal[sm] ? amtStr(w.sal[sm]) : "") + '" placeholder="' + (base ? amtStr(base) : "0,00") + '" aria-label="Зарплата за ' + mLab(sm) + '"></div>' +
        '<div class="wk-note">' + (w.sal[sm] ? "Для цього місяця вписано вручну. Очистіть поле, щоб повернути автоматичну суму."
          : w.src === "man" ? "Вписуйте суму для кожного місяця, коли вона змінюється. Якщо для місяця нічого не вписано, береться остання вписана сума."
          : "Сіра сума — фактична зарплата цього місяця з ваших транзакцій. Якщо вона неправильна, впишіть свою: зміниться тільки цей місяць.") + '</div>' +
        (exs.length ? '<div class="wk-chips">' + exs.slice(0, 12).map(k => '<span class="chip' + (k === sm ? " on" : "") + '" data-m="' + k + '">' + lc(MONTHS[+k.slice(5, 7) - 1].slice(0, 3)) + " " + k.slice(2, 4) + " · " + eur(w.sal[k]) + '</span>').join("") + '</div>' : "") +
        '<div class="wr"><span>Годин на тиждень</span><input type="text" inputmode="decimal" id="sWkH" value="' + hrs(w.hpw || 40) + '" placeholder="40"></div>' +
        '<label class="wr" for="sWkShow"><span>Показувати біля витрат<small class="muted" style="display:block;font-size:12.5px">У транзакціях і звітах</small></span><input type="checkbox" class="tg" id="sWkShow" role="switch"' + (w.show ? " checked" : "") + '></label>' +
        '<div class="wsum">' + (workRate(sm) ? mLab(sm) + ": " + workFormula(sm) + ". Кожна покупка рахується за зарплатою свого місяця."
          : "Для цього місяця немає зарплати — впишіть її вище.") + '</div>';
      const save = msg => { markDirty("meta"); note(msg); WK.c = {}; refresh(); wkPaint(); };
      q(box,"#sWkSrc").onchange = e => { if (e.target.value === "man" && !w.salary && !Object.keys(w.sal).length){ const b0 = workSalaryBase(sm); if (b0) w.salary = b0; } w.src = e.target.value; save("Джерело зарплати"); };
      q(box,"#sWkP").onclick = () => { S.wkM = addMonth(sm, -1); wkPaint(); };
      q(box,"#sWkN").onclick = () => { S.wkM = addMonth(sm, 1); wkPaint(); };
      q(box,"#sWkSal").onchange = e => { const v = parseAmt(e.target.value);
        if (!e.target.value.trim() || !(v > 0)){ if (w.sal[sm]){ delete w.sal[sm]; save("Зарплата за " + mLab(sm) + " — автоматично"); } return; }
        w.sal[sm] = v; save("Зарплата за " + mLab(sm) + ": " + eur(v)); };
      if (q(box,".wk-chips")) q(box,".wk-chips").onclick = e => { const c = e.target.closest("[data-m]"); if (c){ S.wkM = c.dataset.m; wkPaint(); } };
      q(box,"#sWkH").onchange = e => { const v = parseFloat(String(e.target.value).replace(",", ".")); if (v > 0 && v <= 80){ w.hpw = v; save("Години на тиждень"); } };
      q(box,"#sWkShow").onchange = e => { w.show = e.target.checked; save(w.show ? "Години біля витрат" : "Години біля витрат вимкнено"); };
    };
    q(el,"#sWk").onchange = e => {
      if (!S.meta.work){ const src = incomeSources(), top = Object.keys(src).sort((a, b) => src[b].sum - src[a].sum)[0]; S.meta.work = { on:false, show:false, hpw:40, src: top || "man", salary:0 }; }
      S.meta.work.on = e.target.checked; markDirty("meta"); note(e.target.checked ? "Ціна в робочих годинах" : "Робочі години вимкнено"); WK.c = {}; refresh(); wkPaint();
    };
    wkPaint();
    q(el,"#sAuto").onchange = e => { if (e.target.checked) delete S.meta.autoPlan; else S.meta.autoPlan = false; markDirty("meta"); note(e.target.checked ? "Автоплан обов’язкових платежів увімкнено" : "Автоплан обов’язкових платежів вимкнено"); refresh(); };
    segBind(q(el,"#sInc"), v => { v = +v; if (v) S.meta.incNext = v; else delete S.meta.incNext; markDirty("meta"); note(v ? "Дохід з " + v + "-го — на наступний місяць" : "Дохід — у місяці надходження"); refresh(); });
    q(el,"#sHelp").onclick = helpSheet;
    q(el,"#sTpl").onclick = tplSheet; q(el,"#sShort").onclick = shortcutSheet;
    q(el,"#sRules").onclick = () => rulesSheet();
    q(el,"#sFresh").onclick = freshSheet;
    q(el,"#sExp").onclick = exportBackup; q(el,"#sMove").onclick = moveSheet; if (q(el,"#sGh")) q(el,"#sGh").onclick = ghSheet;
    q(el,"#sBank").onchange = e => { const f = e.target.files[0]; e.target.value = ""; if (f){ closeSheet(); csvImport(f); } };
    q(el,"#sPp").onclick = ppSheet;
    q(el,"#sCsv").onclick = () => {
      const H = { uk:["Дата","Рахунок","Одержувач","Категорія","Нотатка","Сума"], de:["Datum","Konto","Empfänger","Kategorie","Notiz","Betrag"], en:["Date","Account","Payee","Category","Memo","Amount"] };
      const sep = LANG === "en" ? "," : ";", cs = c => (c/100).toFixed(2).replace(".", DEC());   // англ. Excel чекає кому й крапку
      const rows = [H[LANG] || H.uk];
      allTx().sort((a, b) => a.date < b.date ? -1 : 1).forEach(t => rows.push([t.date, (accById(t.acc)||{}).name || "", t.to ? L("Переказ") + " → " + ((accById(t.to)||{}).name || "") : t.payee || "", t.cat === "rta" ? L("Готово до розподілу") : t.split ? t.split.map(x => ((catById(x.cat)||{}).name || "") + " " + cs(x.amt)).join("; ") : t.cat ? (catById(t.cat)||{}).name || "" : "", t.memo || "", cs(t.amt)]));
      saveFile("transactions-" + todayStr() + ".csv", "﻿" + rows.map(r => r.map(x => '"' + String(x).replace(/"/g, '""') + '"').join(sep)).join("\r\n"), "text/csv");
    };
    q(el,"#sImp").onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const o = JSON.parse(await f.text());
        if (!o.meta || !o.tx || !Array.isArray(o.meta.groups)) throw 0;
        if (o.merge) return confirmSheet("Додати дані з файлу «" + f.name + "» до ваших? Нічого не видаляється: додадуться рахунки, категорії й транзакції, яких ще немає. Це можна скасувати кнопкою ↩︎.", "Додати", () => mergeState(o, "Додано з «" + f.name + "»"));
        confirmSheet("Замінити всі поточні дані даними з файлу «" + f.name + "»? Це можна буде скасувати кнопкою ↩︎.", "Замінити", () => loadState(o, "Імпортовано «" + f.name + "»"));
      } catch(_){ toast("Файл не схожий на резервну копію цього застосунку"); }
    };
    el.querySelectorAll("[data-bak]").forEach(b => b.onclick = () => {
      const e = baks[+b.dataset.bak];
      confirmSheet("Повернути всі дані до стану на початок дня " + dayMon(e.day) + "? Пізніші зміни зникнуть (це можна скасувати кнопкою ↩︎).", "Повернути", () => loadState(e.data, "Відновлено стан на " + dayMon(e.day)));
    });
    q(el,"#sReset").onclick = () => confirmSheet("Видалити всі рахунки, категорії й транзакції без можливості відновлення?", "Видалити все", () => {
      undoOff = true;
      Object.keys(S.tx).forEach(k => { S.tx[k] = []; markDirty(k); });
      S.meta = null; undoOff = false; if (ghOn()){ clearTimeout(ghTimer); gh = null; ghSave(); }        // файл у GitHub лишається: з нього можна все повернути
      undoStack.length = 0; redoStack.length = 0; committed = { meta:null, tx:{} };
      if (store.kind === "db") (async () => { while (saving) await new Promise(r => setTimeout(r, 100)); try { await store.metaRef.delete(); } catch(_){} })();
      else { clearTimeout(saveTimer); dirty.clear(); try { localStorage.removeItem(LS_KEY); } catch(_){} }
      refresh();
    });
  });
}
function helpSheet(){
  openSheet("Як це працює", `<div class="help card">
      <p><b>Готово до розподілу</b>: гроші, які ще не отримали завдання. Мета — 0 €.</p>
      <p><b>Розподілено</b>: скільки цього місяця виділено на категорію. <b>Доступно</b>: скільки ще можна витратити (залишки переходять на наступний місяць).</p>
      <p><b>Сьогодні можна витратити</b>: вільні гроші й залишки категорій «на життя», поділені на дні до кінця місяця. Борги, обов’язкові платежі й цілі сюди не входять. Торкніться суми, щоб побачити розрахунок.</p>
      <p><b>План</b>: програма підставляє суми з ваших звичних витрат за три останні місяці, а ви лише перевіряєте й зберігаєте.</p>
      <p>Якщо витратили більше, ніж було (червоний залишок), натисніть «покрити» й виберіть, звідки взяти гроші. Інакше наступного місяця нестача спише гроші з «Готово до розподілу».</p>
      <p>Дохід записуйте як «Дохід» → «Готово до розподілу».</p>
      <p><b>Одним рядком</b> (у новій транзакції або утримуючи ＋): напишіть чи продиктуйте «лідл 23,40 вчора», і програма все заповнить. Без суми вона відповість, скільки пішло.</p>
      <p><b>Історії</b> (Звіти → Огляд): кружечки вгорі показують рік і місяці картками. Останньою можна поділитися.</p>
      <p><b>Борги</b> (Klarna, розстрочка, кредит): «Зарезервувати» означає відкласти гроші в бюджеті, а «Записати платіж» — що ви справді заплатили. Тільки платіж зменшує борг і видно в транзакціях. «Автоплатіж» записує платежі сам, доки борг не буде погашено.</p>
      <p><b>План погашення</b> (Звіти → Борги): виберіть, скільки щомісяця йде на борги. Програма сама розкладе цю суму, покаже, коли боргів не стане, а гроші закритого боргу переведе на наступний.</p>
      <p><b>Арена боргів</b> (Звіти → Борги): кожен борг — бос, а його життя — це залишок. Записаний платіж б’є по ньому. Повзунок «Сила удару» показує, коли борг закриється за іншої суми.</p>
      <p><b>Регулярні платежі</b> (оренда, зарплата, підписки): у новій транзакції виберіть «Повторювати».</p>
      <p><b>Найближчі списання</b> (Бюджет → Регулярні): скільки й коли зніме банк. Список можна додати в календар iPhone з нагадуваннями.</p>
      ${ghOk() ? '<p><b>Автоматична копія</b> (⚙): після кожної зміни дані зберігаються зашифрованими у вашому GitHub. Так вони не зникнуть і відкриються на іншому пристрої.</p>' : ""}
      <p><b>Зайві підказки</b> у новій транзакції прибирає ✕, а швидкі кнопки — ✎. Однакові магазини під різними назвами можна об’єднати: ⚙ → «Одержувачі».</p>
      <p><b>Помилилися?</b> Після кожної дії вгорі з’являється «Скасувати», а кнопка ↩︎ показує останні дії.</p>
    </div>`);
}
/* «Почати спочатку»: історія до 1-го числа цього місяця зникає, залишки на цю дату стають стартовими.
   Поточний і майбутні місяці (платежі, зарплата, розподіл) лишаються як є, тому плани боргів не збиваються. */
function freshStart(){
  const m0 = curMonth(), d0 = m0 + "-01", bal = {}, ts = Date.now();
  for (const t of allTx()){ if (t.hist || t.date >= d0) continue; bal[t.acc] = (bal[t.acc] || 0) + t.amt; if (t.to) bal[t.to] = (bal[t.to] || 0) - t.amt; }
  const tx = {};
  for (const k in S.tx) if (k >= m0 && S.tx[k].length) tx[k] = clone(S.tx[k]);
  const starts = S.meta.accounts.filter(a => bal[a.id]).map(a => {
    const d = debtAcc(a.id);
    return { id:rid(), ts, date:d0, amt:bal[a.id], acc:a.id, cat: d ? null : "rta", payee: d ? "Початковий борг" : "Початковий баланс", memo:"", sys:"start" };
  });
  tx[m0] = starts.concat(tx[m0] || []);
  const meta = clone(S.meta); for (const k in meta.assigned) if (k < m0) delete meta.assigned[k];
  loadState({ meta, tx }, "Почато спочатку з " + dayMon(d0) + m0.slice(0, 4));
}
function freshSheet(){
  const m0 = curMonth(), d0 = m0 + "-01", old = allTx().filter(t => t.date < d0).length, mons = Object.keys(S.meta.assigned).filter(k => k < m0).length, when = dayMon(d0) + m0.slice(0, 4);
  if (!old && !mons) return openSheet("Почати спочатку", '<p>Старої історії немає: усе вже починається з ' + when + '</p><button class="btn sec wide" data-x>Зрозуміло</button>');
  openSheet("Почати спочатку", `
    <p style="margin-top:2px">Бюджет почнеться з ${when}: залишки рахунків і боргів на цю дату стануть стартовими. Так зникнуть старі помилки й плутанина в історії.</p>
    <div class="card"><div class="kv"><span>Залишиться</span><b>рахунки, борги, категорії, цілі, регулярні платежі, усі операції з ${when}</b></div>
      <div class="kv"><span>Зникне</span><b>${old} ${plural(old, "операція", "операції", "операцій")} до ${when}${mons ? " і розподіл за " + mons + " міс." : ""}</b></div></div>
    <p class="muted" style="font-size:13px">Гроші, що лишалися в категоріях з минулих місяців, повернуться в «Готово до розподілу». Скасувати можна кнопкою ↩︎, поки програма відкрита. Радимо спершу зберегти резервну копію.</p>
    <div class="row"><button class="btn sec" id="fsBak">Зберегти копію</button><button class="btn danger" id="fsGo">Почати спочатку</button></div>`, el => {
    q(el, "#fsBak").onclick = exportBackup;
    q(el, "#fsGo").onclick = () => { closeSheet(); freshStart(); };
  });
}

/* ---------- Ziele automatisch füllen ---------- */
function autoAssign(){
  const C = compute(S.month); let left = C.rta, total = 0;
  for (const c of allCats()){
    if (c.hidden) continue;
    const p = C.per[c.id]; if (p.under <= 0 || left <= 0) continue;
    const add = Math.min(p.under, left);
    setAssigned(S.month, c.id, p.assigned + add); left -= add; total += add;
  }
  note("Розподілено за цілями: " + eur(total)); refresh(); toast("Розподілено " + eur(total));
}
function avgSpent(m, n){             // середні витрати за категоріями за n місяців перед m (з історією; лише місяці, де були дані)
  const want = new Set(); for (let k = 1; k <= n; k++) want.add(addMonth(m, -k));
  const sum = {}, seen = new Set();
  for (const t of allTx()){
    const tm = t.date.slice(0, 7); if (!want.has(tm) || t.sys) continue; seen.add(tm);
    if (t.to || !t.cat || t.cat === "rta" || t.amt >= 0) continue; tparts(t).forEach(x => { sum[x.cat] = (sum[x.cat] || 0) - x.amt; });
  }
  const avg = {}; if (seen.size) for (const c in sum) avg[c] = Math.round(sum[c] / seen.size / 100) * 100;
  return { avg, months:[...seen].sort() };
}
function fillSheet(){
  const C = compute(S.month), prevA = S.meta.assigned[addMonth(S.month, -1)] || {}, curA = S.meta.assigned[S.month] || {};
  const vis = allCats().filter(c => !c.hidden), free = Math.max(0, C.rta);
  let under = 0, prevSum = 0, curSum = 0;
  vis.forEach(c => { under += C.per[c.id].under; if (!curA[c.id] && prevA[c.id] > 0) prevSum += prevA[c.id]; });
  for (const k in curA) curSum += curA[k];
  const AV = avgSpent(S.month, 3), avgNeed = {}; let avgSum = 0;       // скільки зазвичай витрачаєте: доповнити категорії до цього рівня
  vis.forEach(c => { if (c.pay) return; const need = Math.max(0, (AV.avg[c.id] || 0) - Math.max(0, C.per[c.id].start) - (curA[c.id] || 0)); if (need > 0){ avgNeed[c.id] = need; avgSum += need; } });
  openSheet("Заповнити бюджет", `
    <div class="card" style="text-align:center"><div class="muted" style="font-size:12.5px">Готово до розподілу</div><div class="big num"${C.rta < 0 ? ' style="color:var(--neg-t,var(--neg))"' : ""}>${eur(C.rta)}</div></div>
    <button class="btn wide" id="fGoals"${under > 0 && free > 0 ? "" : " disabled"}>За цілями і планами боргів: ${eur(Math.min(under, free))}</button>
    <button class="btn sec wide" style="margin-top:8px" id="fPrev"${prevSum > 0 && free > 0 ? "" : " disabled"}>Як минулого місяця: ${eur(Math.min(prevSum, free))}</button>
    <button class="btn sec wide" style="margin-top:8px" id="fAvg"${avgSum > 0 && free > 0 ? "" : " disabled"}>За середніми витратами${AV.months.length ? " (" + AV.months.length + " міс.)" : ""}: ${eur(Math.min(avgSum, free))}</button>
    <button class="btn danger wide" style="margin-top:8px" id="fReset"${curSum ? "" : " disabled"}>Скинути розподіл цього місяця: ${eur(curSum)}</button>
    <p class="muted" style="font-size:12.5px;margin:12px 2px 0">${free > 0 ? "Розподіляється лише те, що є в «Готово до розподілу»." : "Зараз немає вільних грошей для розподілу: спершу запишіть дохід або звірте залишок рахунку."} Будь-яку дію можна скасувати кнопкою ↩︎ угорі.</p>`, el => {
    q(el,"#fGoals").onclick = () => { closeSheet(); autoAssign(); };
    q(el,"#fAvg").onclick = () => {
      let left = free, total = 0;
      for (const c of vis){ const need = avgNeed[c.id] || 0; if (need <= 0 || left <= 0) continue; const add = Math.min(need, left); setAssigned(S.month, c.id, (curA[c.id] || 0) + add); left -= add; total += add; }
      note("Сплановано за середніми витратами: " + eur(total)); closeSheet(); refresh();
      toast("Розподілено " + eur(total) + (avgSum > total ? " · бракує " + eur(avgSum - total) : ""));
    };
    q(el,"#fPrev").onclick = () => {
      let left = free, total = 0;
      for (const c of vis){ const a = prevA[c.id] || 0; if (curA[c.id] || a <= 0 || left <= 0) continue; const add = Math.min(a, left); setAssigned(S.month, c.id, add); left -= add; total += add; }
      note("Розподілено як минулого місяця: " + eur(total)); closeSheet(); refresh(); toast("Розподілено " + eur(total));
    };
    q(el,"#fReset").onclick = () => confirmSheet("Прибрати всі розподіли за " + monthLabel(S.month).toLowerCase() + "? Гроші повернуться в «Готово до розподілу».", "Скинути", () => {
      delete S.meta.assigned[S.month]; markDirty("meta"); note("Скинуто розподіл за " + monthLabel(S.month).toLowerCase()); refresh(); toast("Розподіл скинуто");
    });
  });
}
/* ---------- Категорії без руху ----------
   Коли програмою вже користуються, категорії, де три місяці нічого не було, згортаються внизу списку: видно лише живі. */
function idleCats(C){
  const nowM = curMonth(), since = addMonth(nowM, -2) + "-01", used = new Set(), A = S.meta.assigned; let n = 0, first = "";
  for (const t of allTx()){
    if (t.sys) continue; if (!t.hist) n++; if (!first || t.date < first) first = t.date;
    if (t.date >= since && !t.to) tparts(t).forEach(x => used.add(x.cat));
  }
  if (n < 25 || !first || first > addDays(todayStr(), -21)) return new Set();          // новачок: показуємо все
  S.meta.sched.forEach(s => used.add(s.cat)); [addMonth(nowM, -1), nowM, addMonth(nowM, 1)].forEach(m => { for (const id in A[m] || {}) used.add(id); });
  const L2 = allCats().filter(c => !c.hidden && !c.pay && !used.has(c.id) && !(c.target && c.target.amt) && !c.must && !(c.ts && Date.now() - c.ts < 45 * 864e5) && !C.per[c.id].available && !C.per[c.id].activity);
  return new Set(L2.length >= 4 ? L2.map(c => c.id) : []);
}
/* ---------- План за хвилину ----------
   Суми вже підставлені зі звичних витрат (медіана за 3 місяці, щоб разові покупки не псували план) — лишається перевірити й зберегти. */
function usualSpent(m){
  const nowM = curMonth(), today = todayStr(); let k = addMonth(m, -1); if (k >= nowM) k = +today.slice(8, 10) >= 20 ? nowM : addMonth(nowM, -1);   // поточний місяць — лише коли він уже показовий
  const ms = [k, addMonth(k, -1), addMonth(k, -2)], by = {}, seen = new Set(), R = {};
  for (const t of allTx()){
    const i = ms.indexOf(t.date.slice(0, 7)); if (i < 0 || t.sys || t.date > today) continue; seen.add(i);
    if (t.to || !t.cat || t.cat === "rta") continue; tparts(t).forEach(x => { (by[x.cat] = by[x.cat] || [0, 0, 0])[i] -= x.amt; });
  }
  for (const id in by){
    const v = by[id].map(x => Math.max(0, x)), nz = v.filter(x => x > 0), srt = v.filter((x, i) => seen.has(i)).sort((a, b) => a - b); if (!nz.length) continue;
    R[id] = { v, n: nz.length, last: nz[0], med: srt.length === 2 ? Math.round((srt[0] + srt[1]) / 2) : srt[Math.floor((srt.length - 1) / 2)] };
  }
  return { ms, R, N: seen.size, seen };
}
function planSheet(m0, keep){
  let m = m0 || S.month; if (m < curMonth()) m = curMonth(); if (m > maxMonth()) m = maxMonth();
  const C = compute(m), K = catKinds(), U = usualSpent(m), A = S.meta.assigned[m] || {}, name = MONTHS[+m.slice(5, 7) - 1], cats = allCats().filter(c => !c.hidden && !c.pay), idle = idleCats(C);
  const up = x => x >= 5000 ? Math.ceil(x / 500) * 500 : Math.ceil(x / 100) * 100, fresh = !Object.keys(U.R).length;
  const going = m === curMonth() && (+todayStr().slice(8, 10) > 10 || cats.some(c => A[c.id]));      // місяць уже йде: нових сум самі не дописуємо, лише пропонуємо
  const rows = cats.map(c => {
    const p = C.per[c.id], u = U.R[c.id], k = K[c.id], tg = c.target || {}, start = Math.max(0, p.start), spent = Math.max(0, -p.activity), once = !!u && !A[c.id] && !spent && (going || (U.N > 1 && u.n < 2));
    const sug = !u ? 0 : k === "bill" || u.n < 2 ? u.last : up(u.med || u.last), usual = once || going ? 0 : sug;
    const amt = A[c.id] || Math.max(0, tg.amt && p.need ? p.need : Math.max(usual, spent) - start);
    return { c, k, u, old: A[c.id] || 0, amt, start, act: p.activity, on: !!(A[c.id] || amt || (u && !once) || (fresh && !idle.has(c.id) && k !== "goal")), once, sug };
  });
  const debtUnder = {}; let debt = 0, hid = 0; allCats().forEach(c => { const p = C.per[c.id]; if (!c.pay){ if (c.hidden) hid += p.assigned; return; } if (p.under > 0 && !c.hidden){ debtUnder[c.id] = p.under; debt += p.under; } debt += p.assigned; });
  const ov = (r, a) => Math.max(0, -(r.start + a + r.act)), fixed = C.rta + rows.reduce((x, r) => x + r.old + ov(r, r.old), 0) - Object.values(debtUnder).reduce((x, v) => x + v, 0);   // усе, що можна розкласти по цих категоріях
  const left = () => fixed - rows.reduce((x, r) => x + r.amt + ov(r, r.amt), 0);
  const hist = r => r.u ? U.ms.map((x, i) => i).filter(i => U.seen.has(i) && (r.once && !going ? r.u.v[i] > 0 : i < 2)).reverse().map(i => MSHORT[+U.ms[i].slice(5, 7) - 1] + " " + k0(r.u.v[i])).join(" · ") : r.start ? L("є залишок") + " " + eur(r.start) : "";
  const val = v => v ? v % 100 ? amtStr(v) : String(v / 100) : "", minus = v => v ? "−" + eur(v) : eur(0);
  const rowH = (r, i) => '<div class="pl-i" data-i="' + i + '"><span class="pl-ic">' + catIcon(r.c) + '</span><div class="pl-n"><b data-noi18n>' + esc(r.c.name) + '</b><small class="num">' + hist(r) + '</small></div>' +
    '<div class="pl-c"><button type="button" class="mini" data-d="-1" aria-label="Менше">−</button><input type="text" inputmode="decimal" class="num" value="' + val(r.amt) + '" placeholder="0" aria-label="' + esc(r.c.name) + '"><button type="button" class="mini" data-d="1" aria-label="Більше">＋</button></div></div>';
  const nowSel = m === curMonth(), RM = realMonth(), resv = cats.find(c => /непередбач|запас|буфер|unvorherges|puffer|buffer|unexpected/i.test(c.name)) || cats.find(c => /^(інше|різне|sonstig|andere|other|misc)/i.test(c.name));   // скільки насправді йде за місяць і куди класти запас
  openSheet("План на місяць", '<div class="seg" id="plM">' + [curMonth(), maxMonth()].map(x => '<button data-v="' + x + '"' + (x === m ? ' class="on"' : "") + '>' + capMonth(x) + '</button>').join("") + '</div>' +
    '<div class="card rw pl-top"><div class="rw-r"><span>' + (nowSel ? "Гроші цього місяця" : "Гроші на місяць") + '<small>' + (nowSel ? "разом з уже витраченими" : "дохід і залишок з попереднього") + '</small></span><b class="num" id="plAll"></b></div>' + (debt ? '<div class="rw-r"><span>' + (nowSel ? "Борги" : "Борги за планом") + '</span><b class="num">−' + eur(debt) + '</b></div>' : "") + (hid ? '<div class="rw-r"><span>Приховані категорії</span><b class="num">' + (hid > 0 ? "−" : "+") + eur(Math.abs(hid)) + '</b></div>' : "") + '<div class="rw-r"><span>Категорії нижче</span><b class="num" id="plSum"></b></div></div>' +
    '<div class="card pl-gap" id="plGap" hidden></div><p class="muted pl-p">' + (fresh ? "Впишіть, скільки хочете витрачати за місяць. Наступного разу програма підставить суми сама." : going ? "Місяць уже триває: тут те, що заплановано й витрачено. Нижче — чого цього місяця ще не було." : "Суми підставлено з ваших звичних витрат. Перевірте, змініть, що треба, і збережіть.") + '</p><div id="plL"></div>' +
    '<div class="f"><select id="plAdd" aria-label="Додати категорію"></select></div><div class="f" id="plRestF"><label for="plRest">Решту покласти на</label><select id="plRest"></select></div>' +
    '<button type="button" class="linkbtn" id="plMore">Інші способи заповнити</button><div style="height:12px"></div>' +
    '<div class="txfoot"><div class="pl-left"><span id="plLab"></span><b class="num" id="plLeft"></b><button type="button" class="chip" id="plFit" hidden>Вмістити</button></div><button class="btn wide" id="plSave">Зберегти план</button></div>', el => {
    const SEC = [["bill", "Обов’язкові"], ["life", "На життя"], ["goal", "Цілі"]];
    const paint = () => {
      const l = left(), sum = rows.reduce((x, r) => x + r.amt, 0), le = q(el, "#plLeft");
      q(el, "#plAll").textContent = eur(l + sum + debt + hid); q(el, "#plSum").textContent = minus(sum);
      const sumN = rows.reduce((x, r) => x + (debtCat(r.c) ? 0 : r.amt), 0), gp = RM.avg - sumN - Math.max(0, hid), gb = q(el, "#plGap"), can = Math.min(gp, l), show = !going && !fresh && RM.n > 1 && gp >= 2000; gb.hidden = !show;
      if (show) gb.innerHTML = '<b>' + LT("Насправді за місяць іде ≈ {x}", { x: '<span class="num">' + eur0(RM.avg) + '</span>' }) + '</b><p>' + LT("Це все, крім боргів, у середньому за {n}, разом із дрібницями й витратами без запису. У плані лише {s}.", { n: RM.n + " " + plural(RM.n, "місяць", "місяці", "місяців"), s: '<span class="num">' + eur0(sumN) + '</span>' }) + (can < 1000 ? " " + L("Вільних грошей на запас немає.") : "") + '</p>' + (resv && can >= 1000 ? '<button type="button" class="chip" id="plRes">' + LT("Відкласти запас {x}", { x: eur0(Math.floor(can / 100) * 100) }) + '</button>' : "");
      if (q(gb, "#plRes") && show) q(gb, "#plRes").onclick = () => { const r = rows.find(x => x.c === resv); r.on = true; r.amt += Math.floor(can / 100) * 100; haptic(); list(); paint(); toast(LT("Запас — у категорії «{n}»", { n: resv.name })); };
      le.textContent = eur(Math.abs(l)); le.className = "num" + (l < 0 ? " neg" : ""); q(el, "#plLab").textContent = l < 0 ? "Не вистачає" : "Лишиться вільними"; q(el, "#plFit").hidden = l >= 0; q(el, "#plRestF").hidden = l < 100;
    };
    const list = () => {
      const once = rows.map((r, i) => [r, i]).filter(([r]) => r.once && !r.on && r.sug >= 500);
      q(el, "#plL").innerHTML = SEC.map(([k, t]) => { const a = rows.map((r, i) => [r, i]).filter(([r]) => r.on && r.k === k); return a.length ? '<h3 class="lh">' + t + '</h3><div class="card pl-l">' + a.map(([r, i]) => rowH(r, i)).join("") + '</div>' : ""; }).join("") +
        (once.length ? '<h3 class="lh">' + (going ? "Цього місяця ще не заплановано" : "Були лише в одному місяці") + '</h3><div class="card pl-l">' + once.map(([r, i]) => '<div class="pl-i"><span class="pl-ic">' + catIcon(r.c) + '</span><div class="pl-n"><b data-noi18n>' + esc(r.c.name) + '</b><small class="num">' + hist(r) + '</small></div><button type="button" class="chip" data-once="' + i + '">＋ ' + eur0(r.sug) + '</button></div>').join("") + '</div>' : "");
      q(el, "#plAdd").innerHTML = '<option value="">＋ ' + L("Ще категорія") + '</option>' + rows.map((r, i) => r.on || (r.once && r.sug >= 500) ? "" : '<option value="' + i + '">' + esc(catIcon(r.c) + " " + r.c.name) + '</option>').join("");
      q(el, "#plAdd").parentNode.hidden = !rows.some(r => !r.on && !(r.once && r.sug >= 500));
    };
    const F = debtForecast(), owed = F ? F.debts.filter(d => d.owed > 0 && !d.a.needsCheck).sort((a, b) => a.owed - b.owed) : [];
    q(el, "#plRest").innerHTML = '<option value="">💰 ' + L("лишити вільними") + '</option>' + cats.filter(c => K[c.id] === "goal").map(c => '<option value="' + c.id + '">' + esc(catIcon(c) + " " + c.name) + '</option>').join("") + owed.map(d => '<option value="' + d.a.payCat + '">🧾 ' + esc(d.a.name) + '</option>').join("");
    const set = (i, v, inp) => { rows[i].amt = Math.max(0, v); if (inp) inp.value = val(rows[i].amt); paint(); };
    segBind(q(el, "#plM"), v => planSheet(v, true));
    q(el, "#plL").addEventListener("click", e => {
      const o = e.target.closest("[data-once]"); if (o){ const r = rows[+o.dataset.once]; r.on = true; r.amt = Math.max(0, r.sug - r.start); haptic(); list(); return paint(); }
      const b = e.target.closest("[data-d]"); if (!b) return; const w = b.closest(".pl-i"), i = +w.dataset.i, a = rows[i].amt, up1 = b.dataset.d === "1", st = a > 10000 || (a === 10000 && up1) ? 1000 : 500;
      haptic(); set(i, up1 ? Math.floor(a / st) * st + st : Math.ceil(a / st) * st - st, w.querySelector("input"));
    });
    q(el, "#plL").addEventListener("input", e => { const w = e.target.closest(".pl-i"); if (w) set(+w.dataset.i, parseAmt(e.target.value) || 0); });
    q(el, "#plL").addEventListener("focusin", e => { if (e.target.select) e.target.select(); });
    q(el, "#plAdd").onchange = e => { const i = +e.target.value; if (e.target.value === "") return; rows[i].on = true; list(); paint(); const x = q(el, '.pl-i[data-i="' + i + '"] input'); if (x){ x.scrollIntoView({ block:"center" }); x.focus(); } };
    q(el, "#plFit").onclick = () => {                                                  // не вистачає: зменшити «на життя» й цілі пропорційно
      const soft = rows.filter(r => r.k !== "bill" && r.amt > 0), tot = soft.reduce((x, r) => x + r.amt, 0), miss = -left(); if (!tot || miss <= 0) return;
      const f = Math.max(0, 1 - miss / tot); soft.forEach(r => { r.amt = Math.max(0, -r.act - r.start, Math.floor(r.amt * f / 100) * 100); }); haptic(); list(); paint(); toast(left() < 0 ? "Навіть так не вистачає: перевірте обов’язкові" : "Зменшено, щоб вистачило");
    };
    q(el, "#plMore").onclick = () => { S.month = m; refresh(); fillSheet(); };
    q(el, "#plSave").onclick = () => {
      const l = left(), rest = q(el, "#plRest").value;
      rows.forEach(r => { if (r.on || r.old) setAssigned(m, r.c.id, r.amt); });
      for (const id in debtUnder) setAssigned(m, id, ((S.meta.assigned[m] || {})[id] || 0) + debtUnder[id]);
      if (rest && l >= 100){ const d = owed.find(x => x.a.payCat === rest); setAssigned(m, rest, ((S.meta.assigned[m] || {})[rest] || 0) + (d ? Math.min(l, d.owed) : l)); }
      note("План на " + lc(name) + ": " + eur(rows.reduce((x, r) => x + r.amt, 0))); haptic(); S.month = m; S.tab = "budget"; closeSheet(); window.scrollTo(0, 0); refresh();
      toast(l < 0 ? "Збережено, але не вистачає " + eur(-l) : "План збережено");
    };
    list(); paint();
  });
  if (keep){ const n = document.querySelector(".sheet"); if (n) n.style.animation = "none"; }
}
function historySheet(){
  if (undoPending) commitUndo();
  const hh = ms => { const d = new Date(ms); return pad2(d.getHours()) + ":" + pad2(d.getMinutes()); };
  const rows = undoStack.slice().reverse().map((u, i) => '<div class="row-i" style="cursor:default">' + avatar(IC.undo, i ? "#8b92a1" : "#4f7cff") + '<div class="m"><div class="t">' + esc(u.label) + '</div><div class="st">' + hh(u.time) + (i ? "" : " · остання дія") + '</div></div></div>').join("");
  openSheet("Останні дії", (rows ? '<div class="list" style="margin-bottom:12px">' + rows + '</div>' : '<p class="muted" style="margin-top:0">Тут з’являються ваші дії: розподіл грошей, транзакції, платежі. Останню можна скасувати.</p>') +
    '<button class="btn wide" id="hUndo"' + (undoStack.length ? "" : " disabled") + '>↩︎ Скасувати останню дію</button>' +
    (redoStack.length ? '<button class="btn sec wide" style="margin-top:8px" id="hRedo">↪︎ Повернути: ' + esc(redoStack[redoStack.length - 1].label) + '</button>' : "") +
    '<p class="muted" style="font-size:12.5px;margin:12px 2px 0">Історія зберігається, доки програма відкрита.' + (store.kind === "local" ? " Старіший стан можна повернути через ⚙ → «Автокопії»." : "") + '</p>', el => {
    q(el,"#hUndo").onclick = () => { undoLast(); historySheet(); };
    if (q(el,"#hRedo")) q(el,"#hRedo").onclick = () => { redoLast(); historySheet(); };
  });
}
function rtaWhySheet(){                    // звідки береться «Готово до розподілу»: покроковий розрахунок місяця
  const m = S.month, pm = addMonth(m, -1), C = compute(m), Pp = compute(pm), carry = Pp.rta + Pp.futNet, nm = lc(MONTHS[+addMonth(m, 1).slice(5, 7) - 1]);
  const row = (t, v, sub, cls) => '<div class="rw-r' + (cls ? " " + cls : "") + '"><span>' + t + (sub ? '<small>' + sub + '</small>' : "") + '</span><b class="num">' + (v > 0 ? "+" : v < 0 ? "−" : "") + eur(Math.abs(v)) + '</b></div>';
  const cash = cashNow()[0], inCats = allCats().filter(c => !c.hidden).reduce((x, c) => x + Math.max(0, C.per[c.id] ? C.per[c.id].available : 0), 0);
  let h = '<div class="card rw">' +
    row(L("Залишилось з") + " " + lc(MONTHS_GEN[+pm.slice(5, 7) - 1] || MONTHS[+pm.slice(5, 7) - 1]), carry, "") +
    row(L("Дохід цього місяця"), C.income, "") +
    (C.incAll !== C.income ? row(L("Коригування й інше"), C.incAll - C.income, L("звірка, початкові залишки, зняття з «Готово»")) : "") +
    row(L("Розподілено по категоріях"), -C.asgV, "") +
    (C.over ? row(L("Перевитрати (категорії в мінусі)"), -C.over, L("покриваються з вільних грошей")) : "") +
    (C.futNet ? row(L("План на") + " " + nm + " " + L("понад його дохід"), -C.futNet, L("заплановано") + " " + eur(C.fut) + ", " + L("дохід") + " " + eur(Math.max(0, C.futInc))) : "") +
    row("<b>" + L("Готово до розподілу") + "</b>", C.rta, "", "tot") + '</div>' +
    '<div class="card rw">' + row(L("На рахунках зараз"), cash, L("без боргів")) + row(L("Лежить у категоріях"), inCats, L("уже має завдання")) + '</div>' +
    '<p class="muted rw-p">' + (C.rta < 0 ? L("Мінус означає: розподілено або витрачено більше, ніж прийшло. Заберіть суму з категорії, де гроші ще є, або зменште план — і стане 0 €.") : C.rta > 0 ? L("Ці гроші ще не мають завдання. Розподіліть їх по категоріях — мета 0 €.") : L("Кожен євро має завдання ✓")) + '</p>';
  openSheet("Звідки ця сума", h, () => {});
}
/* Hinweis auf den nächsten sinnvollen Schritt (höchstens einer) */
function nextStep(C){
  const tip = (cls, text, act, label, id) => '<div class="tip ' + cls + '"><div class="tt">' + text + '</div><button class="btn small" data-act="' + act + '"' + (id ? ' data-id="' + id + '"' : "") + '>' + label + '</button></div>';
  const cashAccs = S.meta.accounts.filter(a => !a.closed && !(a.payCat && catById(a.payCat)));
  if (cashAccs.length && !allTx().some(t => !t.hist && cashAccs.some(a => a.id === t.acc || a.id === t.to)))
    return tip("", "<b>Почніть із залишку.</b> Вкажіть, скільки грошей зараз на рахунку «" + esc(cashAccs[0].name) + "»: після цього їх можна розподіляти.", "recon", "Ввести", cashAccs[0].id);
  if (C.rta < 0){
    if (allCats().some(c => !c.hidden && C.per[c.id].available > 0)) return tip("neg", "<b>Розподілено на " + eur(-C.rta) + " більше, ніж є.</b> Заберіть цю суму з якоїсь категорії.", "fixRta", "Виправити");
    if (C.futNet > 0 && S.month < maxMonth()) return tip("neg", "<b>На " + lc(MONTHS[+addMonth(S.month, 1).slice(5, 7) - 1]) + " вже заплановано " + eur(C.fut) + ",</b> а доходу на нього поки " + eur(Math.max(0, C.futInc)) + ". Різницю програма бере з теперішніх грошей. Зменште план наступного місяця або дочекайтеся доходу.", "mNext", "Відкрити");
    return '<div class="tip neg"><div class="tt"><b>У «Готово до розподілу» мінус ' + eur(-C.rta) + '.</b> Грошей на рахунках менше, ніж уже витрачено: наступний дохід спершу покриє цю суму.</div></div>';
  }
  if (S.month === curMonth()){
    const done = S.meta.accounts.find(a => !a.closed && !a.needsCheck && a.payCat && catById(a.payCat) && (catById(a.payCat).target || {}).amt && accBalance(a.id) >= 0 && allTx().some(t => t.acc === a.id || t.to === a.id));
    if (done){
      const F = debtForecast(), nx = F ? F.debts.filter(d => d.a.id !== done.id && d.owed > 0 && !d.a.needsCheck).sort((x, y) => x.owed - y.owed)[0] : null, amt = catById(done.payCat).target.amt;
      if (snowOn() && nx) return tip("", "<b>«" + esc(done.name) + "» погашено 🎉</b> Його гроші план уже переводить на наступний борг, рахунок можна закрити.", "rollDebt", "Закрити", done.id);
      return tip("", "<b>«" + esc(done.name) + "» погашено 🎉</b> " + (nx ? "Перенесіть його " + eur(amt) + "/міс на «" + esc(nx.a.name) + "», щоб закрити й цей борг швидше." : "Цей рахунок можна закрити." + (amt ? " Боргів більше немає: відкладайте ці " + eur(amt) + "/міс у «Подушку безпеки»." : "")), "rollDebt", nx ? "Перенести" : amt ? "У подушку" : "Закрити", done.id);
    }
  }
  const noPlan = m => { const A = S.meta.assigned[m] || {}, au = (S.meta.autoDone || {})[m] || {}; return !Object.keys(A).some(id => A[id] > 0 && catById(id) && !catById(id).pay && au[id] !== A[id]); };
  if (S.month >= curMonth() && noPlan(S.month) && C.rta > 0 && Object.keys(usualSpent(S.month).R).length)
    return tip("", "<b>" + monthLabel(S.month) + ": плану на життя ще немає.</b> Суми вже підібрано з ваших звичних витрат — лишилося перевірити.", "plan", "Спланувати");
  if (S.month >= curMonth() && C.rta > 0 && !Object.keys(S.meta.assigned[S.month] || {}).length)
    return tip("", "<b>Розкладіть гроші по категоріях.</b> Впишіть, скільки потрібно на місяць, — програма одразу покаже, що лишається.", "plan", "Спланувати");
  if (S.month === curMonth()) for (const a of cashAccs){
    const f = accForecast(a.id);
    if (f.first) return tip("neg", "<b>" + shortDate(f.first.e.date) + " на «" + esc(a.name) + "» не вистачить грошей.</b> Заплановані платежі більші за залишок, найменше буде " + eur(f.low.bal) + ".", "upcoming", "Показати", a.id);
  }
  const over = allCats().filter(c => !c.hidden && C.per[c.id].available < 0);
  if (over.length) return tip("warn", "<b>Витрачено понад план: " + over.slice(0, 2).map(c => esc(c.pay ? c.name.replace(PAY_RE, "") : c.name)).join(", ") + (over.length > 2 ? " та ще " + (over.length - 2) : "") + " (" + eur(C.over) + ").</b> Ці гроші вже віднято від «Готово до розподілу». «Покрити» обнулить ці категорії.", "coverAll", "Покрити");
  if (S.month === curMonth() && daysIn(S.month) - +todayStr().slice(8, 10) < 7 && noPlan(maxMonth()) && compute(maxMonth()).rta > 0 && Object.keys(usualSpent(maxMonth()).R).length)
    return tip("", "<b>" + capMonth(maxMonth()) + ": плану на життя ще немає.</b> Суми вже підібрано з ваших звичних витрат — лишилося перевірити.", "planNext", "Спланувати");
  return "";
}
function backupTip(){
  if (store.kind !== "local" || (ghOn() && gh.at > Date.now() - 7 * 864e5)) return "";
  const inf = localInfo(), now = Date.now(), base = inf.lastBackup || inf.first || now;
  if (now - base < 7 * 864e5 || now < (inf.snooze || 0) || allTx().length < 5) return "";
  return '<div class="tip"><div class="tt"><b>Зробіть резервну копію.</b> Дані зберігаються лише на цьому пристрої' + (inf.lastBackup ? ", остання копія була " + Math.floor((now - inf.lastBackup) / 864e5) + " дн. тому." : ".") +
    '</div><div class="tb"><button class="btn small" data-act="backupNow">Зберегти</button><button class="btn sec small" data-act="backupLater">Пізніше</button></div></div>';
}

/* =====================================================================
   Ereignisse
   ===================================================================== */
function moveCat(id, dir){
  const flat = []; S.meta.groups.forEach(g => g.cats.forEach(c => flat.push([g, c])));
  const i = flat.findIndex(([, c]) => c.id === id); if (i < 0) return;
  const [g, c] = flat[i], idx = g.cats.indexOf(c);
  if (dir < 0){
    if (idx > 0) [g.cats[idx-1], g.cats[idx]] = [g.cats[idx], g.cats[idx-1]];
    else { const gi = S.meta.groups.indexOf(g); if (gi > 0){ g.cats.splice(idx, 1); S.meta.groups[gi-1].cats.push(c); } }
  } else {
    if (idx < g.cats.length - 1) [g.cats[idx+1], g.cats[idx]] = [g.cats[idx], g.cats[idx+1]];
    else { const gi = S.meta.groups.indexOf(g); if (gi < S.meta.groups.length - 1){ g.cats.splice(idx, 1); S.meta.groups[gi+1].cats.unshift(c); } }
  }
  markDirty("meta"); note("Змінено порядок категорій"); refresh();
}
const SHEET_ACTS = new Set(["sumOpen", "editTx", "repCat"]);      // дії, що працюють і всередині аркушів
document.addEventListener("click", e => {
  const el = e.target.closest("[data-act]"); if (!el) return;
  const id = el.dataset.id, act = el.dataset.act;
  if (el.closest(".ov") && !SHEET_ACTS.has(act)) return;      // решту кнопок аркуші обробляють самі
  if (act === "catUp" || act === "catDown"){ e.stopPropagation(); return moveCat(id, act === "catUp" ? -1 : 1); }
  switch (act){
    case "mPrev": goMonth(-1); break;
    case "mNext": goMonth(1); break;
    case "settings": settingsSheet(); break;
    case "hideAmt": setHide(!HIDE); break;
    case "toggleGrp": S.collapsed[id] = !S.collapsed[id]; refresh(); break;
    case "toggleEdit": S.edit = !S.edit; refresh(); break;
    case "toRep": S.repP = "m"; S.repT = "sum"; S.tab = "rep"; window.scrollTo(0, 0); refresh(); break;
    case "goAcc": S.tab = "acc"; window.scrollTo(0, 0); refresh(); break;
    case "a2hsHide": try { localStorage.setItem("budget-a2hs", "1"); } catch(_){} refresh(); break;
    case "triage": triageSheet(); break;
    case "openCat": catSheet(id); break;
    case "editCat": editCatSheet(id); break;
    case "fill": fillSheet(); break;
    case "plan": planSheet(S.month); break;
    case "planNext": planSheet(maxMonth()); break;
    case "free": freeSheet(); break;
    case "cover": coverSheet(id); break;
    case "idleToggle": S.showIdle = !S.showIdle; haptic(); refresh(); break;
    case "lost": lostSheet(id.split(",")); break;
    case "pace": paceSheet(id); break;
    case "history": historySheet(); break;
    case "coverAll": {      // перевитрату покрити з «Готово до розподілу»: суму, яку вже віднято, закріпити за категоріями
      const C0 = compute(S.month); let n = 0;
      allCats().forEach(c => { const p = C0.per[c.id]; if (!c.hidden && p.available < 0){ setAssigned(S.month, c.id, (p.assigned || 0) - p.available); n++; } });
      if (n){ note("Покрито перевитрату: " + n + " " + plural(n, "категорія", "категорії", "категорій")); refresh(); toast("Категорії обнулено"); }
      break;
    }
    case "fixRta": moveAnySheet({ toRta:true, amt:-compute(S.month).rta }); break;
    case "backupNow": exportBackup(); break;
    case "backupLater": localInfo({ snooze: Date.now() + 3 * 864e5 }); refresh(); break;
    case "addCat": addCatSheet(id); break;
    case "addCatOld": nameSheet("Нова категорія", "", v => { S.meta.groups.find(g => g.id === id).cats.push({ id:rid(), name:v }); markDirty("meta"); note("Нова категорія «" + v + "»"); refresh(); }); break;
    case "addGroup": nameSheet("Нова група", "", v => { S.meta.groups.push({ id:rid(), name:v, cats:[] }); markDirty("meta"); note("Нова група «" + v + "»"); refresh(); }); break;
    case "renameGroup": { const g = S.meta.groups.find(x => x.id === id);
      nameSheet("Група", g.name, v => { g.name = v; markDirty("meta"); note("Перейменовано групу «" + v + "»"); refresh(); },
        { label:"Видалити групу", fn: () => { if (g.cats.length){ const others = S.meta.groups.filter(x => x !== g && !x.debts); if (!others.length) return toast("Спочатку створіть іншу групу");
          return openSheet("Видалити групу «" + g.name + "»", '<p>У групі ' + g.cats.length + ' ' + plural(g.cats.length, "категорія", "категорії", "категорій") + '. Куди їх перенести?</p><div class="f"><select id="gTo">' + others.map(x => '<option value="' + x.id + '">' + esc(x.name) + '</option>').join("") + '</select></div><button class="btn danger wide" id="gGo">Перенести й видалити групу</button>', el => {
            q(el,"#gGo").onclick = () => { const to = S.meta.groups.find(x => x.id === q(el,"#gTo").value); to.cats.push(...g.cats); g.cats = []; S.meta.groups.splice(S.meta.groups.indexOf(g), 1); markDirty("meta"); note("Видалено групу «" + g.name + "»"); closeSheet(); refresh(); toast("Групу видалено, категорії перенесено"); }; }); } S.meta.groups.splice(S.meta.groups.indexOf(g), 1); markDirty("meta"); note("Видалено групу «" + g.name + "»"); refresh(); toast("Групу видалено"); } }); break; }
    case "grpUp": case "grpDown": { e.stopPropagation(); const gs = S.meta.groups, i = gs.findIndex(g => g.id === id), j = i + (act === "grpUp" ? -1 : 1);
      if (j >= 0 && j < gs.length){ [gs[i], gs[j]] = [gs[j], gs[i]]; markDirty("meta"); note("Змінено порядок груп"); refresh(); } break; }
    case "editTx": txSheet(id); break;
    case "clearCatFilter": S.catFilter = ""; refresh(); break;
    case "workCalc": workCalc(); break;
    case "sumHide": S.meta.sumSeen = id; markDirty("meta"); refresh(); break;
    case "tidy": tidySheet(); break;
    case "story": openStory(id, document.querySelector('[data-act="story"][data-id="' + id + '"]')); break;
    case "ppRep": ppSheet(); break;
    case "ppHide": S.meta.ppHide = true; markDirty("meta"); refresh(); toast("Знайдете це в ⚙ → «Звіт PayPal»"); break;
    case "tidyHide": S.meta.tidyHide = true; markDirty("meta"); refresh(); toast("Знайдете це в ⚙ → «Одержувачі»"); break;
    case "sumOpen": closeSheet(); S.repP = "m"; S.repT = "sum"; S.month = id; S.tab = "rep"; window.scrollTo(0, 0); refresh(); break;
    case "txPrev": S.txM = addMonth(S.txM || curMonth(), -1); S.txLimit = 60; renderTx(); break;
    case "recon": reconSheet(id); break;
    case "cmpMonths": cmpSheet(id); break;
    case "txFind": if (S.txFind || S.search){ S.txFind = false; S.search = ""; } else S.txFind = true; renderTx(); if (S.txFind && $("fSearch")) $("fSearch").focus(); break;
    case "txClr": { const i = $("fSearch"); if (i && (i.value || S.search)){ i.value = ""; S.search = ""; S.txFind = true; renderTx(true); i.focus(); } else { S.txFind = false; renderTx(); } break; }
    case "tfOnly": S.accFilter = ""; S.calCat = ""; S.txKind = "all"; S.txPer = "all"; S.catFilter = ""; S.txLimit = 60; renderTx(); break;
    case "tfReset": S.accFilter = ""; S.calCat = ""; S.txKind = "all"; S.txPer = "all"; S.search = ""; S.catFilter = ""; S.txFind = false; S.txLimit = 60; renderTx(); break;
    case "txYPrev": S.txY = String(+(S.txY || todayStr().slice(0, 4)) - 1); renderTx(); break;
    case "txYNext": S.txY = String(+(S.txY || todayStr().slice(0, 4)) + 1); renderTx(); break;
    case "txMonOpen": S.txM = id; S.txView = "cal"; S.txDay = ""; window.scrollTo(0, 0); renderTx(); break;
    case "txNext": S.txM = addMonth(S.txM || curMonth(), 1); S.txLimit = 60; renderTx(); break;
    case "showUncat": txClear(); S.catFilter = "__none"; S.tab = "tx"; refresh(); break;
    case "more": S.txLimit += 150; refresh(); break;
    case "openAcc": accSheet(id); break;
    case "openDebt": debtSheet(id); break;
    case "arena": openArena(id); break;
    case "snow": closeSheet(); S.repT = "debt"; S.tab = "rep"; refresh(); window.scrollTo(0, 0); break;
    case "repGo": S.repT = id; refresh(); window.scrollTo(0, 0); break;
    case "incs": incSheet(id.split(",")); break;
    case "bankNums": bankSheet(id.split(",")); break;
    case "payDebt": payDebt(id); break;
    case "dtPlan": planQuick(id); break;
    case "dtNew": newDebtSheet(id); break;
    case "dtCredit": { const [ti, ai] = id.split(","), f = findTx(ti), a = accById(ai); if (!f || !a) break; const x = clone(f.t), c0 = x.cat, m0 = x.date.slice(0, 7); x.to = ai; x.cat = null; x.memo = [x.payee, x.memo].filter(Boolean).join(" · "); x.payee = ""; putTx(x);
      { const p = compute(m0).per[c0], v = p ? Math.min(-x.amt, Math.max(0, p.available), Math.max(0, p.assigned)) : 0; if (v > 0) setAssigned(m0, c0, p.assigned - v); }          // гроші, відкладені в категорії, ідуть за платежем
      coverDebtPayment(x); note("Зараховано на «" + a.name + "»: " + eur(-x.amt)); haptic(); arenaHit(ai, -x.amt); refresh(); toast("Зараховано. Лишилося " + eur(Math.max(0, -accBalance(ai)))); break; }
    case "dtReserve": { const Cn = compute(id).per; let s = 0; S.meta.accounts.forEach(a => { const p = a.payCat && !a.closed && Cn[a.payCat]; if (p && p.under > 0){ setAssigned(id, a.payCat, p.assigned + p.under); s += p.under; } }); note("Відкладено на борги: " + eur(s)); haptic(); refresh(); toast("Відкладено " + eur(s)); break; }
    case "dtClose": { const nx = addMonth(curMonth(), 1), a = accById(id), p = compute(nx).per[a.payCat], v = Math.max(0, -accBalance(id) - (p.have != null ? p.have : Math.max(0, p.start))); setAssigned(nx, a.payCat, v); note("Закрити «" + a.name + "»: " + eur(v)); haptic(); refresh(); toast("Відкладено " + eur(v) + ": борг закриється одним платежем"); break; }
    case "upcoming": upSheet(id); break;
    case "rollDebt": rollDebt(id); break;
    case "autoOk": if (S.meta.autoNew) delete S.meta.autoNew[S.month]; markDirty("meta"); refresh(); break;
    case "autoUndo": { const ids = (S.meta.autoNew || {})[S.month] || []; ids.forEach(c => setAssigned(S.month, c, 0)); delete S.meta.autoNew[S.month]; markDirty("meta"); note("Скасовано автоплан обов’язкових платежів"); refresh(); toast("Скасовано — розподіліть гроші вручну"); break; }
    case "rtaWhy": rtaWhySheet(); break;
    case "serConv": seriesToSched(id); break;
    case "futToggle": S.showFut = !S.showFut; haptic(); renderTx(); break;
    case "archToggle": S.showArch = !S.showArch; haptic(); refresh(); break;
    case "openArch": accSheet(id); break;
    case "archAcc": e.stopPropagation(); archiveAcc(id); break;
    case "addAcc": addAccSheet(); break;
    case "addTx": txSheet(null); break;
    case "xferTx": txSheet(null, { kind:"xfer" }); break;
    case "txAll": txClear(); S.tab = "tx"; refresh(); break;
    case "moveAny": moveAnySheet(); break;
    case "sched": schedSheet(); break;
    case "due": dueSheet(); break;
    case "editSched": txSheet(null, null, id); break;
    case "addDebt": addAccSheet("debt"); break;
    case "newGoal": goalSheet(); break;
    case "openGoal": goalSheet(id); break;
    case "repTbl": S.repTbl = S.repTbl || {}; S.repTbl[id] = !S.repTbl[id]; refresh(); break;
    case "repAll": S.repAll = !S.repAll; refresh(); break;
    case "rpShift": S.month = addMonth(S.month, (+id) * (REP_N[S.repP] || 1)); refresh(); break;
    case "yearSum": yearSumSheet(+id); break;
    case "worth": worthSheet(); break;
    case "fcAcc": { const ids = (id || "").split(",").filter(Boolean); if (ids.length === 1) upSheet(ids[0]); break; }
    case "rpMonth": S.repP = "m"; S.month = id; refresh(); window.scrollTo(0, 0); break;
    case "repCat": catTrendSheet(id); break;
    case "repPayee": { const name = REP.payees[+id]; if (name != null){ const P = repPeriod(); txClear(); S.search = name; S.txKind = "out";
      if (P.n === 1){ S.txPer = "m"; S.txM = P.end; } else { S.txPer = "r"; S.txFrom = P.ms[0] + "-01"; S.txTo = monthEnd(P.end); } S.tab = "tx"; window.scrollTo(0, 0); refresh(); } break; }
  }
});
/* ---------- Рух як в iOS: поява вкладки, сума «докручується» до нового значення ---------- */
const MOTION = { key: "" };
function motion(pv){
  const v = $("view"), key = S.tab + "|" + (S.tab === "budget" || S.tab === "rep" ? S.month : "");
  const still = navigator.webdriver || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (key !== MOTION.key && !still){ v.classList.remove("tab-in"); void v.offsetWidth; v.classList.add("tab-in"); }
  const el = v.querySelector(".amount[data-c]");
  if (el && !HIDE && !still && key === MOTION.key && pv != null && !isNaN(pv) && pv !== +el.dataset.c) countUp(el, pv, +el.dataset.c);
  MOTION.key = key;
}
function countUp(el, from, to){
  const t0 = performance.now(), D = 480, fmt = c => { const s2 = eur(c), i = s2.lastIndexOf(DEC()); return i < 0 ? s2 : s2.slice(0, i) + '<span class="c">' + s2.slice(i) + '</span>'; };
  const step = now => { if (!el.isConnected) return; const k = Math.max(0, Math.min(1, (now - t0) / D)), e = 1 - Math.pow(1 - k, 3); el.innerHTML = fmt(Math.round(from + (to - from) * e)); if (k < 1) requestAnimationFrame(step); };
  el.innerHTML = fmt(from); requestAnimationFrame(step);
}
/* ---------- Лінійний графік з від’ємними значеннями (гроші й борги, прогноз залишку) ---------- */
function rangeScale(lo, hi, want){            // центи → «круглі» поділки в євро; нуль завжди на осі
  lo = Math.min(0, lo); hi = Math.max(0, hi); if (hi - lo < 100) hi = lo + 100;
  const raw = (hi - lo) / 100 / (want || 3), p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
  const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
  const a = Math.floor(lo / 100 / step + 1e-9) * step, b = Math.ceil(hi / 100 / step - 1e-9) * step, ticks = [];
  for (let v = a; v <= b + step / 2; v += step) ticks.push(Math.round(v * 100) / 100);
  return { lo: a * 100, hi: b * 100, ticks };
}
function lineVz(id, o){                        // o: { W, H, n, xLab(i), series:[{ color, vals, fcFrom }], ref:{ v }, mark:{ i, s, text }, tip(i), label, start, fill }
  const all = o.series.flatMap(sr => sr.vals.filter(v => v != null)).concat(o.ref ? [o.ref.v] : []);
  const sc = rangeScale(Math.min(...all), Math.max(...all), 3), big = Math.max(Math.abs(sc.lo), Math.abs(sc.hi));
  const tl = e => tickLabel(e, big), lp = Math.max(26, Math.round(10 + Math.max(...sc.ticks.map(e => tl(e).length)) * 6.3));
  const W = o.W, H = o.H || 180, mg = [lp, 14, 16, 24], pw = W - mg[0] - mg[1], ph = H - mg[2] - mg[3], n = o.n;
  const X = i => mg[0] + (n > 1 ? i / (n - 1) : .5) * pw, Y = v => mg[2] + ph - (v - sc.lo) / ((sc.hi - sc.lo) || 1) * ph;
  let s = "";
  sc.ticks.forEach(e => { const y = Math.round(Y(e * 100)) + .5; s += '<line x1="' + mg[0] + '" x2="' + (W - mg[1]) + '" y1="' + y + '" y2="' + y + '" class="' + (e === 0 ? "ax" : "g") + '"/><text x="' + (mg[0] - 6) + '" y="' + (y + 3.5) + '" text-anchor="end" class="tk">' + tl(e) + '</text>'; });
  if (o.ref && o.ref.v){ const y = Math.round(Y(o.ref.v)) + .5; s += '<line x1="' + mg[0] + '" x2="' + (W - mg[1]) + '" y1="' + y + '" y2="' + y + '" class="ref"/>'; }
  const iv = i => { const t = o.xLab(i) || "", w = t.length * 6.2 + 4, x = X(i); return i === 0 ? [x, x + w] : i === n - 1 ? [x - w, x] : [x - w / 2, x + w / 2]; }, placed = [];
  const free = i => o.xLab(i) && !placed.some(j => { const a = iv(i), b = iv(j); return a[0] < b[1] + 10 && b[0] < a[1] + 10; });
  [0, n - 1].concat(o.mark ? [o.mark.i] : []).forEach(i => { if (i >= 0 && i < n && free(i)) placed.push(i); });
  for (let i = 1; i < n - 1; i++) if (free(i)) placed.push(i);
  placed.forEach(i => { s += '<text x="' + X(i).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="' + (i === 0 ? "start" : i === n - 1 ? "end" : "middle") + '" class="tk">' + esc(o.xLab(i)) + '</text>'; });
  o.series.forEach(sr => {
    const pts = sr.vals.map((v, i) => v == null ? null : X(i).toFixed(1) + "," + Y(v).toFixed(1)), fc = sr.fcFrom == null ? n : sr.fcFrom;
    const act = pts.slice(0, fc + 1).filter(Boolean), fut = pts.slice(fc).filter(Boolean);
    if (o.fill && act.length > 1){ const y0 = Y(Math.max(sc.lo, Math.min(0, sc.hi))).toFixed(1); s += '<polygon points="' + act[0].split(",")[0] + "," + y0 + " " + act.join(" ") + " " + act[act.length - 1].split(",")[0] + "," + y0 + '" style="fill:' + sr.color + ';opacity:.1"/>'; }
    if (act.length > 1) s += '<polyline points="' + act.join(" ") + '" class="ln" style="stroke:' + sr.color + '"/>';
    if (fut.length > 1) s += '<polyline points="' + fut.join(" ") + '" class="ln fc" style="stroke:' + sr.color + '"/>';
    const li = sr.vals.length - 1; if (sr.vals[li] != null && !o.mark) s += '<circle cx="' + X(li).toFixed(1) + '" cy="' + Y(sr.vals[li]).toFixed(1) + '" r="4.5" class="dot" style="fill:' + sr.color + '"/>';
  });
  if (o.mark){ const sr = o.series[o.mark.s || 0], v = sr.vals[o.mark.i], x = X(o.mark.i), y = Y(v), right = x > W - mg[1] - 80;
    s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5" class="dot" style="fill:' + sr.color + '"/><text x="' + (right ? x - 8 : x + 8).toFixed(1) + '" y="' + Math.min(H - mg[3] - 4, Math.max(12, y + (y > mg[2] + ph / 2 ? -9 : 16))).toFixed(1) + '" text-anchor="' + (right ? "end" : "start") + '" class="lab">' + esc(o.mark.text) + '</text>'; }
  s += '<line class="vz-cross" y1="' + mg[2] + '" y2="' + (mg[2] + ph) + '" style="display:none"/>' + o.series.map((sr, k) => '<circle class="vz-dot" data-s="' + k + '" r="4.5" style="fill:' + sr.color + ';display:none"/>').join("");
  VZ[id] = { W, n, x: X, idx: xp => Math.round((xp - mg[0]) / pw * (n - 1)), start: o.start != null ? o.start : n - 1, series: o.series.map(sr => ({ y: i => sr.vals[i] == null ? null : Y(sr.vals[i]) })), tip: o.tip };
  return vzSvg(W, H, s, o.label);
}
/* ---------- Гроші й борги за місяцями (кінець місяця; поточний — на сьогодні) ---------- */
function worthSeries(maxN){             // точки: кінці місяців (або тижнів, поки бюджет молодший за 3 місяці); остання — сьогодні
  const nowM = curMonth(), today = todayStr(), sd = budgetStartDate() || today; let m0 = addMonth(nowM, -((maxN || 12) - 1)); if (sd.slice(0, 7) > m0) m0 = sd.slice(0, 7);
  let pts = []; for (let m = m0; m <= nowM; m = addMonth(m, 1)) pts.push({ m, end: m === nowM ? today : monthEnd(m), lab: MSHORT[+m.slice(5, 7) - 1], tt: monthLabel(m) });
  if (pts.length < 3){ pts = []; for (let d = addDays(sd, 6); d < today; d = addDays(d, 7)) pts.push({ end: d, lab: shortDate(d), tt: dayLabel(d), wk: true }); pts.push({ end: today, lab: "сьогодні", tt: "Сьогодні", wk: true }); }
  const isD = {}, money = pts.map(() => 0), debt = pts.map(() => 0);
  S.meta.accounts.forEach(a => { isD[a.id] = debtAcc(a.id); });
  for (const t of allTx()){
    if (t.hist || t.date > today) continue;
    const add = (id, v) => { if (!id || !v || !(id in isD)) return; for (let i = pts.length - 1; i >= 0 && t.date <= pts[i].end; i--) (isD[id] ? debt : money)[i] += v; };
    add(t.acc, t.amt); add(t.to, -t.amt);
  }
  return pts.map((x, i) => Object.assign(x, { money: money[i], owed: -debt[i], net: money[i] + debt[i] }));
}
function worthHtml(id, W){
  const ser = worthSeries(12); if (ser.length < 2) return "";
  const n = ser.length, d0 = ser[0], d1 = ser[n - 1], dn = d1.net - d0.net, hasD = ser.some(x => x.owed > 0), wk = ser[0].wk;
  const series = [{ color:"var(--v1)", vals: ser.map(x => x.money) }].concat(hasD ? [{ color:"var(--g5)", vals: ser.map(x => Math.max(0, x.owed)) }] : []);
  const svg = lineVz(id, { W, n, series, xLab: i => ser[i].lab + (!wk && (i === 0 || i === n - 1 || ser[i].m.slice(5, 7) === "01") ? " " + ser[i].m.slice(2, 4) : ""), label: "Гроші й борги",
    tip: i => ({ title: ser[i].tt, rows: [{ color:"var(--v1)", value: eur(ser[i].money), name:"гроші" }].concat(hasD ? [{ color:"var(--g5)", value: eur(ser[i].owed), name:"борги" }] : [], [{ value: eur(ser[i].net), name:"чиста вартість" }]) }) });
  return '<div class="vz-h"><div><h3>Гроші й борги</h3><div class="vz-sub">Чиста вартість <b class="num' + (d1.net < 0 ? " neg" : "") + '">' + eur(d1.net) + '</b> · ' + (wk ? "з " + shortDate(budgetStartDate()) : "за " + (n - 1) + " міс.") + ': <b class="num ' + (dn >= 0 ? "pos" : "neg") + '">' + (dn > 0 ? "+" : "") + eur(dn) + '</b></div></div></div>' +
    '<div class="vz-lg"><span><i class="line" style="background:var(--v1)"></i>Гроші на рахунках</span>' + (hasD ? '<span><i class="line" style="background:var(--g5)"></i>' + L("Борги") + '</span>' : "") + '</div>' + vzBox(id, svg);
}
function worthSheet(){
  openSheet("Як змінювались гроші й борги", '<div class="card vzc" id="wsBox"></div><div id="wsTb"></div><p class="muted" style="font-size:12.5px">Залишки на кінець кожного місяця (поки бюджету менше трьох місяців — кожного тижня), остання точка — сьогодні. Чиста вартість = гроші мінус борги.</p>', el => {
    const box = q(el, "#wsBox"); box.innerHTML = worthHtml("worthS", Math.max(240, box.clientWidth - 32)) || '<p class="muted">Потрібні дані хоча б за два місяці.</p>'; vzBind(box);
    const ser = worthSeries(12); if (ser.length >= 2) q(el, "#wsTb").innerHTML = vzTable([ser[0].wk ? "Дата" : "Місяць", "Гроші", "Борги", "Чиста"], ser.slice().reverse().map(x => [x.tt, eur(x.money), eur(x.owed), eur(x.net)]));
  });
}
/* ---------- Регулярні платежі в місяць і рік; що подорожчало ---------- */
const FREQ_K = { weekly:52/12, biweekly:26/12, monthly:1, quarterly:1/3, yearly:1/12 };
function schedStats(){
  const L = S.meta.sched.filter(s => s.next && FREQ[s.freq]), pm = s => Math.round(Math.abs(s.amt) * FREQ_K[s.freq]);
  const exp = L.filter(s => s.amt < 0 && !s.to), debts = L.filter(s => s.to && debtAcc(s.to)), inc = L.filter(s => s.amt > 0 && !s.to);
  const sum = a => a.reduce((x, s2) => x + pm(s2), 0), up = [];
  exp.forEach(s2 => {                           // подорожчало: остання оплата помітно дорожча за першу за рік
    const k = s2.payee ? merchKey({ payee: s2.payee, memo:"" }) || normTxt(s2.payee) : ""; if (!k) return;
    const L2 = allTx().filter(t => !t.to && t.amt < 0 && !t.sys && t.date >= addDays(todayStr(), -400) && t.date <= todayStr() && (merchKey(t) || normTxt(t.payee)) === k).sort((a, b) => a.date < b.date ? -1 : 1);
    if (L2.length >= 2 && -L2[L2.length - 1].amt > -L2[0].amt * 1.02 + 9) up.push({ s: s2, from: -L2[0].amt, to: -L2[L2.length - 1].amt, since: L2[0].date });
  });
  return { exp, debts, inc, mExp: sum(exp), mDebt: sum(debts), mInc: sum(inc), pm, up };
}
/* ---------- Підсумок року ---------- */
function yearSumSheet(y){
  const nowM = curMonth(), ms = []; for (let k = 1; k <= 12; k++){ const m = y + "-" + String(k).padStart(2, "0"); if (m <= nowM) ms.push(m); }
  const R = periodData(ms), left = R.inc - R.spend - R.debt - R.lost, act = ms.filter(m => R.mon[m].inc || R.mon[m].spend || R.mon[m].debt);
  if (!act.length) return openSheet("Підсумок року " + y, '<p class="muted">За цей рік записів немає.</p>');
  const lm = m => R.mon[m].inc - R.mon[m].spend - R.mon[m].debt - R.mon[m].lost, srt = act.slice().sort((a, b) => lm(b) - lm(a)), best = srt[0], worst = srt[srt.length - 1];
  const top = Object.keys(R.byCat).filter(id => catById(id) && R.byCat[id] > 0).sort((a, b) => R.byCat[b] - R.byCat[a]).slice(0, 5), mx = top.length ? R.byCat[top[0]] : 1;
  let big = null, n = 0; for (const t of allTx()){ if (t.sys || t.date.slice(0, 4) !== String(y) || t.date > todayStr()) continue; n++; if (!t.to && t.amt < 0 && !(catById(t.cat) || {}).pay && (!big || t.amt < big.amt)) big = t; }
  const P = periodData(ms.map(m => addMonth(m, -12))), cmp = P.spend > 0 ? Math.round((R.spend - P.spend) / P.spend * 100) : null;
  openSheet("Підсумок року " + y, '<div class="ms-grid"><div><small>Дохід</small><b class="num">' + eur(R.inc) + '</b></div><div><small>Витрати</small><b class="num">' + eur(R.spend) + '</b></div>' +
    '<div><small>На борги</small><b class="num">' + eur(R.debt) + '</b></div><div class="' + (left < 0 ? "neg" : "pos") + '"><small>' + (left < 0 ? "Не вистачило" : "Залишилось") + '</small><b class="num">' + eur(Math.abs(left)) + '</b></div></div>' +
    '<ul class="ms-l">' + (R.inc > 0 && left > 0 ? '<li>Ви зберегли ' + Math.round(left / R.inc * 100) + ' % доходу</li>' : "") +
      '<li>У середньому на місяць: витрати ' + eur(Math.round(R.spend / act.length)) + (R.debt ? ", борги " + eur(Math.round(R.debt / act.length)) : "") + '</li>' +
      (Math.abs(R.lost) >= 100 ? '<li>' + (R.lost > 0 ? "Без запису пішло" : "Без запису прийшло") + ' ' + eur(Math.abs(R.lost)) + ' ' + L("(різниця під час звірки)") + '</li>' : "") +
      (act.length > 1 ? '<li>Найкращий місяць: ' + capMonth(best) + ' (' + (lm(best) > 0 ? "+" : "") + eur(lm(best)) + ')</li><li>Найважчий: ' + capMonth(worst) + ' (' + (lm(worst) > 0 ? "+" : "") + eur(lm(worst)) + ')</li>' : "") +
      (big ? '<li>Найбільша покупка: ' + esc(big.payee || (catById(big.cat) || {}).name || "—") + ' — ' + eur(-big.amt) + ' (' + shortDate(big.date) + ')</li>' : "") +
      (cmp !== null ? '<li>Витрати ' + (cmp === 0 ? "такі самі, як" : (cmp < 0 ? "менші на " : "більші на ") + Math.abs(cmp) + " %, ніж") + ' за ті самі місяці ' + (y - 1) + '</li>' : "") +
      '<li>Записано операцій: ' + n + '</li></ul>' +
    (top.length ? '<div class="card"><h3 style="margin:0 0 10px">Найбільше витрат</h3>' + top.map(id => { const c = catById(id); return '<div class="rp-c" data-ycat="' + id + '"><div class="rp-ch"><span>' + catIcon(c) + " " + esc(c.name) + '</span><b class="num">' + eur(R.byCat[id]) + '</b></div><div class="rp-cb"><i style="width:' + Math.max(2, Math.round(R.byCat[id] / mx * 100)) + '%;background:var(--v1)"></i></div></div>'; }).join("") + '</div>' : ""), el => {
    el.querySelectorAll("[data-ycat]").forEach(r => r.onclick = () => catTrendSheet(r.dataset.ycat));
  });
}
/* ---------- Перенесення даних між сайтом, Claude та іншими пристроями: код у буфері обміну або файл ---------- */
const b64e = u8 => { let x = ""; for (let i = 0; i < u8.length; i += 0x8000) x += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(x); };
async function packData(){
  const bytes = new TextEncoder().encode(JSON.stringify({ app:"my-budget", v:1, exported:new Date().toISOString(), meta:S.meta, tx:S.tx }));
  if (window.CompressionStream){ try { const st = new Blob([bytes]).stream().pipeThrough(new CompressionStream("gzip")); return "MB1:" + b64e(new Uint8Array(await new Response(st).arrayBuffer())); } catch(_){} }
  return "MB0:" + b64e(bytes);
}
async function unpackData(str){
  str = String(str || "").trim();
  if (str[0] === "{") return JSON.parse(str);
  const m = /^MB([01]):([A-Za-z0-9+/=\s]+)$/.exec(str); if (!m) throw new Error("bad");
  const bin = atob(m[2].replace(/\s+/g, "")), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  let bytes = u8;
  if (m[1] === "1"){ if (!window.DecompressionStream) throw new Error("old"); bytes = new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()); }
  return JSON.parse(new TextDecoder().decode(bytes));
}
function askImport(o, src){
  if (!o || !o.meta || !o.tx || !Array.isArray(o.meta.groups)) return toast("Це не схоже на дані цієї програми");
  const n = Object.values(o.tx).reduce((x, a) => x + (Array.isArray(a) ? a.length : 0), 0);
  openSheet("Перенести дані", '<p style="margin-top:0">У ' + esc(src) + ': ' + o.meta.accounts.length + ' ' + plural(o.meta.accounts.length, "рахунок", "рахунки", "рахунків") + ', ' + n + ' ' + plural(n, "операція", "операції", "операцій") + (o.exported ? ', збережено ' + new Date(o.exported).toLocaleDateString(LOC()) : "") + '.</p>' +
    '<button class="btn wide" id="mvRep">Замінити все цими даними</button><p class="muted" style="font-size:13px;margin:6px 4px 14px">Поточні дані на цьому пристрої зникнуть і стануть такими самими, як там. Підходить, щоб почати користуватися новою версією.</p>' +
    '<button class="btn sec wide" id="mvMerge">Додати до моїх</button><p class="muted" style="font-size:13px;margin:6px 4px 0">Нічого не видаляється: додадуться рахунки, категорії й операції, яких тут ще немає.</p>', el => {
    q(el, "#mvRep").onclick = () => loadState(o, "Дані перенесено"); q(el, "#mvMerge").onclick = () => mergeState(o, "Додано перенесені дані");
  });
}
/* ---------- Автоматична копія в GitHub (лише сайт: у Claude дані й так синхронізуються) ----------
   Один файл у «секретному» gist. Уміст зашифровано на пристрої (AES-256, ключ — з пароля), тому GitHub бачить лише набір знаків.
   Ключ доступу дозволяє тільки gists і лежить лише в цьому браузері: у резервні копії й код перенесення він не потрапляє. */
const GH_LS = "budget-gh", GH_BASE = "budget-gh-base", GH_FILE = "miy-biudzhet-kopiia.json", GH_API = (window.__expose && window.__ghApi) || "https://api.github.com", GH_IT = 600000;
const GH_NEW = "https://github.com/settings/personal-access-tokens/new?name=" + encodeURIComponent("Miy biudzhet") + "&description=" + encodeURIComponent("Encrypted budget backup") + "&expires_in=none&gists=write";
let gh = null, ghBusy = false, ghTimer = null, ghFirst = 0, ghErr = "", ghPaint = null;
const ghSave = () => { try { gh ? localStorage.setItem(GH_LS, JSON.stringify(gh)) : (localStorage.removeItem(GH_LS), localStorage.removeItem(GH_BASE)); } catch(_){} }, ghOn = () => !!(gh && gh.id && gh.k), ghOk = () => store.kind === "local" && !!(window.crypto && crypto.subtle && window.fetch);
const b64d = s => { const b = atob(String(s).replace(/\s+/g, "")), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }, rnd = n => crypto.getRandomValues(new Uint8Array(n)), fail = (code, x) => Object.assign(new Error(code), { code }, x || {});
async function ghKey(pass, salt, it){ const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]); return b64e(new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: b64d(salt), iterations: it }, k, 256))); }
const aes = k => crypto.subtle.importKey("raw", b64d(k), "AES-GCM", false, ["encrypt", "decrypt"]);
async function gzip(u8, un){ const C = un ? window.DecompressionStream : window.CompressionStream; if (!C) return null; return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new C("gzip"))).arrayBuffer()); }
async function ghSeal(o, k){ const raw = new TextEncoder().encode(JSON.stringify(o)), z = await gzip(raw).catch(() => null), iv = rnd(12); return { iv: b64e(iv), z: z ? 1 : 0, data: b64e(new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aes(k), z || raw))) }; }
async function ghUnseal(f, k){ let u; try { u = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64d(f.iv) }, await aes(k), b64d(f.data))); } catch(_){ throw fail("pass"); } if (f.z){ u = await gzip(u, true); if (!u) throw fail("old"); } return JSON.parse(new TextDecoder().decode(u)); }
async function ghApi(method, path, body, tok){
  let r; try { r = await fetch(GH_API + path, { method, cache: "no-store", headers: Object.assign({ Authorization: "Bearer " + (tok || gh.tok), Accept: "application/vnd.github+json" }, body ? { "Content-Type": "application/json" } : {}), body: body ? JSON.stringify(body) : undefined }); } catch(_){ throw fail("net"); }
  if (r.ok) return r.status === 204 ? null : r.json(); throw fail(r.status === 401 ? "tok" : r.status === 403 && r.headers.get("x-ratelimit-remaining") === "0" ? "wait" : r.status === 403 ? "perm" : r.status === 404 ? "gone" : "srv", { status: r.status });
}
const ghRev = g => ((g.history || [])[0] || {}).version || "";
async function ghRead(g){ const f = g && g.files && g.files[GH_FILE]; if (!f) throw fail("gone"); let t = f.content; if (f.truncated){ try { t = await (await fetch(f.raw_url, { cache: "no-store" })).text(); } catch(_){ throw fail("net"); } } let o; try { o = JSON.parse(t); } catch(_){ throw fail("bad"); } if (!o || o.app !== "miy-biudzhet" || !o.data) throw fail("bad"); return o; }
const ghBody = async (o, at) => JSON.stringify(Object.assign({ app: "miy-biudzhet", v: 1, info: "Зашифрована копія програми «Мій бюджет». Відкрити: ⚙ → Автоматична копія", at, kdf: "PBKDF2-SHA256", it: gh.it, salt: gh.salt }, await ghSeal(o, gh.k)));
const ghState = () => ({ meta: S.meta, tx: S.tx }), ghPut = async o => { const j = JSON.stringify(o), z = await gzip(new TextEncoder().encode(j)).catch(() => null); try { localStorage.setItem(GH_BASE, z ? "z" + b64e(z) : j); } catch(_){ try { localStorage.removeItem(GH_BASE); } catch(__){} } }, ghGet = async () => { try { const s = localStorage.getItem(GH_BASE); return !s ? null : JSON.parse(s[0] === "z" ? new TextDecoder().decode(await gzip(b64d(s.slice(1)), true)) : s); } catch(_){ return null; } };
/* Тристороннє зведення: b — спільна основа, m — тут, t — на іншому пристрої. Змінилося лише з одного боку — беремо його; з обох — новіше */
function merge3(b, m, t, mine){
  const eq = (x, y) => x === y || canon(x) === canon(y), O = x => !!x && typeof x === "object" && !Array.isArray(x), A = Array.isArray;
  if (eq(m, t) || eq(t, b)) return m; if (eq(m, b)) return t; if (m === undefined) return t; if (t === undefined) return m;
  if (O(m) && O(t)){ const r = {}, B = O(b) ? b : {}; Object.keys(m).concat(Object.keys(t).filter(k => !(k in m))).forEach(k => { const v = merge3(B[k], m[k], t[k], mine); if (v !== undefined) r[k] = v; }); return r; }
  if (A(m) && A(t) && m.concat(t).every(x => O(x) && x.id != null)){
    const ix = a => { const r = {}; (A(a) ? a : []).forEach(x => { if (x) r[x.id] = x; }); return r; }, B = ix(b), M = ix(m), T = ix(t), r = []; m.forEach(x => { const v = merge3(B[x.id], x, T[x.id], mine); if (v !== undefined) r.push(v); });
    t.forEach((x, i) => { if (M[x.id]) return; const v = merge3(B[x.id], undefined, x, mine); if (v === undefined) return; let at = r.length; for (let j = i - 1; j >= 0; j--){ const p = r.findIndex(y => y.id === t[j].id); if (p >= 0){ at = p + 1; break; } } r.splice(at, 0, v); }); return r; }
  return mine ? m : t;
}
function ghMerge(base, mine, theirs, newer){
  const o = merge3(base || {}, mine, theirs, newer), B = {}; Object.values((base || {}).tx || {}).forEach(L2 => (L2 || []).forEach(t => { B[t.id] = canon(t); })); const seen = {};
  for (const k in o.tx) (o.tx[k] || []).forEach(t => { const s = seen[t.id]; if (!s) seen[t.id] = { k, t }; else { const drop = canon(s.t) === B[t.id] || (newer ? !(mine.tx[s.k] || []).some(x => x.id === t.id) : !(theirs.tx[s.k] || []).some(x => x.id === t.id)) ? s : { k, t }; o.tx[drop.k] = o.tx[drop.k].filter(x => x !== drop.t); if (drop === s) seen[t.id] = { k, t }; } });      // дату змінили з двох боків: одна операція — один місяць
  for (const k in o.tx) if (!o.tx[k] || !o.tx[k].length) delete o.tx[k]; return o;
}
function ghTake(o){                            // стан з копії — на екран і в пам’ять браузера
  S.meta = normMeta(clone(o.meta)); S.tx = clone(o.tx || {}); for (const k in S.tx) if (!Array.isArray(S.tx[k])) delete S.tx[k];
  undoStack.length = 0; redoStack.length = 0; undoPending = null; syncCommitted(); try { localStorage.setItem(LS_KEY, JSON.stringify(ghState())); } catch(_){} paintUndo(); $("nav").hidden = false; refresh();
}
function ghTouch(){ if (!ghOn()) return; if (!gh.dirty){ gh.dirty = 1; ghSave(); } gh.ch = Date.now(); if (!ghFirst) ghFirst = Date.now(); clearTimeout(ghTimer); ghTimer = setTimeout(() => ghSync(), Date.now() - ghFirst > 90000 ? 500 : 15000); ghLine(); }
async function ghSync(force){                  // перевірити, чи немає новішого, звести зміни й зберегти свої
  if (!ghOn() || ghBusy || fatal || !S.meta) return false; if (navigator.onLine === false){ ghErr = "net"; ghLine(); return false; }
  if (!force && (sheetEl || story || arena)){ clearTimeout(ghTimer); ghTimer = setTimeout(() => ghSync(), 8000); return false; }        // не міняти дані під відкритим вікном
  ghBusy = true; clearTimeout(ghTimer); ghLine(); let took = false, skip = false;
  try {
    if (dirty.size) await flush();
    for (let turn = 0; turn < 3; turn++){
      const last = await ghApi("GET", "/gists/" + gh.id + "/commits?per_page=1"), rev = ((last || [])[0] || {}).version || "";
      if (rev && rev !== gh.rev){ if (force === "bg" && (sheetEl || story || arena)){ skip = true; break; }          // є новіше, але відкрито вікно: зведемо, коли його закриють
        const g = await ghApi("GET", "/gists/" + gh.id), f = await ghRead(g); if (f.salt !== gh.salt) throw fail("pass"); const theirs = await ghUnseal(f, gh.k), base = await ghGet(); if (dirty.size) await flush();
        if (gh.dirty && base){ ghTake(ghMerge(base, clone(ghState()), theirs, (gh.ch || 0) > Date.parse(f.at || 0))); gh.dirty = 1; } else if (!gh.dirty) ghTake(theirs); else { ghTake(ghMerge({}, clone(ghState()), theirs, (gh.ch || 0) > Date.parse(f.at || 0))); gh.dirty = 1; }
        took = true; gh.rev = ghRev(g) || rev; await ghPut(theirs); ghSave();
      }
      const base = await ghGet(), snap = clone(ghState()); if (base && canon(base) === canon(snap)){ gh.dirty = 0; break; }
      if (!gh.dirty && !took && rev) break;
      const at = new Date().toISOString(), g = await ghApi("PATCH", "/gists/" + gh.id, { files: { [GH_FILE]: { content: await ghBody(snap, at) } } }), H = g.history || [], prev = (H[1] || {}).version || "";
      const cut = gh.rev && prev && prev !== gh.rev; gh.rev = ghRev(g); gh.n = H.length; if (cut){ gh.rev = "?"; gh.dirty = 1; ghSave(); const g2 = await ghApi("GET", "/gists/" + gh.id + "/" + prev), th = await ghUnseal(await ghRead(g2), gh.k), b2 = await ghGet(); ghTake(ghMerge(b2, clone(ghState()), th, true)); gh.rev = ghRev(g); await ghPut(th); took = true; continue; }      // інший пристрій записав між перевіркою й збереженням
      await ghPut(snap); gh.dirty = canon(ghState()) === canon(snap) ? 0 : 1; if (!gh.dirty) break;
    }
    if (!skip) gh.at = Date.now(); ghErr = ""; ghFirst = 0; if (took) toast("Оновлено з іншого пристрою");
  } catch(e){ ghErr = (e && e.code) || "srv"; if (!(e && e.code)) console.warn("gh", e); if (ghErr === "net" || ghErr === "srv" || ghErr === "wait") ghTimer = setTimeout(() => ghSync(), ghErr === "wait" ? 600000 : 60000); }
  ghBusy = false; ghSave(); ghLine(); if (gh && gh.dirty && !ghErr) ghTouch(); return !ghErr;
}
const GH_MSG = { net: "Немає інтернету. Копія збережеться, щойно він з’явиться", tok: "Ключ GitHub більше не діє. Створіть новий", perm: "Ключ не має дозволу на Gists. Створіть новий за посиланням", gone: "Копію в GitHub видалено", pass: "Пароль не підходить", bad: "Файл копії пошкоджено", none: "Копії за цим ключем не видно. Відкрийте gist.github.com, торкніться «miy-biudzhet-kopiia.json» і вставте адресу сторінки в поле «Адреса копії»", srv: "GitHub зараз не відповідає. Програма спробує ще раз", wait: "GitHub просить зачекати. Програма спробує пізніше", old: "Цей браузер застарий для копії" };
const ghWhen = ts => ts ? (d => (d.toDateString() === new Date().toDateString() ? L("сьогодні") : d.toLocaleDateString(LOC(), { day: "numeric", month: "long" })) + ", " + d.toLocaleTimeString(LOC(), { hour: "2-digit", minute: "2-digit" }))(new Date(ts)) : "—";
function ghLine(){ if (store.kind === "local" && ghOn()){ const el = $("sync"); if (el) el.textContent = ghErr ? "⚠ " + L(GH_MSG[ghErr] || GH_MSG.srv) + "." : ""; } if (ghPaint) ghPaint(); }
function ghStart(){                            // під час запуску, після повернення в програму й коли з’явився інтернет
  if (!ghOk()) return; let seen = Date.now(); document.addEventListener("visibilitychange", () => { if (!ghOn()) return; if (document.visibilityState === "hidden"){ if (gh.dirty) ghSync("bg"); } else if (Date.now() - seen > 20000 || gh.dirty){ seen = Date.now(); ghSync(); } }); window.addEventListener("online", () => { if (ghOn()) ghSync(); });
  try { gh = JSON.parse(localStorage.getItem(GH_LS) || "null"); } catch(_){ gh = null; } if (!ghOn()){ gh = null; return; } ghLine(); setTimeout(() => ghSync(), 900);
}
/* Код для іншого пристрою: адреса копії та ключ доступу, зашифрований тим самим паролем */
const ghCode = async () => "MBK1:" + b64e(new TextEncoder().encode(JSON.stringify(Object.assign({ id: gh.id, salt: gh.salt, it: gh.it }, await ghSeal({ tok: gh.tok }, gh.k)))));
async function ghConnect(key, pass, ask, adr){      // ключ GitHub або код з іншого пристрою → знайти копію чи створити нову
  key = key.trim(); let id = "", tok = key, head = null; if (!crypto.subtle) throw fail("old");
  if (/^MBK1:/.test(key)){ let c; try { c = JSON.parse(new TextDecoder().decode(b64d(key.slice(5)))); } catch(_){ throw fail("code"); } const k = await ghKey(pass, c.salt, c.it); tok = (await ghUnseal(c, k)).tok; id = c.id; head = { salt: c.salt, it: c.it, k }; }
  else if (!/^(github_pat_|gh[a-z]_)[A-Za-z0-9_]{20,}$/.test(key)) throw fail("key");
  if (!id && adr){ const m = adr.match(/[0-9a-f]{20,40}/i); if (!m) throw fail("adr"); id = m[0]; }
  if (!id) for (let p = 1; p <= 5 && !id; p++){ const L2 = await ghApi("GET", "/gists?per_page=100&page=" + p, null, tok); const g = L2.find(x => x.files && x.files[GH_FILE]); if (g) id = g.id; if (L2.length < 100) break; }
  if (id){                                     // копія вже є
    const g = await ghApi("GET", "/gists/" + id, null, tok), f = await ghRead(g), k = head && head.salt === f.salt ? head.k : await ghKey(pass, f.salt, f.it), theirs = await ghUnseal(f, k), n = allTx().length, use = n ? await ask(theirs, f) : "copy"; if (!use) return false;
    gh = { id, tok, salt: f.salt, it: f.it, k, rev: ghRev(g), dirty: 0, at: Date.now(), ch: Date.now() }; await ghPut(theirs); if (use === "copy") ghTake(theirs); else gh.dirty = 1; ghSave(); if (gh.dirty) await ghSync(true); return true;
  }
  if (!S.meta || !allTx().length) throw fail("none");
  const salt = b64e(rnd(16)), k = await ghKey(pass, salt, GH_IT); gh = { id: "", tok, salt, it: GH_IT, k, rev: "", dirty: 0 };
  try { const snap = clone(ghState()), g = await ghApi("POST", "/gists", { description: "Мій бюджет: зашифрована копія", public: false, files: { [GH_FILE]: { content: await ghBody(snap, new Date().toISOString()) } } }); gh.id = g.id; gh.rev = ghRev(g) || (((await ghApi("GET", "/gists/" + g.id + "/commits?per_page=1")) || [])[0] || {}).version || ""; gh.at = Date.now(); await ghPut(snap); ghSave(); return true; }
  catch(e){ gh = null; ghSave(); throw e; }
}
async function ghPass(pass){ gh.salt = b64e(rnd(16)); gh.it = GH_IT; gh.k = await ghKey(pass, gh.salt, gh.it); gh.dirty = 1; try { localStorage.removeItem(GH_BASE); } catch(_){} ghSave(); const last = await ghApi("GET", "/gists/" + gh.id + "/commits?per_page=1"); gh.rev = (last[0] || {}).version || gh.rev; return ghSync(true); }
const txCount = o => Object.values(o.tx || {}).reduce((s, a) => s + (Array.isArray(a) ? a.length : 0), 0);
function ghSheet(){
  if (ghOn()) return ghHome(); const E = { key: L("Це не схоже на ключ GitHub: він починається з github_pat_"), code: L("Код неповний. Скопіюйте його ще раз"), pass: L("Пароль не підходить до цієї копії"), adr: L("В адресі копії бракує її номера. Скопіюйте адресу сторінки ще раз") };
  openSheet("Автоматична копія", '<p style="margin-top:0">Дані сайту лежать лише в цьому браузері. Увімкніть копію, і після кожної зміни вона сама збережеться у вашому GitHub. Звідти дані відкриються й на іншому пристрої.</p><form id="ghF" autocomplete="on"><div class="card gh-s"><b>1. Ключ</b><p>На сторінці GitHub усе вже вибрано. Прокрутіть униз, натисніть «Generate token», підтвердьте й скопіюйте ключ.</p><a class="btn sec wide" href="' + GH_NEW + '" target="_blank" rel="noopener">Створити ключ у GitHub</a><div class="f" style="margin:10px 0 0"><label for="ghK">Ключ або код з іншого пристрою</label><input type="text" id="ghK" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="github_pat_…"></div><div class="f" id="ghAB" style="margin:10px 0 0" hidden><label for="ghA">Адреса копії</label><input type="text" id="ghA" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="gist.github.com/…"></div></div>' +
    '<div class="card gh-s"><b>2. Пароль копії</b><p>Ним зашифровано дані, навіть GitHub їх не прочитає. Забудете пароль — на новому пристрої копію не відкрити. Якщо копія вже є, введіть її пароль.</p><input type="text" name="username" autocomplete="username" value="Мій бюджет" readonly tabindex="-1" aria-hidden="true" class="gh-u"><div class="f" style="margin:0"><input type="password" id="ghP" class="gh-p" name="password" autocomplete="new-password" placeholder="щонайменше 8 знаків" aria-label="Пароль копії"></div><label class="gh-v"><input type="checkbox" class="tg" id="ghV"><span>Показати пароль</span></label></div><p class="neg gh-e" id="ghE" role="alert" hidden></p><button type="submit" class="btn wide" id="ghGo">Увімкнути копію</button></form>', el => {
    const err = s => { const e = q(el, "#ghE"); e.textContent = s || ""; e.hidden = !s; }, go = q(el, "#ghGo"); q(el, "#ghV").onchange = e => { q(el, "#ghP").type = e.target.checked ? "text" : "password"; };
    q(el, "#ghF").onsubmit = async e => { e.preventDefault(); const k = q(el, "#ghK").value, p = q(el, "#ghP").value; err(""); if (!k.trim()) return err(L("Вставте ключ")); if (p.length < 8) return err(L("Пароль закороткий: щонайменше 8 знаків")); go.disabled = true; go.textContent = L("Підключаю…");
      try { const okc = await ghConnect(k, p, (o, f) => ghAsk(o, f), q(el, "#ghA").value.trim()); if (okc === false) return; haptic(); setSync("ok"); ghHome(); toast("Копію ввімкнено"); } catch(x){ if (!(x && x.code)) console.warn("gh", x); if (!el.isConnected) return toast(E[x && x.code] || L(GH_MSG[x && x.code] || GH_MSG.srv)); go.disabled = false; go.textContent = L("Увімкнути копію"); if (x && x.code === "none") q(el, "#ghAB").hidden = false; err(E[x && x.code] || L(GH_MSG[x && x.code] || GH_MSG.srv)); } };
  });
}
function ghAsk(o, f){                          // на пристрої вже є дані й у копії теж: що залишити
  return new Promise(done => { let v = ""; const n = txCount(o), here = allTx().length; openSheet("Копія вже є", '<p style="margin-top:0">' + LT("У копії {a}, збережено {d}. На цьому пристрої {b}.", { a: nOp1(n), b: nOp1(here), d: ghWhen(Date.parse(f.at)) }) + '</p><button type="button" class="btn wide" id="gaC">Взяти дані з копії</button><p class="muted gh-n">Дані на цьому пристрої стануть такими, як у копії.</p><button type="button" class="btn sec wide" id="gaH">Залишити дані цього пристрою</button><p class="muted gh-n">Вони замінять копію. Попередня версія лишиться в «Старих версіях».</p>', el => { q(el, "#gaC").onclick = () => { v = "copy"; done(v); }; q(el, "#gaH").onclick = () => { v = "here"; done(v); }; const w = setInterval(() => { if (!el.isConnected){ clearInterval(w); if (!v) done(""); } }, 300); }); });
}
function ghHome(){
  openSheet("Автоматична копія", '<div class="card gh-h"><span id="ghI">✓</span><b id="ghT"></b><small id="ghS"></small></div><div class="card lst">' +
    ghLi("ghNow", IC.up, "Зберегти зараз", "") + ghLi("ghOld", IC.clock, "Старі версії", "Повернути дані на будь-який день") + ghLi("ghDev", IC.swap, "Підключити інший пристрій", "Наприклад, комп’ютер") + ghLi("ghPw", IC.lock, "Змінити пароль", "") + '</div><div class="card lst">' + ghLi("ghOff", IC.trash, "Вимкнути копію", "", "danger") + '</div><p class="st-foot">Копія зберігається сама за кілька секунд після змін. Якщо змінити дані на двох пристроях, програма зведе їх разом.</p>', el => {
    const paint = () => { if (!el.isConnected){ ghPaint = null; return; } if (!ghOn()) return; q(el, "#ghI").textContent = ghErr ? "⚠" : ghBusy ? "↻" : "✓"; el.querySelector(".gh-h").classList.toggle("bad", !!ghErr); q(el, "#ghT").textContent = ghErr ? L(GH_MSG[ghErr] || GH_MSG.srv) : ghBusy ? L("Зберігаю…") : gh.dirty ? L("Є незбережені зміни") : L("Усе збережено"); q(el, "#ghS").textContent = L("Остання копія:") + " " + ghWhen(gh.at); }; ghPaint = paint; paint();
    q(el, "#ghNow").onclick = async () => { if (ghErr === "tok" || ghErr === "perm") return ghRekey(); gh.dirty = gh.dirty || 0; const r = await ghSync(true); if (r) toast("Копію збережено"); };
    q(el, "#ghOld").onclick = ghVersions; q(el, "#ghDev").onclick = ghDevice; q(el, "#ghPw").onclick = () => ghNewPass();
    q(el, "#ghOff").onclick = () => openSheet("Вимкнути копію", '<p style="margin-top:0">Програма перестане зберігати копію на цьому пристрої. Дані тут залишаться.</p><button type="button" class="btn wide" id="goK">Вимкнути, файл у GitHub лишити</button><button type="button" class="btn danger wide" id="goD" style="margin-top:8px">Вимкнути й видалити файл із GitHub</button>', e2 => { const off = () => { clearTimeout(ghTimer); gh = null; ghErr = ""; ghSave(); setSync("ok"); closeSheet(); refresh(); toast("Копію вимкнено"); }; q(e2, "#goK").onclick = off; q(e2, "#goD").onclick = async () => { try { await ghApi("DELETE", "/gists/" + gh.id); } catch(e){ if (e.code !== "gone") return toast(GH_MSG[e.code] || GH_MSG.srv); } off(); }; });
  });
}
const ghLi = (id, ic, t, s, cls) => '<button type="button" class="li' + (cls ? " " + cls : "") + '" id="' + id + '"><i>' + ic + '</i><span class="t">' + t + (s ? "<small>" + s + "</small>" : "") + '</span>' + (cls ? "" : '<span class="chev">' + IC.chev + '</span>') + '</button>';
function ghRekey(){                            // ключ відкликано чи прострочено — новий ключ, та сама копія
  openSheet("Новий ключ GitHub", '<p style="margin-top:0">Створіть новий ключ тією самою кнопкою і вставте його. Копія й пароль лишаються ті самі.</p><a class="btn sec wide" href="' + GH_NEW + '" target="_blank" rel="noopener">Створити ключ у GitHub</a><div class="f" style="margin-top:12px"><input type="text" id="ghK2" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="github_pat_…" aria-label="Ключ GitHub"></div><button type="button" class="btn wide" id="ghK3">Зберегти</button>', el => { q(el, "#ghK3").onclick = async () => { const k = q(el, "#ghK2").value.trim(); if (!/^(github_pat_|gh[a-z]_)[A-Za-z0-9_]{20,}$/.test(k)) return toast("Це не схоже на ключ GitHub: він починається з github_pat_"); const was = gh.tok; gh.tok = k; gh.dirty = 1; const r = await ghSync(true); if (!r && (ghErr === "tok" || ghErr === "perm")){ gh.tok = was; ghSave(); return toast(GH_MSG[ghErr]); } ghSave(); ghHome(); }; });
}
function ghNewPass(){
  openSheet("Змінити пароль", '<form id="gpF"><p style="margin-top:0">Новий пароль знадобиться на всіх пристроях: інші доведеться підключити ще раз.</p><input type="text" name="username" autocomplete="username" value="Мій бюджет" readonly tabindex="-1" aria-hidden="true" class="gh-u"><div class="f"><input type="password" id="gpP" class="gh-p" name="password" autocomplete="new-password" placeholder="щонайменше 8 знаків" aria-label="Новий пароль"></div><label class="gh-v"><input type="checkbox" class="tg" id="gpV"><span>Показати пароль</span></label><button type="submit" class="btn wide" id="gpG">Змінити пароль</button></form>', el => { q(el, "#gpV").onchange = e => { q(el, "#gpP").type = e.target.checked ? "text" : "password"; };
    q(el, "#gpF").onsubmit = async e => { e.preventDefault(); const p = q(el, "#gpP").value; if (p.length < 8) return toast("Пароль закороткий: щонайменше 8 знаків"); q(el, "#gpG").disabled = true; const old = Object.assign({}, gh); let r = false; try { r = await ghPass(p); } catch(x){ ghErr = x.code || "srv"; } if (!r){ gh = old; ghSave(); q(el, "#gpG").disabled = false; return toast(GH_MSG[ghErr] || GH_MSG.srv); } ghHome(); toast("Пароль змінено"); }; });
}
async function ghDevice(){
  const code = await ghCode(); openSheet("Інший пристрій", '<ol class="gh-o"><li>' + LT("Скопіюйте код і надішліть собі: AirDrop, «Нотатки» або спільний буфер Apple.", {}) + '</li><li>' + LT("Відкрийте там {u} → ⚙ → «Автоматична копія».", { u: '<b data-noi18n>' + esc((/^https?:/.test(location.protocol) ? location.host + location.pathname : "сайт програми").replace(/index\.html$/, "")) + '</b>' }) + '</li><li>' + L("Вставте код і введіть пароль копії.") + '</li></ol><button type="button" class="btn wide" id="gdC">Скопіювати код</button><p class="muted gh-n">Без пароля код нічого не відкриває.</p>', el => { q(el, "#gdC").onclick = () => copyText(code).then(ok => toast(ok ? "Код скопійовано" : "Не вдалося скопіювати")); });
}
async function ghVersions(){                   // остання версія кожного дня
  openSheet("Старі версії", '<p class="muted" style="margin-top:0">Завантажую…</p>'); const box = sheetEl.querySelector(".sheet"); let L2 = [];
  try { for (let p = 1; p <= 3; p++){ const a = await ghApi("GET", "/gists/" + gh.id + "/commits?per_page=100&page=" + p); L2 = L2.concat(a); if (a.length < 100) break; } } catch(e){ if (box.isConnected) box.querySelector("p").textContent = L(GH_MSG[e.code] || GH_MSG.srv) + "."; return; }
  if (!box.isConnected) return; const by = {}, D = []; L2.forEach((v, i) => { const d = dstr(new Date(v.committed_at)); if (!by[d]){ by[d] = 1; D.push({ d, v, now: !i }); } });
  box.querySelector("p").outerHTML = '<p class="muted" style="margin-top:0">Остання версія кожного дня. Поточні дані можна буде повернути кнопкою ↩︎.</p><div class="card lst">' + D.slice(0, 60).map((x, i) => '<button type="button" class="li" data-v="' + i + '"><i>' + IC.clock + '</i><span class="t" data-noi18n>' + dayLabel(x.d) + '<small>' + new Date(x.v.committed_at).toLocaleTimeString(LOC(), { hour: "2-digit", minute: "2-digit" }) + (x.now ? " · " + L("поточна") : "") + '</small></span><span class="chev">' + IC.chev + '</span></button>').join("") + '</div>';
  box.querySelectorAll("[data-v]").forEach(b => b.onclick = async () => { const x = D[+b.dataset.v]; b.disabled = true; try { const f = await ghRead(await ghApi("GET", "/gists/" + gh.id + "/" + x.v.version)); if (f.salt !== gh.salt){ b.disabled = false; return toast("Цю версію зашифровано старим паролем"); } const o = await ghUnseal(f, gh.k); confirmSheet(LT("Повернути дані на {d}? Там {n}, зараз {m}.", { d: dayLabel(x.d).split(",")[0], n: nOp1(txCount(o)), m: nOp1(allTx().length) }), "Повернути", () => loadState(o, LT("Відновлено стан на {d}", { d: dayLabel(x.d).split(",")[0] }))); } catch(e){ b.disabled = false; toast(GH_MSG[e.code] || GH_MSG.srv); } });
}
function moveSheet(){
  const here = store.kind === "db" ? "у Claude" : NATIVE ? "у програмі" : "на сайті";
  openSheet("Перенести дані", '<p class="muted" style="margin:0 0 12px;font-size:14px">Сайт і версія в Claude зберігають дані окремо. Скопіюйте все тут і вставте там — або навпаки. Ви зараз ' + here + '.</p>' +
    '<h3 class="lh" style="margin-top:4px">Звідси</h3><div class="card lst"><button type="button" class="li" id="mvCopy"><i>' + IC.down + '</i><span class="t">Скопіювати всі дані<small>Код потрапить у буфер обміну — вставте його в іншій версії</small></span></button>' +
    '<button type="button" class="li" id="mvFile"><i>' + IC.file + '</i><span class="t">Зберегти файлом<small>AirDrop, «Файли», пошта</small></span></button></div>' +
    '<textarea id="mvOut" class="mv-ta" readonly hidden aria-label="Код з даними"></textarea>' +
    '<h3 class="lh">Сюди</h3><textarea id="mvIn" class="mv-ta" placeholder="Вставте сюди скопійований код" aria-label="Вставте код з даними"></textarea>' +
    '<button class="btn wide" id="mvGo" disabled>Далі</button>' +
    '<label class="btn sec wide mv-file">Відкрити файл<input type="file" id="mvIf" accept="application/json,.json" hidden></label>', el => {
    q(el, "#mvCopy").onclick = async () => {
      const code = await packData(), okc = await copyText(code), out = q(el, "#mvOut");
      if (okc) toast("Скопійовано (" + Math.round(code.length / 1024) + " КБ). Відкрийте іншу версію → ⚙ → «Перенести дані» → вставте");
      else { out.hidden = false; out.value = code; out.focus(); out.select(); toast("Виділено — натисніть «Копіювати»"); }
    };
    q(el, "#mvFile").onclick = exportBackup;
    const inp = q(el, "#mvIn"), go = q(el, "#mvGo");
    inp.addEventListener("input", () => { go.disabled = inp.value.trim().length < 20; });
    go.onclick = async () => { let o; try { o = await unpackData(inp.value); } catch(e){ return toast(e && e.message === "old" ? "Цей браузер застарий для стисненого коду — збережіть дані файлом" : "Код неповний або пошкоджений — скопіюйте ще раз"); } askImport(o, "коді"); };
    q(el, "#mvIf").onchange = async e => { const f = e.target.files[0]; if (!f) return; try { askImport(JSON.parse(await f.text()), "файлі «" + f.name + "»"); } catch(_){ toast("Файл не схожий на резервну копію цього застосунку"); } };
  });
}
/* ---------- Шаблони швидкого додавання ---------- */
const tplName = x => x.name || x.payee || ((catById(x.cat) || {}).name) || "Шаблон";
function addTpl(t){                       // 1 — додано, 0 — такий уже є, -1 — забагато
  const L = S.meta.tpl = S.meta.tpl || [], kind = t.amt > 0 ? "in" : "out", amt = Math.abs(t.amt), cat = t.cat && t.cat !== "split" ? t.cat : "";
  if (L.some(x => x.kind === kind && x.amt === amt && (x.payee || "") === (t.payee || "") && (x.cat || "") === cat)) return 0;
  if (L.length >= 12) return -1;
  L.push({ id: rid(), kind, amt, payee: t.payee || "", cat, acc: t.acc }); markDirty("meta"); note("Шаблон: " + tplName(L[L.length - 1]) + " " + eur(amt));
  return 1;
}
function addFromTpl(x){                   // одразу записати транзакцію з шаблону (сьогодні), з кнопкою «Скасувати»
  const open = S.meta.accounts.filter(a => !a.closed), acc = x.acc && accById(x.acc) && !accById(x.acc).closed ? x.acc : (open.find(a => !debtAcc(a.id)) || open[0] || {}).id;
  if (!acc){ toast("Спочатку додайте рахунок"); return; }
  const cat = x.cat && (catById(x.cat) || x.cat === "rta") ? x.cat : null;
  const n = { id: rid(), ts: Date.now(), date: todayStr(), amt: x.kind === "in" ? x.amt : -x.amt, acc, cat, payee: x.payee || "", memo: "" };
  putTx(n); note("Додано з шаблону: " + tplName(x) + " " + eur(x.amt)); haptic(); closeSheet(); refresh(); toast("Додано: " + tplName(x) + " " + eur(x.amt));
}
function tplSuggest(){                    // часті покупки з однаковою сумою (3+ рази за 4 місяці), яких ще немає в шаблонах
  const since = addDays(todayStr(), -120), by = {};
  for (const t of allTx()){ if (t.to || t.sys || t.split || !t.payee || !t.cat || t.amt >= 0 || !catById(t.cat) || catById(t.cat).pay || t.date < since || t.date > todayStr()) continue; const k = t.payee + "|" + t.amt + "|" + t.cat; (by[k] = by[k] || { t, n:0 }).n++; }
  const have = new Set((S.meta.tpl || []).map(x => x.payee + "|" + (x.kind === "in" ? x.amt : -x.amt) + "|" + x.cat));
  return Object.keys(by).filter(k => by[k].n >= 3 && !have.has(k)).sort((a, b) => by[b].n - by[a].n).slice(0, 5).map(k => by[k]);
}
function tplSheet(){
  const L = S.meta.tpl || [], sug = tplSuggest();
  const row = (x, i) => '<div class="row-i" style="cursor:default">' + avatar(x.cat && catById(x.cat) ? catIcon(catById(x.cat)) : "⭐", x.cat ? hue(x.cat) : "#8b92a1") +
    '<div class="m"><div class="t">' + esc(tplName(x)) + '</div><div class="st">' + (x.kind === "in" ? "Дохід" : "Витрата") + (x.cat && catById(x.cat) ? " · " + esc(catById(x.cat).name) : "") + (x.acc && accById(x.acc) ? " · " + esc(accById(x.acc).name) : "") + '</div></div>' +
    '<div class="r"><div class="v num">' + eur(x.amt) + '</div></div><button type="button" class="mini" data-tdel="' + i + '" aria-label="Видалити шаблон">×</button></div>';
  openSheet("Шаблони", (L.length ? '<div class="list">' + L.map(row).join("") + '</div>' : '<p class="muted" style="margin-top:0">Шаблонів ще немає.</p>') +
    '<div class="card" style="margin-top:12px;font-size:14px"><b>Як користуватися</b><br>• Утримуйте ＋ унизу — з’явиться список шаблонів, один дотик записує покупку на сьогодні.<br>• У новій транзакції шаблони стоять під сумою.<br>• Новий шаблон: відкрийте будь-яку транзакцію → «⭐ Зберегти як шаблон», або позначте «☆ Зберегти також як шаблон» під час додавання.</div>' +
    (sug.length ? '<h3 class="lh" style="margin-top:18px">Часто купуєте</h3><div class="list">' + sug.map((o, i) => '<div class="row-i" data-tsug="' + i + '">' + avatar(catIcon(catById(o.t.cat)), hue(o.t.cat)) + '<div class="m"><div class="t">' + esc(o.t.payee) + '</div><div class="st">' + o.n + " " + plural(o.n, "раз", "рази", "разів") + ' за 4 місяці</div></div><div class="r"><div class="v num">' + eur(Math.abs(o.t.amt)) + '</div></div><span class="chip">＋</span></div>').join("") + '</div>' : ""), el => {
    el.querySelectorAll("[data-tdel]").forEach(b => b.onclick = () => { const x = L[+b.dataset.tdel]; S.meta.tpl = L.filter(y => y !== x); markDirty("meta"); note("Видалено шаблон: " + tplName(x)); tplSheet(); toast("Шаблон видалено"); });
    el.querySelectorAll("[data-tsug]").forEach(r => r.onclick = () => { const r1 = addTpl(sug[+r.dataset.tsug].t); tplSheet(); toast(r1 === 1 ? "Шаблон додано" : r1 === 0 ? "Такий шаблон уже є" : "Шаблонів уже 12"); });
  });
}
function tplMenu(){                       // утримання ＋: шаблони одним дотиком
  const L = (S.meta.tpl || []).filter(x => x.amt > 0);
  if (!L.length) return tplSheet();
  openSheet("Швидко додати", '<p class="muted" style="margin:0 0 10px;font-size:13.5px">Запишеться на сьогодні. Скасувати можна кнопкою в сповіщенні.</p><div class="list">' +
    L.map((x, i) => '<button type="button" class="row-i tpl-i" data-ti="' + i + '">' + avatar(x.cat && catById(x.cat) ? catIcon(catById(x.cat)) : "⭐", x.cat ? hue(x.cat) : "#8b92a1") + '<span class="m"><span class="t">' + esc(tplName(x)) + '</span>' + (x.cat && catById(x.cat) ? '<span class="st">' + esc(catById(x.cat).name) + '</span>' : "") + '</span><span class="r"><span class="v num' + (x.kind === "in" ? " pos" : "") + '">' + (x.kind === "in" ? "+" : "−") + eur(x.amt) + '</span></span></button>').join("") +
    '</div><button class="btn sec wide" id="tmLine" style="margin-top:12px">✨ Одним рядком</button><button class="btn sec wide" id="tmNew" style="margin-top:8px">＋ Нова транзакція</button><button type="button" class="linkbtn" id="tmEdit" style="display:block;margin:10px auto 0">Керувати шаблонами</button>', el => {
    el.querySelectorAll("[data-ti]").forEach(b => b.onclick = () => addFromTpl(L[+b.dataset.ti]));
    q(el,"#tmNew").onclick = () => { closeSheet(); txSheet(null); }; q(el,"#tmLine").onclick = () => quickSheet();
    q(el,"#tmEdit").onclick = tplSheet;
  });
}
/* ---------- Категорія за звичною сумою: та сама сума 2+ рази й майже завжди в одній категорії ---------- */
function amtCat(a, date){
  if (!(a >= 100)) return null;
  const since = addDays(todayStr(), -400), day = +String(date || todayStr()).slice(8, 10), cnt = {}, w = {}; let n = 0;
  for (const x of allTx()){
    if (x.to || x.sys || x.split || x.amt !== -a || !x.cat || x.cat === "rta" || x.date < since) continue;
    const c = catById(x.cat); if (!c || c.pay || c.hidden) continue;
    n++; cnt[x.cat] = (cnt[x.cat] || 0) + 1; w[x.cat] = (w[x.cat] || 0) + 1 + (Math.abs(+x.date.slice(8, 10) - day) <= 3 ? .5 : 0);
  }
  const best = Object.keys(w).sort((p, q2) => w[q2] - w[p])[0];
  return best && cnt[best] >= 2 && cnt[best] / n >= .75 ? best : null;
}
/* ---------- Швидке додавання з iPhone (Команди, Siri): ?add&amt=3,20&payee=Кафе&cat=Кафе&save=1 або ?tpl=Кава&save=1 ---------- */
function urlAdd(){
  let qs; try { qs = new URLSearchParams(location.search); } catch(_){ return; }
  if (!qs.has("add") && !qs.has("tpl") && !qs.has("say")) return;
  try { history.replaceState(null, "", location.pathname + location.hash); } catch(_){}
  if (!S.meta) return;
  const low = v => String(v || "").trim().toLowerCase(), save = qs.get("save") === "1";
  if (qs.has("say")){ const s = qs.get("say").slice(0, 2000); if (save){ const P = parseQuick(s).items; if (P.length && P.every(x => !x.need && (x.kind === "xfer" || x.cat))){ quickSave(P); refresh(); return toast(L("Додано:") + " " + (P.length > 1 ? nOp1(P.length) : quickLabel(P[0]))); } } return quickSheet(s); }
  if (qs.has("tpl")){
    const x = (S.meta.tpl || []).find(y => y.id === qs.get("tpl") || low(tplName(y)) === low(qs.get("tpl")));
    if (!x){ toast("Шаблон «" + qs.get("tpl") + "» не знайдено"); return; }
    if (save) return addFromTpl(x);
    return txSheet(null, { kind: x.kind, amt: x.kind === "in" ? x.amt : -x.amt, acc: x.acc, cat: x.cat, payee: x.payee });
  }
  const kind = qs.get("kind") === "in" ? "in" : "out", raw = qs.get("amt") ? parseAmt(qs.get("amt")) : 0, amt = raw > 0 ? raw : 0;
  const cq = low(qs.get("cat")), aq = low(qs.get("acc"));
  const cat = cq ? (allCats().find(c => c.id === qs.get("cat") || low(c.name) === cq) || allCats().find(c => low(c.name).includes(cq)) || {}).id : "";
  const acc = aq ? (S.meta.accounts.find(a => !a.closed && (a.id === qs.get("acc") || low(a.name) === aq)) || {}).id : "";
  const x = { kind, amt, payee: (qs.get("payee") || "").slice(0, 60), cat: cat || (qs.get("payee") ? S.meta.payeeCat[qs.get("payee")] || "" : ""), acc };
  if (save && amt) return addFromTpl(Object.assign({ name: x.payee || ((catById(x.cat) || {}).name) || "Витрата" }, x));
  txSheet(null, { kind, amt: kind === "in" ? amt : -amt, acc: acc || undefined, cat: x.cat || "", payee: x.payee, memo: (qs.get("memo") || "").slice(0, 120) });
}
function shortcutSheet(){
  const web = store.kind === "local" && !NATIVE && /^https?:/.test(location.protocol), base = location.origin + location.pathname, TL = (S.meta.tpl || []).filter(x => x.amt > 0);
  const lnk = (label, url) => '<div class="sc-l"><div class="sc-t">' + esc(label) + '</div><div class="sc-u"><code>' + esc((() => { try { return decodeURI(url); } catch(_){ return url; } })()) + '</code><button type="button" class="btn sec small" data-copy="' + esc(url) + '">Копіювати</button></div></div>';
  const standalone = navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  openSheet("Швидке додавання з iPhone", (web ? '' : '<div class="warnbox" style="margin:0 0 12px">Посилання працюють лише у версії-сайті (GitHub Pages). Тут, у Claude, швидше утримувати ＋ унизу — з’являться шаблони.</div>') +
    '<div class="card" style="font-size:14px"><b>Як зробити кнопку або команду Siri</b><ol style="margin:8px 0 0 18px;padding:0"><li>Відкрийте програму «Команди» → ＋.</li><li>«Додати дію» → «Відкрити URL».</li><li>Вставте одне з посилань нижче.</li><li>Назвіть команду, напр. «Кава». Тепер можна сказати Siri «Кава» або додати команду на початковий екран чи у віджет.</li></ol></div>' +
    (standalone ? '<p class="muted" style="font-size:13px">Увага: посилання відкривається в Safari. Програма з початкового екрана зберігає дані окремо від Safari, тому команда працюватиме, якщо ви користуєтеся бюджетом саме в Safari. Інакше — утримуйте ＋ у програмі.</p>' : '') +
    '<h3 class="lh">Посилання</h3>' + lnk("Нова витрата (відкриє форму)", base + "?add") +
    lnk("Витрата з сумою, напр. 3,20 € у «Кафе»", base + "?add&amt=3" + DEC() + "20&payee=" + encodeURIComponent(L("Кафе"))) +
    lnk("Продиктувати одним рядком: перед «Відкрити URL» додайте дію «Диктувати текст» і вставте її результат у кінець", base + "?say=") +
    TL.map(x => lnk("⭐ " + tplName(x) + " " + eur(x.amt) + " — записати одразу", base + "?tpl=" + encodeURIComponent(tplName(x)) + "&save=1")).join("") +
    '<p class="muted" style="font-size:12.5px;margin-top:10px">Параметри: amt — сума, payee — одержувач, cat — категорія, acc — рахунок, kind=in — дохід, save=1 — записати без форми.</p>', el => {
    el.querySelectorAll("[data-copy]").forEach(b => b.onclick = () => copyText(b.dataset.copy).then(ok => toast(ok ? "Скопійовано" : "Виділіть посилання й скопіюйте вручну")));
  });
}
async function copyText(txt){
  try { await navigator.clipboard.writeText(txt); return true; } catch(_){}
  try { const ta = document.createElement("textarea"); ta.value = txt; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0"; document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, txt.length); const ok = document.execCommand("copy"); ta.remove(); return ok; } catch(_){ return false; }
}
/* Вібровідгук: Android — vibrate; iPhone (Safari 18+) — перемикач-«switch», клік по якому дає легкий відгук */
const haptic = (() => { let lab = null;
  return () => {
    try { if (NATIVE && window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Haptics){ Capacitor.Plugins.Haptics.impact({ style:"LIGHT" }); return; } } catch(_){}
    try { if (navigator.vibrate && navigator.vibrate(8)) return; } catch(_){}
    try { if (!/iPhone|iPad|iPod/.test(navigator.userAgent)) return;
      if (!lab){ lab = document.createElement("label"); lab.setAttribute("aria-hidden", "true"); lab.style.cssText = "position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none";
        const i = document.createElement("input"); i.type = "checkbox"; i.setAttribute("switch", ""); i.tabIndex = -1; lab.appendChild(i); document.body.appendChild(lab); }
      lab.click(); } catch(_){}
  }; })();
/* ---------- Свайпи: рядок вліво/вправо — дії, місяць — свайпом по заголовку, аркуш — донизу, щоб закрити ---------- */
function copyTx(o){ txSheet(null, { kind: o.to ? "xfer" : o.amt > 0 ? "in" : "out", amt:o.amt, acc:o.acc, to:o.to, cat:o.cat || "", payee:o.payee || "", memo:o.memo || "", date: todayStr() }); }
function swActs(act, id){
  const toTx = fn => () => { txClear(); fn(); S.tab = "tx"; S.txLimit = 60; window.scrollTo(0, 0); refresh(); };
  if (act === "editTx"){
    const f = findTx(id); if (!f || f.t.sys) return null; const t = f.t;
    return { L: { cls:"acc", ic:"⧉", lab:"Повторити", fn: () => copyTx(t) },
             R: { cls:"del", ic:"🗑", lab:"Видалити", kill:true, fn: () => { delTx(t.id); note("Видалено: " + (t.to ? "переказ" : t.payee || (catById(t.cat)||{}).name || "транзакцію") + " " + eur(Math.abs(t.amt))); refresh(); toast("Видалено"); } } };
  }
  if (act === "openCat"){
    const c = catById(id); if (!c) return null;
    return { L: c.pay ? null : { cls:"ok", ic:"＋", lab:"Витрата", fn: () => txSheet(null, { kind:"out", cat:id }) },
             R: { cls:"gray", ic:"☰", lab: c.pay ? "Платежі" : "Транзакції", fn: toTx(() => { if (c.pay){ S.accFilter = c.pay; S.catFilter = ""; } else { S.catFilter = id; S.accFilter = ""; } }) } };
  }
  if (act === "openArch"){
    const a = accById(id); if (!a) return null;
    return { L: { cls:"ok", ic:"↩", lab:"Відновити", fn: () => restoreAcc(id) }, R: { cls:"del", ic:"🗑", lab:"Видалити", fn: () => deleteAcc(id) } };
  }
  if (act === "openAcc" || act === "openDebt"){
    const a = accById(id); if (!a) return null;
    if (act === "openDebt" && !accBalance(id, true)) return { L: { cls:"ok", ic:"🗄", lab:"В архів", fn: () => archiveAcc(id) }, R: { cls:"gray", ic:"☰", lab:"Операції", fn: toTx(() => { S.accFilter = id; S.catFilter = ""; }) } };
    return { L: act === "openAcc" && !a.closed ? { cls:"ok", ic:"＋", lab:"Витрата", fn: () => txSheet(null, { kind:"out", acc:id }) } : null,
             R: { cls:"gray", ic:"☰", lab:"Операції", fn: toTx(() => { S.accFilter = id; S.catFilter = ""; }) } };
  }
  return null;
}
function swZone(z){            // горизонтальний свайп по заголовку місяця: вліво — наступний, вправо — попередній
  if (z.matches(".hero") && S.tab === "budget" && z.querySelector(".mpill")) return d => goMonth(d);
  if ((z.matches(".fl") || z.matches(".rp-per")) && S.tab === "rep") return d => { S.month = addMonth(S.month, d * (REP_N[S.repP] || 1)); refresh(); };
  if (z.matches(".tx-pnav") && S.tab === "tx") return S.txView === "mon" ? d => { S.txY = String(+(S.txY || todayStr().slice(0, 4)) + d); renderTx(); } : d => { S.txM = addMonth(S.txM || curMonth(), d); S.txLimit = 60; renderTx(); };
  return null;
}
const SW = (() => {
  const W = 84, EASE = "cubic-bezier(.2,.8,.2,1)";
  let g = null, openW = null, swallow = 0;
  const buzz = () => haptic();
  const rowOf = w => w.querySelector(":scope > .row-i");
  function setX(w, x){
    w.x = x; rowOf(w).style.transform = x ? "translateX(" + x + "px)" : "";
    if (w.bL) w.bL.style.width = Math.max(0, x) + "px";
    if (w.bR) w.bR.style.width = Math.max(0, -x) + "px";
    const full = Math.abs(x) > w.offsetWidth * .55; [w.bL, w.bR].forEach(b => b && b.classList.toggle("full", full)); return full;
  }
  function anim(w, x, after){
    const els = [rowOf(w), w.bL, w.bR].filter(Boolean);
    els.forEach(el => { el.style.transition = (el === els[0] ? "transform" : "width") + " .26s " + EASE; });
    setX(w, x); setTimeout(() => { els.forEach(el => { el.style.transition = ""; }); if (after) after(); }, 270);
  }
  function unwrap(w, smooth){
    if (!w) return; if (openW === w) openW = null;
    const done = () => { if (!w.isConnected) return; const r = rowOf(w); if (r){ r.style.transform = ""; w.replaceWith(r); } else w.remove(); };
    if (smooth && w.isConnected && w.x) anim(w, 0, done); else done();
  }
  function wrap(row, acts){
    const w = document.createElement("div"); w.className = "sw-wrap"; w.acts = acts; w.x = 0; row.before(w);
    ["L", "R"].forEach(k => { const a = acts[k]; if (!a) return;
      const b = document.createElement("button"); b.type = "button"; b.className = "sw-bg " + (k === "L" ? "l " : "r ") + a.cls; b.style.width = "0px";
      b.innerHTML = '<span><i>' + a.ic + '</i>' + esc(a.lab) + '</span>'; b.setAttribute("aria-label", a.lab);
      b.onclick = ev => { ev.stopPropagation(); run(w, k); }; w.appendChild(b); w["b" + k] = b; });
    w.appendChild(row); return w;
  }
  function run(w, k){
    const a = w.acts[k]; if (!a) return; buzz(); if (openW === w) openW = null;
    if (a.kill) anim(w, k === "R" ? -w.offsetWidth : w.offsetWidth, () => {
      w.style.height = w.offsetHeight + "px"; w.style.transition = "height .2s " + EASE;
      requestAnimationFrame(() => { w.style.height = "0px"; }); setTimeout(a.fn, 200); });
    else anim(w, 0, () => { unwrap(w); a.fn(); });
  }
  function start(x, y, target){
    if (openW && !openW.isConnected) openW = null;
    const sh = target.closest && target.closest(".sheet");
    if (sh){
      const hd = sh.querySelector(".hd");
      if (hd && sh.scrollTop <= 0 && y < hd.getBoundingClientRect().bottom && !target.closest("button,input,select,textarea,a")) g = { kind:"sheet", sh, x0:x, y0:y, dy:0 };
      return;
    }
    if (target.closest(".ov")) return;
    if (openW && !openW.contains(target)){ unwrap(openW, true); if (target.closest("#view")){ swallow = Date.now(); return; } }   // тап в іншому місці списку лише закриває рядок; вкладки й кнопки — працюють
    if (x < 20) return;                                   // край екрана — системний жест «назад»
    if (target.closest(".sw-bg")) return;
    const row = target.closest("#view .row-i[data-act]");
    if (row){
      const own = row.parentElement && row.parentElement.classList.contains("sw-wrap") ? row.parentElement : null;
      const acts = own ? own.acts : swActs(row.dataset.act, row.dataset.id);
      if (acts && (acts.L || acts.R)) g = { kind:"row", row, acts, w: own, base: own ? own.x : 0, x0:x, y0:y, mode:null, full:false };
      return;
    }
    const z = target.closest("#view .hero, #view .fl, #view .rp-per, #view .tx-pnav");
    if (z && !target.closest("input,select,textarea")){ const dir = swZone(z); if (dir) g = { kind:"zone", z, dir, x0:x, y0:y, dx:0, mode:null }; }
  }
  function move(x, y, ev){
    if (!g) return; const dx = x - g.x0, dy = y - g.y0;
    if (g.kind === "sheet"){
      g.dy = Math.max(0, dy);
      if (g.dy > 3){ g.sh.classList.add("drag"); g.sh.style.transform = "translateY(" + g.dy + "px)"; if (ev.cancelable) ev.preventDefault(); }
      return;
    }
    if (!g.mode){
      if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return;
      g.mode = Math.abs(dx) > Math.abs(dy) * 1.15 ? "h" : "v";
      if (g.mode === "v"){ g = null; return; }
      if (g.kind === "row" && !g.w){ if (openW) unwrap(openW); g.w = wrap(g.row, g.acts); }
      if (g.kind === "row") openW = g.w;
    }
    if (ev.cancelable) ev.preventDefault();
    if (g.kind === "zone"){ g.dx = dx; g.z.style.transition = "none"; g.z.style.transform = "translateX(" + (dx * .35) + "px)"; g.z.style.opacity = String(1 - Math.min(.35, Math.abs(dx) / 700)); return; }
    let nx = g.base + dx;
    if (nx > 0 && !g.acts.L) nx = Math.min(nx / 5, 14); if (nx < 0 && !g.acts.R) nx = Math.max(nx / 5, -14);
    const full = setX(g.w, nx); if (full !== g.full){ g.full = full; if (full) buzz(); }
  }
  function end(){
    if (!g) return; const G = g; g = null;
    if (G.kind === "sheet"){
      G.sh.classList.remove("drag"); if (G.dy <= 3) return; swallow = Date.now();
      if (G.dy > 110){ G.sh.style.transition = "transform .2s ease-in"; G.sh.style.transform = "translateY(110%)"; setTimeout(closeSheet, 190); }
      else { G.sh.style.transition = "transform .28s " + EASE; G.sh.style.transform = ""; setTimeout(() => { G.sh.style.transition = ""; }, 300); }
      return;
    }
    if (!G.mode){ if (G.kind === "row" && G.w){ unwrap(G.w, true); swallow = Date.now(); } return; }   // тап по відкритому рядку — закрити
    swallow = Date.now();
    if (G.kind === "zone"){
      G.z.style.transition = "transform .25s " + EASE + ", opacity .25s"; G.z.style.transform = ""; G.z.style.opacity = "";
      if (Math.abs(G.dx) > 60){ buzz(); G.dir(G.dx < 0 ? 1 : -1); } return;
    }
    const w = G.w, x = w.x || 0;
    if (G.full) return run(w, x > 0 ? "L" : "R");
    if (x < -W / 2 && G.acts.R) anim(w, -W); else if (x > W / 2 && G.acts.L) anim(w, W); else anim(w, 0, () => unwrap(w));
  }
  const cancel = () => { if (!g) return; if (g.mode === "h" || g.kind === "sheet") return end();
    if (g.kind === "zone"){ g.z.style.transform = ""; g.z.style.opacity = ""; } g = null; };   // браузер почав прокрутку — жест скасовано
  document.addEventListener("pointerdown", e => { if (!e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return; start(e.clientX, e.clientY, e.target); }, { passive:true });
  document.addEventListener("pointermove", e => { if (g && e.isPrimary) move(e.clientX, e.clientY, e); }, { passive:true });
  document.addEventListener("pointerup", e => { if (e.isPrimary) end(); }, { passive:true });
  document.addEventListener("pointercancel", e => { if (e.isPrimary) cancel(); }, { passive:true });
  document.addEventListener("click", e => { if (swallow && Date.now() - swallow < 450 && !e.target.closest(".sw-bg")){ e.stopPropagation(); e.preventDefault(); } swallow = 0; }, true);
  window.addEventListener("scroll", () => { if (openW && !g) unwrap(openW, true); }, { passive:true });
  return {
    peek(){                     // один раз показати, що рядки можна гортати
      if (navigator.webdriver && !window.__peek) return;
      try { if (localStorage.getItem("budget-swhint")) return; } catch(_){ return; }
      const row = document.querySelector('#view .row-i[data-act="editTx"]'); if (!row || openW) return;
      const acts = swActs("editTx", row.dataset.id); if (!acts) return;
      try { localStorage.setItem("budget-swhint", "1"); } catch(_){}
      setTimeout(() => { if (!row.isConnected || openW) return; const w = wrap(row, acts); anim(w, -70, () => setTimeout(() => anim(w, 0, () => unwrap(w)), 500)); }, 600);
      toast("Порада: проведіть по транзакції вліво — видалити, вправо — повторити", { label:"OK", fn: () => {} });
    }
  };
})();
{ const add = $("navAdd"); let lt = null, fired = false, x0 = 0, y0 = 0;          // утримання ＋ — шаблони
  add.addEventListener("pointerdown", e => { fired = false; x0 = e.clientX; y0 = e.clientY; clearTimeout(lt); lt = setTimeout(() => { if (!S.meta) return; fired = true; haptic(); tplMenu(); }, 480); });
  add.addEventListener("pointermove", e => { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 10) clearTimeout(lt); });
  ["pointerup", "pointercancel", "pointerleave"].forEach(ev => add.addEventListener(ev, () => clearTimeout(lt)));
  add.addEventListener("click", e => { if (fired){ fired = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  add.addEventListener("contextmenu", e => e.preventDefault()); }
document.querySelectorAll(".nav button[data-tab]").forEach(b => b.onclick = () => { S.tab = b.dataset.tab; if (S.tab !== "tx"){ S.catFilter = ""; } window.scrollTo(0, 0); refresh(); });
function primeKeyboard(){            // iPhone показує клавіатуру лише з дотику: на мить фокусуємо невидиме поле, потім — суму
  let k = document.getElementById("kbPrime");
  if (!k){ k = document.createElement("input"); k.id = "kbPrime"; k.type = "text"; k.setAttribute("inputmode", "decimal"); k.setAttribute("aria-hidden", "true"); k.tabIndex = -1;
    k.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px;border:0;padding:0;pointer-events:none"; document.body.appendChild(k); }
  try { k.focus({ preventScroll:true }); } catch(_){}
  setTimeout(() => { if (document.activeElement === k) k.blur(); }, 600);
}
$("navAdd").onclick = () => primeKeyboard() || txSheet(null, S.tab === "tx" && S.catFilter && S.catFilter !== "__none" ? { cat:S.catFilter } : S.tab === "tx" && S.accFilter ? { acc:S.accFilter } : null);
window.addEventListener("pagehide", () => { if (dirty.size) flush(); });
document.addEventListener("pointerdown", () => { for (const f of vzHiders) f(); }, true);      // Tipp woandershin schließt offene Diagramm-Tooltips
let vzRz; window.addEventListener("resize", () => { clearTimeout(vzRz); vzRz = setTimeout(() => { if (S.meta && S.tab === "rep" && !sheetEl && $("view").clientWidth !== vzLastW) renderRep(); }, 150); });
document.addEventListener("visibilitychange", () => { if (document.hidden && dirty.size) flush(); });

/* ==================== Застосунок для iPhone: «Команди», Siri, віджети ====================
   Дія «Команд» кладе запис у чергу, а програма переносить його в бюджет функцією nvApply.
   Ту саму функцію виконує рушій застосунку (JavaScriptCore), тож відповідь «Команд» завжди збігається з бюджетом. */
const nvCfg = () => Object.assign({ acc:"", cards:{}, seen:{}, due:0 }, (S.meta && S.meta.nv) || {});
const nvOpen = () => S.meta.accounts.filter(a => !a.closed);
const nvSp = s => String(s == null ? "" : s).replace(/[\u00a0\u202f\u2009\s]+/g, " ").trim();
const NV_CUR = [["UAH", /₴|грн|uah/i], ["USD", /\$|usd/i], ["GBP", /£|gbp/i], ["PLN", /zł|\bzl\b|pln/i], ["CHF", /chf/i], ["CZK", /kč|czk/i], ["HUF", /\bft\b|huf/i], ["TRY", /₺|\btry\b|\btl\b/i], ["EUR", /€|eur|євро/i]];
function nvMoney(raw){                       // «12,34 €», «€12.34», «1.234,50 EUR» → центи й валюта
  const s = nvSp(raw).replace(/(\d+) ?(€|eur[oa]?|євро) ?(\d\d)(?!\d)/i, "$1,$3 $2"), hit = NV_CUR.find(([, re]) => re.test(s)), cur = hit ? hit[0] : "EUR", d = (s.match(/\d[\d.,'’ ]*/) || [""])[0].replace(/['’ ]/g, "").replace(/[.,]+$/, "");
  if (!d) return { v:0, cur };
  const i = Math.max(d.lastIndexOf(","), d.lastIndexOf(".")), n = i >= 0 ? d.length - i - 1 : 0;      // останній знак перед 1–2 цифрами — дріб, інакше це тисячі
  return { v: Math.round(parseFloat(n > 0 && n <= 2 ? d.slice(0, i).replace(/\D/g, "") + "." + d.slice(i + 1) : d.replace(/\D/g, "")) * 100) || 0, cur };
}
const nvCard = s => normTxt(s).slice(0, 60);
function nvMainAcc(){                        // типовий рахунок: вибраний у налаштуваннях, інакше той, яким платять найчастіше
  const own = nvOpen().filter(a => !debtAcc(a.id)), C = nvCfg(); if (C.acc && nvOpen().some(a => a.id === C.acc)) return C.acc;
  const m = mainAcc(); if (m && own.some(a => a.id === m)) return m;
  return (own.find(a => a.type !== "cash") || own[0] || nvOpen()[0] || {}).id || "";
}
function nvAcc(it){
  const open = nvOpen(), C = nvCfg(); if (it.acc && open.some(a => a.id === it.acc)) return it.acc;
  if (it.card){ const k = nvCard(it.card); if (C.cards[k] && open.some(a => a.id === C.cards[k])) return C.cards[k];
    const a = open.find(x => { const w = normTxt(x.name).split(" ").find(y => y.length >= 3 && !/^(рахунок|картка|konto|karte|bank|card)$/.test(y)); return w && (" " + k + " ").includes(" " + w + " "); }); if (a) return a.id; }
  return nvMainAcc();
}
function nvName(raw){                        // «LIDL SAGT DANKE» → «Lidl», тією назвою, яку ви вже маєте
  const s = nvSp(raw).slice(0, 80); if (!s || S.meta.payeeCat[s] !== undefined) return s;
  const p = ownNames()(prettyShop(s)), k = skel(p), B = quickBase(); return k.length >= 2 && B.R[k] ? B.R[k].nm : p;
}
function nvCat(x){
  const ok = c => { const o = c && c !== "rta" && catById(c); return o && !o.pay && !o.hidden ? c : null; };
  return (x.payee && ok(suggestCat({ id:"", payee:x.payee, memo:x.memo, amt:-x.amt, acc:x.acc }))) || (!x.payee && ok(amtCat(x.amt, x.date))) || null;
}
function nvFx(x){ if (!x.need) return; const r = fxRate(x.need); if (r){ x.fx = { cur:x.need, amt:x.amt, rate:r }; x.amt = Math.round(x.amt / r); delete x.need; } }
function nvTx(x, id, ts, via){               // так само, як записує «Одним рядком»
  const pc = catById(x.cat), n = { id, ts, date:x.date, acc:x.acc, memo:x.memo || "", via };
  if (x.kind === "xfer" || (pc && pc.pay && accById(pc.pay) && pc.pay !== x.acc)){ n.to = x.kind === "xfer" ? x.to : pc.pay; n.amt = -x.amt; n.cat = null; n.payee = ""; }
  else { n.cat = x.cat || null; n.payee = x.payee || ""; n.amt = x.kind === "in" ? x.amt : -x.amt; }
  if (x.fx) n.fx = clone(x.fx); else { const c = n.to ? accCur(n.acc) || accCur(n.to) : accCur(n.acc), r = c ? fxRate(c) : 0; if (r) n.fx = { cur:c, amt: Math.round(x.amt * r), rate:r }; }
  return n;
}
const nvBase = id => "nv" + String(id || "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 24);
function nvPlan(it){                         // запис із черги → операції. err: acc — немає рахунків, sum — немає суми, to — немає куди
  if (it.kind === "del") return { del: nvBase(it.target), L: [], txs: [] };      // «Видалити запис» у сповіщенні
  const open = nvOpen(); if (!open.length) return { err:"acc" };
  const date = /^\d{4}-\d\d-\d\d$/.test(it.date || "") ? it.date : todayStr(), base = nvBase(it.id); let L2;
  if (Array.isArray(it.L) && it.L.length) L2 = it.L.map(x => { const y = Object.assign({}, x); if (!open.some(a => a.id === y.acc)) y.acc = nvMainAcc(); if (y.cat && y.cat !== "rta" && !catById(y.cat)) y.cat = nvCat(y); return y; });
  else if (it.kind === "say"){ const P = parseQuick(String(it.text || "").slice(0, 2000)); L2 = P.items || []; if (!L2.length) return { err:"sum", ask: P.ask || null }; }
  else {
    const M = it.raw != null && it.raw !== "" ? nvMoney(it.raw) : { v: Math.round(Math.abs(+it.amt || 0)), cur: it.cur || "EUR" }; if (!(M.v > 0)) return { err:"sum" };
    const x = { kind: it.kind === "in" ? "in" : it.kind === "xfer" || it.kind === "pay" ? "xfer" : "out", amt:M.v, payee:"", cat:null, acc:nvAcc(it), to:null, date, memo: nvSp(it.memo).slice(0, 120) };
    if (M.cur !== "EUR"){ x.need = M.cur; nvFx(x); }
    if (x.kind === "xfer"){ x.to = open.some(a => a.id === it.to) ? it.to : null; if (!x.to) return { err:"to" }; if (it.acc === x.to) return { err:"same" }; if (x.to === x.acc) x.acc = (open.find(a => a.id !== x.to && !debtAcc(a.id) && a.type !== "cash") || open.find(a => a.id !== x.to) || {}).id; if (!x.acc) return { err:"to" }; }
    else { x.payee = nvName(it.payee); const c = catById(it.cat); x.cat = c && !c.pay ? c.id : x.kind === "in" ? "rta" : nvCat(x); }
    L2 = [x];
  }
  L2.forEach(nvFx); const need = (L2.find(x => x.need) || {}).need || null;
  return { L: L2, need, txs: need ? null : L2.map((x, i) => nvTx(x, base + (i ? "x" + i : ""), (it.ts || Date.now()) + i, it.src || "cmd")) };
}
function nvApply(it){
  const P = nvPlan(it); if (!P.txs) return P; P.added = 0;
  if (P.del){ P.gone = allTx().filter(t => t.id === P.del || t.id.startsWith(P.del + "x")); P.gone.forEach(t => delTx(t.id)); return P; }
  P.txs.forEach(t => { if (findTx(t.id)) return; putTx(t); P.added++; if (t.to && debtAcc(t.to)) coverDebtPayment(t); });
  return P;
}
/* ---------- Відповіді словами (для «Команд», Siri й сповіщень) ---------- */
let nvVoice = false;                          // речення для Siri йде мовою iPhone, тож і назви із шаблону («Продукти») перекладаємо
const nvNm = s => nvVoice ? L(s) : s;
const nvOps = n => n + " " + plL(n, "операція", "операції", "операцій");
const nvAccNm = id => nvNm((accById(id) || {}).name || "");
const NV_ERR = { acc:"Спершу додайте рахунок у програмі.", sum:"Не бачу суми. Наприклад: лідл 23,40", to:"Виберіть, куди переказати.", same:"Виберіть два різні рахунки." };
function nvLeft(id, date){ const c = catById(id); if (!c) return null; const m = (date || todayStr()).slice(0, 7), p = compute(m).per[id]; return p ? { v: p.available, m } : null; }
function nvSay(P, hide){                       // що записано: { title, sub, amt, msg }
  const T = P.txs || [], bal = (a, b) => hide ? "" : " " + LT(a, b);
  if (P.need){ const x = P.L.find(y => y.need) || P.L[0], s = NF.format(x.amt / 100) + " " + (CUR[x.need] || x.need); return { title: x.payee || s, sub: L("курс підставиться в програмі"), amt: 0, icon: "💱", msg: LT("Записано {x}. Курс підставлю, коли відкриєте програму.", { x: s }) }; }
  if (T.length > 1){ const s = T.reduce((a, t) => a + (t.to ? 0 : t.amt), 0); return { title: nvOps(T.length), sub: T.slice(0, 4).map(t => t.to ? nvAccNm(t.to) : t.payee || nvNm((catById(t.cat) || {}).name || "")).filter(Boolean).join(", "), amt: s, icon: "🧾", msg: LT("Записано: {n}, разом {x}.", { n: nvOps(T.length), x: eur(Math.abs(s)) }) }; }
  const t = T[0]; if (!t) return { title:"", sub:"", amt:0, icon:"", msg:"" }; const x = eur(Math.abs(t.amt));
  if (t.to && debtAcc(t.to)){ const left = Math.max(0, -accBalance(t.to)); return { title: nvAccNm(t.to), sub: left ? LT("лишилось сплатити {x}", { x: eur(left) }) : L("борг закрито"), amt: t.amt, icon: "🧾", msg: LT("Записано платіж {x}: {n}.", { x, n: nvAccNm(t.to) }) + (left ? bal("Лишилось сплатити {x}.", { x: eur(left) }) : " " + L("Борг закрито!")) }; }
  if (t.to) return { title: nvAccNm(t.acc) + " → " + nvAccNm(t.to), sub: L("Переказ"), amt: 0, icon: "🔁", msg: LT("Записано переказ {x}: {n}.", { x, n: nvAccNm(t.acc) + " → " + nvAccNm(t.to) }) };
  const c = t.cat && t.cat !== "rta" ? catById(t.cat) : null, cn = c ? nvNm(c.name) : "", nm = nvNm(t.payee || "") || cn;
  if (t.amt > 0) return { title: nm || L("Дохід"), sub: cn || L("Дохід"), amt: t.amt, icon: "💰", msg: LT("Записано дохід {x}", { x }) + (nm ? ": " + nm : "") + "." };
  const R = c ? nvLeft(c.id, t.date) : null;
  return { title: nm || L("Витрата"), sub: c ? [t.payee ? cn : "", R && !hide ? (R.v < 0 ? LT("перевитрата {x}", { x: eur(-R.v) }) : LT("лишилось {x}", { x: eur(R.v) })) : ""].filter(Boolean).join(" · ") : L("без категорії"), amt: t.amt, icon: c ? catIcon(c) : "❓",
    msg: LT("Записано {x}", { x }) + (nm ? ": " + nm : "") + (c && t.payee ? ", " + cn : "") + "." + (!c ? " " + L("Категорію виберіть у програмі.") : R ? (R.v < 0 ? bal("Перевитрата {x}.", { x: eur(-R.v) }) : bal("Лишилось {x}.", { x: eur(R.v) })) : "") };
}
function nvAskSay(A){                          // «скільки на лідл у листопаді» → речення
  if (!A) return { v:0, msg: L("Запитайте, наприклад: скільки на продукти цього місяця") };
  if (A.none != null) return { v:0, msg: LT("Про «{x}» записів немає.", { x: A.none }) };
  const per = A.D ? dayLabel(A.D) : A.m ? lc(monthLabel(A.m)) : A.year ? String(A.year) : ""; return { v: A.sum, msg: (nvNm(A.title || "") || L("Усі витрати")) + (per ? ", " + per : "") + ": " + eur(A.sum) + (A.n ? " (" + nvOps(A.n) + ")" : "") + "." };
}
/* ---------- Знімок для віджетів і списків у «Командах» ---------- */
function nvFree(){ const F = todayFree(); return { d: todayStr(), left: F.left, total: Math.max(0, F.total), days: F.days, sub: F.sub }; }
function nvDue(days){ const C = dueCfg(), end = addDays(todayStr(), days); return dueItems(Math.ceil(days / 28) + 1).filter(x => !C.off[x.key] && x.date <= end); }
const nvWave = w => ({ from: w.from, to: w.to, sum: w.sum, label: dueSpan(w), items: w.L.map(x => ({ n: x.name || "?", amt: x.amt, d: x.date })) });
function nvNotes(){                            // нагадування про списання: увімкнено у «Найближчих списаннях»
  const C = dueCfg(); if (!nvCfg().due) return [];
  const from = addDays(todayStr(), new Date().getHours() < 9 ? 0 : 1);
  return dueWaves(dueItems(C.n).filter(x => !C.off[x.key] && x.date <= monthEnd(addMonth(curMonth(), C.n)))).filter(w => addDays(w.from, -C.d) >= from).slice(0, 40)
    .map(w => ({ id: "due-" + w.from, date: addDays(w.from, -C.d), title: LT("Спишуть {x}", { x: eur(w.sum) }), body: dueSpan(w) + ": " + w.L.map(x => x.name + " " + eur(x.amt)).join("; ") }));
}
function nvSnap(){
  const m = curMonth(), m2 = addMonth(m, 1), C = compute(m), N = compute(m2), K = catKinds(), FD = debtForecast(), main = nvMainAcc(), use = {}, since = addDays(todayStr(), -60);
  for (const t of allTx()) if (!t.to && t.amt < 0 && t.cat && t.date >= since) use[t.cat] = (use[t.cat] || 0) + 1;
  return { v:1, ver:APP_VER, lang:LANG, day:todayStr(), month:m, cash: cashNow()[0], free: nvFree(),
    accs: nvOpen().filter(a => !debtAcc(a.id)).map(a => ({ id:a.id, n:a.name, t:a.type || "", b:accBalance(a.id), main: a.id === main ? 1 : 0, s: a.type === "cash" ? ["Bargeld", "Cash"] : [] })),
    debts: FD ? FD.debts.filter(d => d.owed > 0).map(d => ({ id:d.a.id, n:d.a.name, b:d.owed, amt: d.plan ? d.plan.amt : 0, end: d.end || "" })) : [], debt: FD ? FD.total : 0,
    cats: S.meta.groups.filter(g => !g.debts).flatMap(g => g.cats.filter(c => !c.hidden && !c.pay).map(c => { const p = C.per[c.id] || {}, q2 = N.per[c.id] || {}; return { id:c.id, n:c.name, i:catIcon(c), g:g.name, k:K[c.id] || "life", left:p.available || 0, plan: Math.max(0, (p.available || 0) - (p.activity || 0)), next:q2.available || 0, use: use[c.id] || 0, s: Object.values(I18N_NAMES[c.name] || {}).filter(x => x !== c.name) }; })),
    due: dueWaves(nvDue(62)).slice(0, 6).map(nvWave), notes: nvNotes() };
}
/* ---------- Рушій: одна функція, яку викликає застосунок ---------- */
buildTR = function(){ TR = null; }; trTree = untrTree = function(){};      // сторінки немає — перекладаємо лише окремі фрази
const nvReset = () => { WK.c = {}; kindC = null; dupC = null; realC = null; mainA = null; qBase = null; };
function nvLoad(data, inbox){
  let o = null; try { o = JSON.parse(data || "null"); } catch(_){} if (!o || !o.meta || !Array.isArray(o.meta.groups)) return false;
  S.meta = normMeta(o.meta); S.tx = o.tx || {}; committed = { meta: null, tx: {} }; undoPending = null; dirty.clear();
  setLang(S.meta.lang || "uk"); nvReset();
  let q0 = []; try { q0 = JSON.parse(inbox || "[]"); } catch(_){} if (Array.isArray(q0)) q0.forEach(it => { try { nvApply(it); } catch(_){} }); nvReset(); return true;
}
function nvDays(){                             // «сьогодні можна витратити» на тиждень уперед: віджет сам перейде на новий день
  const D0 = globalThis.Date, out = [];
  try { for (let i = 0; i < 8; i++){ const sh = i * 864e5; if (sh) globalThis.Date = class extends D0 { constructor(...a){ if (a.length) super(...a); else super(D0.now() + sh); } static now(){ return D0.now() + sh; } }; nvReset(); out.push(nvFree()); } } finally { globalThis.Date = D0; nvReset(); }
  return out;
}
const dayMonth = d => dnum(+d.slice(8, 10)) + " " + MONTHS_GEN[+d.slice(5, 7) - 1];
/* op — що зробити, arg — параметри, data — файл бюджету, inbox — ще не перенесені записи, say — мова iPhone (нею говорить Siri).
   У відповіді: text — мовою програми, msg — мовою iPhone. */
globalThis.BUDGET = function(op, arg, data, inbox, hide, say){
  const a = arg ? JSON.parse(arg) : {}, out = r => JSON.stringify(r), has = nvLoad(data, inbox), own = LANG;
  const voice = f => { nvVoice = true; try { if (say && say !== own && LANGS[say] && dictReady(say)) setLang(say); return f(); } finally { nvVoice = false; setLang(own); } }, two = f => ({ text: f(), msg: voice(f) });
  const bad = (err, f) => out(Object.assign({ ok: false, err }, two(f))), good = (o, f) => out(Object.assign({ ok: true }, o, two(f)));
  if (!has) return bad("none", () => L("Спершу відкрийте «Мій бюджет» і створіть бюджет."));
  const snap = () => Object.assign(nvSnap(), { days: nvDays(), hide: hide ? 1 : 0 });
  if (op === "snap") return out({ ok: true, snap: snap() });
  if (op === "add"){
    const P = nvApply(a), A = P.ask; if (P.err === "sum" && A && A.none == null && A.n) return good({ item: null, v: A.sum, title: A.title || L("Усі витрати"), sub: "", amt: 0, icon: "🔎" }, () => nvAskSay(A).msg);      // це не витрата, а запитання — просто відповідаємо
    if (P.err) return bad(P.err, () => L(NV_ERR[P.err]));
    nvReset(); const r = nvSay(P, hide), t = (P.txs || [])[0] || {}, left = t.cat && t.cat !== "rta" ? nvLeft(t.cat, t.date) : null;
    return good({ item: Object.assign({}, a, { L: P.L }), left: left ? left.v : null, title: r.title, sub: r.sub, amt: r.amt, icon: r.icon, snap: snap() }, () => nvSay(P, hide).msg);
  }
  if (op === "left"){ const c = catById(a.id), R = c && nvLeft(c.id); if (!R) return bad("cat", () => L("Такої категорії вже немає.")); return good({ v: R.v, title: c.name, icon: catIcon(c) }, () => R.v < 0 ? LT("«{n}»: перевитрата {x}.", { n: nvNm(c.name), x: eur(-R.v) }) : LT("«{n}»: лишилось {x} до {d}.", { n: nvNm(c.name), x: eur(R.v), d: dayMonth(monthEnd(R.m)) })); }
  if (op === "free"){ const F = nvFree(); return good({ v: F.left, total: F.total, title: L("Сьогодні можна витратити"), icon: "🟢" }, () => LT("Сьогодні можна витратити {x}.", { x: eur(F.left) }) + " " + (F.total > 0 ? LT("Вільно до {d}: {x}.", { d: dayMonth(monthEnd(curMonth())), x: eur(F.total) }) : L("Вільних грошей немає."))); }
  if (op === "bal"){ const x = accById(a.id); if (!x) return bad("acc", () => L("Такого рахунку вже немає.")); const b = accBalance(x.id), d = debtAcc(x.id); return good({ v: b, title: x.name, icon: d ? "🧾" : "🏦" }, () => d ? LT("«{n}»: лишилось сплатити {x}.", { n: nvNm(x.name), x: eur(Math.max(0, -b)) }) : LT("На «{n}» {x}.", { n: nvNm(x.name), x: eur(b) })); }
  if (op === "due"){
    const n = Math.max(1, Math.min(366, Math.round(+a.days || 7))), D = nvDue(n), s = D.reduce((k, x) => k + x.amt, 0);
    return good({ v: s, title: L("Найближчі списання"), sub: D.length ? dueSpan({ from: D[0].date, to: D[D.length - 1].date }) : "", icon: "📅", items: D.slice(0, 12).map(x => ({ n: x.name || "?", amt: x.amt, d: x.date })) }, () => !D.length ? LT("До {d} нічого не спишуть.", { d: dayMonth(addDays(todayStr(), n)) }) : LT("До {d} спишуть {x}", { d: dayMonth(D[D.length - 1].date), x: eur(s) }) + ": " + D.slice(0, 5).map(x => nvNm(x.name || "?") + " " + eur(x.amt)).join(", ") + (D.length > 5 ? " …" : "."));
  }
  if (op === "ask"){ const P = parseQuick(String(a.text || "").slice(0, 400)); if (!P.ask && P.items && P.items.length) return bad("ask", () => L("Це схоже на витрату. Щоб записати її, візьміть дію «Записати одним реченням».")); return good({ v: nvAskSay(P.ask).v, title: (P.ask && P.ask.title) || L("Усі витрати"), icon: "🔎" }, () => nvAskSay(P.ask).msg); }
  if (op === "backup") return good({ name: "budget-backup-" + todayStr() + ".json", file: JSON.stringify({ app:"my-budget", v:1, exported:new Date().toISOString(), meta:S.meta, tx:S.tx }) }, () => L("Резервну копію зроблено."));
  return out({ ok: false, err: "op", msg: "", text: "" });
};

})();
