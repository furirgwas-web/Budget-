import Foundation

/// Знімок бюджету, який готує рушій: з нього беруть дані віджети й списки у «Командах». Суми — у центах.
struct Snapshot: Codable {
    struct Account: Codable { var id: String; var n: String; var t: String; var b: Double; var main: Int; var s: [String]? }
    struct Debt: Codable { var id: String; var n: String; var b: Double; var amt: Double; var end: String }
    struct Category: Codable { var id: String; var n: String; var i: String; var g: String; var k: String; var left: Double; var plan: Double; var next: Double; var use: Int; var s: [String]? }
    struct Item: Codable { var n: String; var amt: Double; var d: String }
    struct Wave: Codable { var from: String; var to: String; var sum: Double; var label: String; var items: [Item] }
    struct Day: Codable { var d: String; var left: Double; var total: Double; var days: Int; var sub: String }
    struct Note: Codable { var id: String; var date: String; var title: String; var body: String }

    var v: Int
    var ver: String
    var lang: String
    var day: String
    var month: String
    var cash: Double
    var accs: [Account]
    var debts: [Debt]
    var debt: Double
    var cats: [Category]
    var due: [Wave]
    var notes: [Note]
    var days: [Day]
    var hide: Int

    static let file = "snapshot.json"

    /// Застосунок читає свою копію, віджет — зі спільної теки.
    static func load() -> Snapshot? {
        for dir in [Paths.group, Paths.home].compactMap({ $0 }) {
            if let d = try? Data(contentsOf: dir.appendingPathComponent(file)), let s = try? JSONDecoder().decode(Snapshot.self, from: d) { return s }
        }
        return nil
    }

    func save() {
        guard let d = try? JSONEncoder().encode(self) else { return }
        for dir in [Paths.home, Paths.group].compactMap({ $0 }) {
            try? d.write(to: dir.appendingPathComponent(Snapshot.file), options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
        }
    }

    static func remove() {
        for dir in [Paths.home, Paths.group].compactMap({ $0 }) { try? FileManager.default.removeItem(at: dir.appendingPathComponent(file)) }
    }

    /// «Сьогодні можна витратити» на потрібний день: знімок рахує тиждень наперед.
    func day(for date: Date) -> Day? {
        let k = Dates.key(date)
        return days.first { $0.d == k } ?? days.last
    }

    /// Залишок категорії: після першого числа — вже наступного місяця.
    func left(_ c: Category, on date: Date) -> Double { Dates.key(date).hasPrefix(month) ? c.left : c.next }
}

enum Dates {
    static let format: DateFormatter = {
        let f = DateFormatter()
        f.calendar = Calendar(identifier: .gregorian)
        f.locale = Locale(identifier: "en_US_POSIX")
        f.dateFormat = "yyyy-MM-dd"
        return f
    }()
    static func key(_ d: Date) -> String { format.string(from: d) }
    static func date(_ s: String) -> Date? { format.date(from: s) }
}

enum Money {
    static func locale(_ lang: String) -> Locale { Locale(identifier: lang == "de" ? "de_DE" : lang == "en" ? "en_GB" : "uk_UA") }
    /// 1234 → «12,34 €»; whole — без копійок, коли сума й так велика (для вузьких віджетів).
    static func text(_ cents: Double, lang: String, hide: Bool = false, whole: Bool = false) -> String {
        if hide { return "••• €" }
        let f = NumberFormatter()
        f.locale = locale(lang)
        f.numberStyle = .decimal
        f.minimumFractionDigits = whole ? 0 : 2
        f.maximumFractionDigits = whole ? 0 : 2
        let v = whole ? (cents / 100).rounded() : cents / 100
        return (v < 0 ? "−" : "") + (f.string(from: NSNumber(value: abs(v))) ?? "0") + "\u{00a0}€"
    }
}
