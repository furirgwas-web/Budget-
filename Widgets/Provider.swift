import SwiftUI
import WidgetKit

struct Entry: TimelineEntry {
    let date: Date
    let snap: Snapshot?

    var lang: String { snap?.lang ?? Words.system }
    var hidden: Bool { snap?.hide == 1 }
    func money(_ c: Double, whole: Bool = false) -> String { Money.text(c, lang: lang, hide: hidden, whole: whole) }
    func t(_ key: String, _ values: [String: String] = [:]) -> String { Words.t(key, lang, values) }
}

/// Віджет не рахує сам: показує знімок, який застосунок оновлює після кожної зміни. Наступні дні вже пораховано наперед.
struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> Entry { Entry(date: Date(), snap: .sample) }

    func getSnapshot(in context: Context, completion: @escaping (Entry) -> Void) {
        completion(Entry(date: Date(), snap: Snapshot.load() ?? (context.isPreview ? .sample : nil)))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> Void) {
        let s = Snapshot.load(), now = Date(), cal = Calendar.current
        var list = [Entry(date: now, snap: s)]
        for i in 1...6 {
            if let d = cal.date(byAdding: .day, value: i, to: cal.startOfDay(for: now)) { list.append(Entry(date: d, snap: s)) }
        }
        completion(Timeline(entries: list, policy: .atEnd))
    }
}

extension Snapshot {
    /// Вигаданий приклад для галереї віджетів.
    static var sample: Snapshot {
        let l = Words.system, w = { (k: String) in Words.t(k, l) }, now = Date(), d = { (n: Int) in Dates.key(now.addingTimeInterval(Double(n) * 86_400)) }
        return Snapshot(
            v: 1, ver: "", lang: l, day: d(0), month: String(d(0).prefix(7)), cash: 64_250, accs: [], debts: [], debt: 82_000,
            cats: [
                .init(id: "1", n: w("Продукти"), i: "🛒", g: "", k: "life", left: 8_640, plan: 20_000, next: 20_000, use: 9),
                .init(id: "2", n: w("Кафе та доставка"), i: "🍽️", g: "", k: "life", left: 2_150, plan: 5_000, next: 5_000, use: 6),
                .init(id: "3", n: w("Розваги"), i: "🎉", g: "", k: "life", left: 3_000, plan: 4_000, next: 4_000, use: 4),
                .init(id: "4", n: w("Одяг"), i: "👕", g: "", k: "life", left: 1_200, plan: 6_000, next: 6_000, use: 2),
            ],
            due: [.init(from: d(3), to: d(5), sum: 21_480, label: "", items: [.init(n: "O2", amt: 2_999, d: d(3)), .init(n: "Fitness", amt: 2_491, d: d(3)), .init(n: "iPhone", amt: 15_990, d: d(5))])],
            notes: [], days: [.init(d: d(0), left: 1_840, total: 49_680, days: 27, sub: "")], hide: 0)
    }
}

extension Color {
    static let budget = Color(uiColor: UIColor { $0.userInterfaceStyle == .dark ? UIColor(red: 0.16, green: 0.56, blue: 1, alpha: 1) : UIColor(red: 0, green: 0.443, blue: 0.89, alpha: 1) })
}

/// Порожній стан.
struct Empty: View {
    let icon: String
    let text: String

    var body: some View {
        VStack(spacing: 6) {
            Image(systemName: icon).font(.title2).foregroundStyle(.secondary)
            Text(text).font(.caption).multilineTextAlignment(.center).foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}
