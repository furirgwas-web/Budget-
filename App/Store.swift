import Foundation
import WidgetKit

/// Налаштування самого застосунку (не бюджету).
enum Prefs {
    private static let d = UserDefaults.standard
    static var hide: Bool {
        get { d.bool(forKey: "hide") }
        set { d.set(newValue, forKey: "hide") }
    }
    static var names: String {
        get { d.string(forKey: "names") ?? "" }
        set { d.set(newValue, forKey: "names") }
    }
    static var lang: String {
        get { d.string(forKey: "lang") ?? "uk" }
        set { d.set(newValue, forKey: "lang") }
    }
}

/// Файл із даними бюджету. Пише його лише програма; «Команди» кладуть записи в чергу.
enum Store {
    private static let lock = NSLock()
    static let dataURL = Paths.home.appendingPathComponent("data.json")
    static let historyURL = Paths.home.appendingPathComponent("history", isDirectory: true)

    static func loadData() -> String? {
        lock.lock(); defer { lock.unlock() }
        return try? String(contentsOf: dataURL, encoding: .utf8)
    }

    static func saveData(_ json: String) throws {
        lock.lock(); defer { lock.unlock() }
        if json == "{}" { try? FileManager.default.removeItem(at: historyURL) } else { keepYesterday() }      // «Видалити всі дані» прибирає й щоденні копії
        try Data(json.utf8).write(to: dataURL, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
    }

    /// Перше збереження дня: стан до нього лишаємо копією. Зберігаємо 14 днів.
    private static func keepYesterday() {
        let fm = FileManager.default
        let today = historyURL.appendingPathComponent(Dates.key(Date()) + ".json")
        guard fm.fileExists(atPath: dataURL.path), !fm.fileExists(atPath: today.path) else { return }
        try? fm.createDirectory(at: historyURL, withIntermediateDirectories: true)
        try? fm.copyItem(at: dataURL, to: today)
        let all = ((try? fm.contentsOfDirectory(atPath: historyURL.path)) ?? []).filter { $0.hasSuffix(".json") }.sorted()
        for f in all.dropLast(14) { try? fm.removeItem(at: historyURL.appendingPathComponent(f)) }
    }
}

/// Черга записів із «Команд», Siri й автоматизацій. Запис зникає з неї лише тоді, коли програма його зберегла.
final class Inbox {
    static let shared = Inbox()
    static let changed = Notification.Name("budget.inbox")
    private let lock = NSLock()
    private let url = Paths.home.appendingPathComponent("inbox.json")

    func items() -> [[String: Any]] {
        lock.lock(); defer { lock.unlock() }
        return read()
    }

    func json() -> String {
        lock.lock(); defer { lock.unlock() }
        return (try? String(contentsOf: url, encoding: .utf8)) ?? "[]"
    }

    func add(_ item: [String: Any]) throws {
        lock.lock()
        do { try write(read() + [item]); lock.unlock() } catch { lock.unlock(); throw error }
        DispatchQueue.main.async { NotificationCenter.default.post(name: Inbox.changed, object: nil) }
    }

    func clear() {
        lock.lock(); defer { lock.unlock() }
        try? FileManager.default.removeItem(at: url)
    }

    func ack(_ ids: [String]) {
        lock.lock(); defer { lock.unlock() }
        let s = Set(ids)
        try? write(read().filter { !s.contains($0["id"] as? String ?? "") })
    }

    /// «Видалити запис» у сповіщенні: якщо він ще в черзі — просто прибрати, інакше попросити програму видалити.
    func undo(_ id: String) {
        lock.lock()
        let all = read()
        let rest = all.filter { $0["id"] as? String != id }
        try? write(rest.count < all.count ? rest : all + [["id": UUID().uuidString, "ts": Int(Date().timeIntervalSince1970 * 1000), "kind": "del", "target": id]])
        lock.unlock()
        DispatchQueue.main.async { NotificationCenter.default.post(name: Inbox.changed, object: nil) }
    }

    private func read() -> [[String: Any]] {
        guard let d = try? Data(contentsOf: url) else { return [] }
        return ((try? JSONSerialization.jsonObject(with: d)) as? [[String: Any]]) ?? []
    }

    private func write(_ a: [[String: Any]]) throws {
        try JSONSerialization.data(withJSONObject: a).write(to: url, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
    }
}

/// Знімок для віджетів і нагадування: оновлюються після кожної зміни.
enum Refresher {
    private static let queue = DispatchQueue(label: "budget.refresh", qos: .utility)
    private static var work: DispatchWorkItem?

    static func soon(_ delay: Double = 0.7) {
        queue.async {
            work?.cancel()
            let w = DispatchWorkItem { now() }
            work = w
            queue.asyncAfter(deadline: .now() + delay, execute: w)
        }
    }

    static func now() {
        guard let r = try? Engine.shared.run("snap") else { return }
        if let s = r["snap"] { return apply(s) }
        Snapshot.remove()        // бюджету немає: віджети й нагадування теж порожні
        WidgetCenter.shared.reloadAllTimelines()
        Notifier.plan([])
    }

    /// Зберегти знімок, оновити віджети й перепланувати нагадування.
    static func apply(_ json: Any) {
        guard let d = try? JSONSerialization.data(withJSONObject: json), let s = try? JSONDecoder().decode(Snapshot.self, from: d) else { return }
        s.save()
        WidgetCenter.shared.reloadAllTimelines()
        Notifier.plan(s.notes)
        // Siri знає назви категорій і рахунків; повідомляємо її лише тоді, коли вони змінилися
        let names = (s.cats.map(\.n) + s.accs.map(\.n) + s.debts.map(\.n)).joined(separator: "|")
        if names != Prefs.names { Prefs.names = names; BudgetShortcuts.updateAppShortcutParameters() }
    }
}
