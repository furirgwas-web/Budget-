# Вигаданий бюджет для перевірок: дати рахуються від сьогодні. Справжніх даних тут немає.
import json, sys, datetime as dt
T = dt.date.today()
D = lambda n: (T - dt.timedelta(n)).isoformat()
def month(k):
    y, m = T.year, T.month + k
    while m < 1: y, m = y - 1, m + 12
    while m > 12: y, m = y + 1, m - 12
    return y, m
ym = lambda k: '%04d-%02d' % month(k)
groups = [
    {'id': 'g1', 'name': "Обов'язкові", 'cats': [{'id': 'rent', 'name': 'Оренда', 'icon': '🏠'}, {'id': 'net', 'name': 'Інтернет і мобільний', 'icon': '📱'}, {'id': 'move', 'name': 'Транспорт', 'icon': '🚇'}]},
    {'id': 'g2', 'name': 'Щоденні витрати', 'cats': [{'id': 'food', 'name': 'Продукти', 'icon': '🛒'}, {'id': 'cafe', 'name': 'Кафе та доставка', 'icon': '🍽️'}, {'id': 'home', 'name': 'Побутові товари', 'icon': '🧴'}, {'id': 'fun', 'name': 'Розваги', 'icon': '🎉'}]},
    {'id': 'g3', 'name': 'Цілі', 'cats': [{'id': 'safe', 'name': 'Подушка безпеки', 'icon': '🛟', 'target': {'type': 'balance', 'amt': 100000}}]},
    {'id': 'gd', 'name': 'Борги', 'debts': True, 'cats': [{'id': 'pphone', 'name': 'Погашення: Телефон', 'icon': '🧾', 'pay': 'phone', 'target': {'type': 'monthly', 'amt': 4000}}]}]
accounts = [{'id': 'giro', 'name': 'ING', 'type': 'checking'}, {'id': 'cash', 'name': 'Готівка', 'type': 'cash'}, {'id': 'phone', 'name': 'Телефон', 'type': 'debt', 'payCat': 'pphone'}]
tx, n = {}, [0]
def add(date, amt, acc, cat=None, payee='', **k):
    n[0] += 1; tx.setdefault(date[:7], []).append(dict({'id': 't%d' % n[0], 'ts': 1700000000000 + n[0], 'date': date, 'amt': amt, 'acc': acc, 'cat': cat, 'payee': payee, 'memo': ''}, **k))
s = ym(-3) + '-01'
add(s, 21000, 'giro', 'rta', 'Початковий баланс', sys='start'); add(s, 32000, 'cash', 'rta', 'Початковий баланс', sys='start'); add(s, -36000, 'phone', None, 'Початковий борг', sys='start')
for k in range(-3, 1):
    m = ym(k)
    for d, a, c, p in ((1, 128000, 'rta', 'Зарплата'), (1, -48000, 'rent', 'Hausverwaltung'), (2, -2999, 'net', 'O2'), (2, -4300, 'move', 'MVG')):
        if '%s-%02d' % (m, d) <= T.isoformat(): add('%s-%02d' % (m, d), a, 'giro', c, p)
    if '%s-05' % m <= T.isoformat(): add('%s-05' % m, -4000, 'giro', None, '', to='phone')
shops = [('Lidl', 'food', 2340), ('REWE', 'food', 1185), ('dm', 'home', 865), ('Backwerk', 'cafe', 420), ('Aldi', 'food', 1790), ('Kino', 'fun', 1250), ('Lidl', 'food', 990), ('Vapiano', 'cafe', 1480)]
for i in range(1, 84, 2):
    if D(i) >= s: p, c, a = shops[(i // 2) % len(shops)]; add(D(i), -(a + i * 7 % 90), 'giro' if i % 5 else 'cash', c, p)
plan = {'rent': 48000, 'net': 2999, 'move': 4300, 'food': 26000, 'cafe': 9000, 'home': 4000, 'fun': 5000, 'safe': 10000, 'pphone': 4000}
meta = {'v': 1, 'mig': 3, 'lang': 'uk', 'accounts': accounts, 'groups': groups, 'assigned': {ym(k): dict(plan) for k in range(-3, 1)}, 'payeeCat': {p: c for p, c, _ in shops}, 'sched': [{'id': 's1', 'amt': -48000, 'acc': 'giro', 'cat': 'rent', 'payee': 'Hausverwaltung', 'memo': '', 'freq': 'monthly', 'next': ym(1) + '-01', 'day': 1}]}
json.dump({'meta': meta, 'tx': tx}, sys.stdout, ensure_ascii=False)
