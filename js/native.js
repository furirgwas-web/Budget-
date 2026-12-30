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
