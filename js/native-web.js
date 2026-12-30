/* ---------- Програма всередині застосунку: черга з «Команд», посилання, файли, нагадування ---------- */
const NB = (m, o) => capCall("Budget", m, o || {});
let nvBusy = false, nvLater = null, nvUp = false, nvDev = { sys:"uk", os:26, name:"", exp:"" };
/* Дані застосунку живуть у файлі: його пише сам iPhone і підтверджує запис. Пам'ять сторінки може відстати, якщо застосунок закрили одразу після запису,
   тому на старті перемагає файл. Виняток — коли останній запис у файл не вдався. */
let nvFileOk = true;
const nvSave0 = nativeSave; nativeSave = json => nvSave0(json).then(ok => { nvFileOk = ok; try { if (ok) localStorage.removeItem("nv-bad"); else localStorage.setItem("nv-bad", "1"); } catch(_){} return ok; });
const nvStart0 = startLocal; startLocal = function(raw){
  try { const o = raw ? JSON.parse(raw) : null; if (o && o.meta && !localStorage.getItem("nv-bad")){ try { localStorage.setItem(LS_KEY, raw); } catch(_){ localStorage.removeItem(LS_KEY); } } } catch(_){}
  nvStart0(raw);
};
const nvSettle = async () => { for (let i = 0; i < 80 && (dirty.size || saving); i++){ if (saving) await new Promise(r => setTimeout(r, 40)); else await flush(); } return !dirty.size && !saving; };
async function nvPull(){                       // перенести записи з черги в бюджет; з черги зникають лише після збереження
  if (nvBusy || !S.meta || fatal) return; nvBusy = true;
  try {
    const R = await NB("inbox"), Q = (R && R.items) || []; if (!Q.length) return;
    const done = [], T = [], Z = []; let bad = null, wait = 0;
    for (const it of Q){
      let P = nvPlan(it); if (P.need){ try { setFx(P.need, Math.round(await fetchRate(P.need) * 10000) / 10000); P = nvPlan(it); } catch(_){} }
      if (P.need || P.err === "acc"){ wait++; continue; }                 // немає курсу чи рахунку — спробуємо пізніше, запис не губиться
      done.push(it.id); if (P.err){ bad = it; continue; }
      const A = nvApply(it); if (A.added) T.push(...A.txs); if (A.gone) Z.push(...A.gone);
      if (it.card){ const k = nvCard(it.card), C = nvCfg(); if (k && !C.seen[k]){ C.seen[k] = nvSp(it.card).slice(0, 60); S.meta.nv = C; markDirty("meta"); } }
    }
    if (T.length){ const one = T.length === 1 && T[0]; note(L("З «Команд»") + ": " + (one ? (one.to ? nvAccNm(one.to) : one.payee || (catById(one.cat) || {}).name || "") + " " + eur(Math.abs(one.amt)) : nvOps(T.length))); refresh(); }
    if (Z.length){ note(L("Видалено запис із «Команд»")); refresh(); }
    if (await nvSettle() && nvFileOk) await NB("ack", { ids: done });
    if (T.length) toast(L("З «Команд» додано") + ": " + (T.length === 1 ? (T[0].to ? nvAccNm(T[0].to) : T[0].payee || (catById(T[0].cat) || {}).name || "") + " " + eur(Math.abs(T[0].amt)) : nvOps(T.length)), { label: L("Показати"), fn: () => { txClear(); S.tab = "tx"; S.txLimit = 60; window.scrollTo(0, 0); refresh(); } });
    else if (Z.length) toast(L("Видалено") + ": " + (Z[0].payee || nvOps(Z.length)) + " " + eur(Math.abs(Z[0].amt)));
    else if (bad && bad.src === "pay") toast((nvName(bad.payee) || "Apple Pay") + ": " + L("сума не прийшла"), { label: L("Вписати"), fn: () => nvRoute({ to:"add", payee: bad.payee }) });
    else if (bad) toast(L("Не вдалося розібрати запис із «Команд»"), { label: L("Відкрити"), fn: () => bad.text ? quickSheet(bad.text) : nvRoute({ to:"add", payee: bad.payee }) });
  } catch(e){ console.warn("inbox", e); } finally { nvBusy = false; }
}
function nvFile(r){                            // файл, відкритий у застосунку: копія, звіт PayPal або виписка
  const nm = r.name || "file", text = r.text || "";
  if (/^\s*\{/.test(text)){ let o; try { o = JSON.parse(text); } catch(_){ return toast("Файл не схожий на резервну копію цього застосунку"); } return S.meta ? askImport(o, L("файлі") + " «" + nm + "»") : nvRestore(o); }
  if (!S.meta) return toast(L("Спершу створіть бюджет або відновіть копію")); const f = new File([text], nm, { type:"text/csv" }); return ppParse(text) ? ppImport(f, text) : csvImport(f);
}
function nvRestore(o){ if (!o || !o.meta || !o.tx || !Array.isArray(o.meta.groups)) return toast("Це не схоже на дані цієї програми"); S.tab = "budget"; loadState(o, "Дані перенесено"); syncCommitted(); setTimeout(nvPull, 300); }
function nvRoute(r){
  if (!r || !r.to) return; if (!nvUp || (!S.meta && r.to !== "file")){ nvLater = r; return; }
  closeSheet(); const go = (t, f) => { S.tab = t; window.scrollTo(0, 0); refresh(); if (f) f(); };
  if (r.to === "add"){ const nm = nvSp(r.cat).toLowerCase(), c = nm && (catById(r.cat) || allCats().find(x => x.name.toLowerCase() === nm)), v = typeof r.amt === "string" ? nvMoney(r.amt).v : +r.amt || 0; return txSheet(null, { kind: r.kind === "in" ? "in" : r.kind === "xfer" ? "xfer" : "out", amt: (r.kind === "in" ? 1 : -1) * Math.abs(v), acc: accById(r.acc) ? r.acc : undefined, cat: c && !c.pay ? c.id : r.payee && r.kind !== "in" ? nvCat({ payee: nvName(r.payee), memo:"", amt:1, acc:"" }) || "" : "", payee: r.payee ? nvName(r.payee) : "", memo: r.memo || "" }); }
  if (r.to === "say") return quickSheet(r.text || "");
  if (r.to === "due") return dueSheet();
  if (r.to === "cmd") return shortcutSheet();
  if (r.to === "file") return nvFile(r);
  if (r.to === "cat" && catById(r.id)) return go("budget", () => catSheet(r.id));
  if (r.to === "debts"){ S.repT = "debt"; return go("rep"); }
  if (r.to === "tab" && ["budget", "tx", "acc", "rep"].includes(r.id)) return go(r.id);
}
async function nvReady(){
  nvUp = true; window.budgetReady = true; try { const r = await NB("ready", { lang: LANG, hide: HIDE ? 1 : 0, ver: APP_VER }); if (r){ nvDev = { sys: r.sys || "uk", os: +r.os || 26, name: r.name || "", exp: r.exp || "" }; if (r.route) nvLater = r.route; } } catch(_){}
  try { if (S.meta && localStorage.getItem("nv-bad")){ nvFileOk = false; markDirty("meta"); } } catch(_){}      // минулого разу файл не записався — записати ще раз
  await nvPull(); if (nvLater){ const r = nvLater; nvLater = null; setTimeout(() => nvRoute(r), 80); }
}
const nvBoot = boot; boot = function(){ nvBoot(); nvReady(); };
window.addEventListener("budget-native", e => { const d = e.detail || {}; if (d.type === "inbox") nvPull(); else if (d.type === "route") nvRoute(d.route); });
document.addEventListener("visibilitychange", () => { if (!document.hidden && nvUp) nvPull(); });
const nvHide = setHide; setHide = function(v){ nvHide(v); NB("prefs", { hide: HIDE ? 1 : 0, lang: LANG }).catch(() => {}); };
openIcs = async function(ics){ return await saveFile("spysannia.ics", ics, "text/calendar") ? "share" : ""; };

/* ---------- Перший запуск: можна одразу взяти дані з Claude або сайту ---------- */
const nvSetup0 = renderSetup; renderSetup = function(){
  if (nvUp) nativeSave("{}");                        // «Видалити всі дані»: файл застосунку теж порожніє
  nvSetup0(); const v = $("view"); if (!v || $("nvHave")) return;
  const b = document.createElement("button"); b.type = "button"; b.className = "btn sec wide"; b.id = "nvHave"; b.textContent = L("Уже маю бюджет: перенести дані"); const seg = $("setLang"); if (seg) seg.after(b); else v.prepend(b); b.style.margin = "12px 0";
  b.onclick = () => openSheet(L("Перенести дані"), '<div class="card" style="font-size:14px"><ol style="margin:0 0 0 18px;padding:0"><li>' + L("Відкрийте «Мій бюджет» у Claude або на сайті.") + '</li><li>' + L("Натисніть ⚙ → «Зберегти резервну копію» і збережіть файл у «Файли».") + '</li><li>' + L("Поверніться сюди й виберіть цей файл.") + '</li></ol></div>' +
    '<label class="btn wide mv-file" style="margin-top:12px">' + L("Вибрати файл") + '<input type="file" id="nvIf" accept="application/json,.json" hidden></label><p class="muted" style="font-size:13px;margin:14px 4px 6px">' + L("Або вставте код із «Перенести дані»:") + '</p><textarea id="nvIn" rows="3" class="mv-t" style="width:100%" autocapitalize="none" autocomplete="off" spellcheck="false"></textarea><button type="button" class="btn sec wide" id="nvGo" style="margin-top:8px">' + L("Далі") + '</button>', el => {
      q(el, "#nvIf").onchange = async e => { const f = e.target.files[0]; if (!f) return; try { nvRestore(JSON.parse(await f.text())); } catch(_){ toast("Файл не схожий на резервну копію цього застосунку"); } };
      q(el, "#nvGo").onclick = async () => { try { nvRestore(await unpackData(q(el, "#nvIn").value)); } catch(_){ toast("Код неповний або пошкоджений — скопіюйте ще раз"); } };
    });
};

/* ---------- Нагадування про списання: сповіщення самого застосунку ---------- */
const nvDue0 = dueSheet; dueSheet = function(){
  nvDue0(); const a = document.querySelector(".sheet #duAsk"); if (!a) return; const on = () => !!nvCfg().due, b = document.createElement("button"); b.type = "button"; b.className = "btn wide"; b.id = "nvDue"; a.className = "linkbtn"; a.textContent = L("Або скопіювати список для Claude"); a.before(b);
  const paint = () => { b.textContent = L(on() ? "Вимкнути нагадування" : "Нагадувати на цьому iPhone"); b.classList.toggle("sec", on()); }; paint();
  b.onclick = async () => { const v = on() ? 0 : 1; if (v){ const r = await NB("notify", { ask: true }).catch(() => null); if (!r || !r.ok) return toast(LT("Дозвольте сповіщення: {x}", { x: nvSys().bell })); } S.meta.nv = Object.assign(nvCfg(), { due: v }); markDirty("meta"); note(L("Нагадування про списання")); paint(); toast(L(v ? "Готово: нагадуватиму о 9:00" : "Нагадування вимкнено")); };
};

/* ---------- ⚙ → «Команди», Siri й віджети ----------
   Кнопки системи називаємо так, як вони підписані на цьому iPhone: застосунок може бути українською, а iPhone — німецькою. */
const NV_SYS = {
  uk: { app:"Швидкі команди", me:"Мій бюджет", auto:"Автоматизація", lib:"Медіатека", edit:"Редагувати", wal:"Гаманець", tra:"Транзакція", now:"Запускати негайно", quiet:"Сповіщати про запуск", ask:"Підтверджувати перед запуском", next:"Далі", make:"Створити нову команду", priv:"Приватність", lock:"Дозволити запуск на замкненому екрані", typ:"Тип", inp:"Вхідні дані команди", sum:"Сума", shop:"Магазин", card:"Картка", data:"Параметри → Програми → Гаманець → Мобільні дані", bell:"Параметри → Програми → Мій бюджет → Сповіщення", wid:"Редагувати → Додати віджет" },
  de: { app:"Kurzbefehle", me:"Mein Budget", auto:"Automation", lib:"Mediathek", edit:"Bearbeiten", wal:"Wallet", tra:"Transaktion", now:"Sofort ausführen", quiet:"Bei Ausführung benachrichtigen", ask:"Vor dem Ausführen bestätigen", next:"Weiter", make:"Neuen Kurzbefehl erstellen", priv:"Datenschutz", lock:"Ausführung im Sperrzustand erlauben", typ:"Typ", inp:"Kurzbefehleingabe", sum:"Betrag", shop:"Händler", card:"Karte", data:"Einstellungen → Apps → Wallet → Mobile Daten", bell:"Einstellungen → Apps → Mein Budget → Mitteilungen", wid:"Bearbeiten → Widget hinzufügen" },
  en: { app:"Shortcuts", me:"My Budget", auto:"Automation", lib:"Library", edit:"Edit", wal:"Wallet", tra:"Transaction", now:"Run Immediately", quiet:"Notify When Run", ask:"Confirm Before Running", next:"Next", make:"Create New Shortcut", priv:"Privacy", lock:"Allow Running When Locked", typ:"Type", inp:"Shortcut Input", sum:"Amount", shop:"Merchant", card:"Card", data:"Settings → Apps → Wallet → Mobile Data", bell:"Settings → Apps → My Budget → Notifications", wid:"Edit → Add Widget" } };
const nvSys = () => { const o = NV_SYS[nvDev.sys] || NV_SYS.en; return Object.assign({}, o, nvDev.name ? { me: nvDev.name, bell: o.bell.replace(o.me, nvDev.name) } : {}); };
const NV_ACT = [["💳", { uk:"Записати оплату Apple Pay", de:"Apple-Pay-Zahlung eintragen", en:"Log Apple Pay payment" }, "для автоматизації: сума й магазин приходять самі"], ["➖", { uk:"Додати витрату", de:"Ausgabe hinzufügen", en:"Add expense" }, "сума, магазин, категорія, рахунок"], ["💬", { uk:"Записати одним реченням", de:"In einem Satz eintragen", en:"Log in one sentence" }, "«лідл 23,40 і кава 3,20», можна голосом"],
  ["➕", { uk:"Додати дохід", de:"Einnahme hinzufügen", en:"Add income" }, "зарплата, повернення, подарунок"], ["🔁", { uk:"Переказати між рахунками", de:"Zwischen Konten umbuchen", en:"Transfer between accounts" }, "зняли готівку або поклали на рахунок"], ["🧾", { uk:"Сплатити борг", de:"Schulden abzahlen", en:"Pay off debt" }, "зменшує борг і закриває платіж місяця"],
  ["🛒", { uk:"Залишок категорії", de:"Rest einer Kategorie", en:"Category balance" }, "число для ваших умов і сповіщень"], ["🟢", { uk:"Скільки можна витратити сьогодні", de:"Heute verfügbar", en:"Safe to spend today" }, "вільні гроші на день"], ["🏦", { uk:"Залишок на рахунку", de:"Kontostand", en:"Account balance" }, "число на сьогодні"], ["📅", { uk:"Найближчі списання", de:"Nächste Abbuchungen", en:"Upcoming debits" }, "що й коли спишуть"],
  ["🔎", { uk:"Запитати бюджет", de:"Budget fragen", en:"Ask budget" }, "«скільки на лідл у листопаді»"], ["💾", { uk:"Зробити резервну копію", de:"Sicherung erstellen", en:"Make a backup" }, "файл можна щоночі класти в iCloud Drive"]];
const nvSteps = Y => (nvDev.os >= 27 ? [                                   // iOS 27: автоматизація — перший крок самої команди
    "Відкрийте «{app}» → «{lib}» → «{auto}» → ＋. Якщо з’явиться поле для опису, натисніть «{edit}».",
    "Виберіть «{auto}» → «{wal}» і свої картки. У стрілці поруч увімкніть «{auto}» і вимкніть «{ask}».",
    "Натисніть ⓘ → «{priv}» і ввімкніть «{lock}»."] : [
    nvDev.os >= 26 ? "Відкрийте «{app}» → «{auto}» → ＋ → «{wal}»." : "Відкрийте «{app}» → «{auto}» → ＋ → «{tra}».",
    "Виберіть свої картки й «{now}», вимкніть «{quiet}» → «{next}» → «{make}»."]).concat([
    "Додайте дію: «{me}» → «{act}».",
    nvDev.os >= 27 ? "Торкніться «{sum}» → «{inp}». Торкніться цього слова ще раз: «{typ}» → «{tra}», тоді «{sum}». Так само заповніть «{shop}» і «{card}»." : "Торкніться «{sum}» → «{inp}», потім торкніться цього слова ще раз і виберіть «{sum}». Так само заповніть «{shop}» і «{card}»."]).map(x => LT(x, Y));
shortcutSheet = function(){
  const C = nvCfg(), open = nvOpen(), seen = Object.keys(C.seen), last = allTx().filter(t => t.via).sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 5), opt = id => open.map(a => '<option value="' + a.id + '"' + (a.id === id ? " selected" : "") + '>' + esc(a.name) + '</option>').join(""), sysL = NV_SYS[nvDev.sys] ? nvDev.sys : "en", Y = Object.assign(nvSys(), { act: NV_ACT[0][1][sysL] });
  const left = nvDev.exp ? dayDiff(nvDev.exp, todayStr()) : 99, sign = left > 9 ? "" : '<div class="' + (left < 3 ? "warnbox" : "card") + '" style="margin:0 0 12px;font-size:14px" data-noi18n>' + esc(LT("Підпис застосунку діє до {d}. Оновіть його раніше, інакше записи зупиняться. Дані залишаться.", { d: dMon(nvDev.exp) })) + '</div>';
  openSheet(L("«Команди», Siri й віджети"), sign + '<div class="card nv-c" data-noi18n><b>' + L("Оплати Apple Pay записуються самі") + '</b><ol><li>' + nvSteps(Y).map(esc).join("</li><li>") + '</li></ol><button type="button" class="btn wide" id="nvOpenC">' + esc(LT("Відкрити «{app}»", Y)) + '</button><p class="muted">' + esc(LT("Увімкніть {data}, інакше сума може не дійти.", Y)) + '</p></div>' +
    '<div class="card lst" id="nvAsk" hidden><button type="button" class="li" style="width:100%;text-align:left"><span class="t">' + L("Дозволити сповіщення") + '<small>' + L("Після кожної оплати: що записано й скільки лишилось") + '</small></span><span class="chev">' + IC.chev + '</span></button></div>' +
    '<h3 class="lh">' + L("Куди записувати") + '</h3><div class="card lst"><label class="li static"><span class="t">' + L("Типовий рахунок") + '<small>' + L("Якщо в дії рахунок не вибрано") + '</small></span><select id="nvAcc" class="nv-s">' + opt(nvMainAcc()) + '</select></label>' + seen.map((k, i) => '<label class="li static"><span class="t" data-noi18n>' + esc(C.seen[k]) + '<small>' + esc(L("Картка в Гаманці")) + '</small></span><select class="nv-s" data-card="' + i + '">' + opt(nvAcc({ card: C.seen[k] })) + '</select></label>').join("") + '</div>' +
    '<h3 class="lh">' + L("Що вміють «Команди»") + '</h3><div class="card lst nv-a" data-noi18n>' + NV_ACT.map(a => '<div class="li static"><i>' + a[0] + '</i><span class="t">' + esc(a[1][sysL]) + '<small>' + L(a[2]) + '</small></span></div>').join("") + '</div>' +
    '<h3 class="lh">' + L("Віджети й кнопки") + '</h3><div class="card" style="font-size:14px" data-noi18n>' + esc(LT("Утримуйте порожнє місце на початковому екрані → {wid} → «{me}». Кнопку «Нова витрата» можна поставити в Пункт керування, на екран блокування або на кнопку дії (iOS 18 і новіші).", Y)) + '</div>' +
    (last.length ? '<h3 class="lh">' + L("Останні записи з «Команд»") + '</h3><div class="card lst">' + last.map(t => '<div class="li static"><span class="t" data-noi18n>' + esc(t.to ? nvAccNm(t.to) : t.payee || (catById(t.cat) || {}).name || "—") + '<small>' + esc(shortDate(t.date) + (t.cat && catById(t.cat) ? " · " + catById(t.cat).name : t.to || t.cat ? "" : " · " + L("без категорії"))) + '</small></span><b class="num">' + eur(t.amt) + '</b></div>').join("") + '</div>' : ""), el => {
    const ask = q(el, "#nvAsk"); NB("notify", { ask: false }).then(r => { ask.hidden = !!(r && r.ok); }, () => {});
    ask.onclick = async () => { const r = await NB("notify", { ask: true }).catch(() => null); if (r && r.ok){ ask.hidden = true; toast(L("Готово: після оплати прийде сповіщення")); } else toast(LT("Дозвольте сповіщення: {x}", { x: nvSys().bell })); };
    q(el, "#nvOpenC").onclick = () => NB("open", { url: "shortcuts://" }).catch(() => toast(LT("Відкрийте «{app}» вручну", Y)));
    el.addEventListener("change", e => { const s = e.target.closest("select"); if (!s) return; const N = nvCfg(); if (s.id === "nvAcc") N.acc = s.value; else N.cards = Object.assign({}, N.cards, { [seen[+s.dataset.card]]: s.value }); S.meta.nv = N; markDirty("meta"); note(L("Рахунок для «Команд»")); haptic(); toast(L("Збережено")); });
  });
};
const nvSet0 = settingsSheet; settingsSheet = function(){ nvSet0(); const e = document.querySelector(".sheet #sShort .t"); if (e) e.innerHTML = L("«Команди», Siri й віджети") + "<small>" + L("Записувати оплати самостійно, голосом або кнопкою") + "</small>"; };
