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
