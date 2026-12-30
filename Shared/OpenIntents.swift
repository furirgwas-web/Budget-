import AppIntents
import Foundation

/// Куди перейти, коли застосунок відкрили з віджета, кнопки, «Команд» або сповіщення.
final class Router {
    static let shared = Router()
    static let changed = Notification.Name("budget.route")
    private let lock = NSLock()
    private var pending: [String: Any]?

    func open(_ route: [String: Any]) {
        lock.lock(); pending = route; lock.unlock()
        DispatchQueue.main.async { NotificationCenter.default.post(name: Router.changed, object: nil) }
    }

    func take() -> [String: Any]? {
        lock.lock(); defer { lock.unlock() }
        let r = pending
        pending = nil
        return r
    }

    /// budget://add?amt=12,50&payee=Lidl · budget://say?text=… · budget://tab?id=rep · budget://due
    static func route(_ url: URL) -> [String: Any]? {
        guard url.scheme?.lowercased() == "budget", let c = URLComponents(url: url, resolvingAgainstBaseURL: false) else { return nil }
        var r: [String: Any] = ["to": (c.host ?? "").isEmpty ? "tab" : c.host!.lowercased()]
        for q in c.queryItems ?? [] { if q.name != "to", let v = q.value { r[q.name] = v } }
        return r
    }
}

/// Відкриває форму «Нова витрата». Потрібен і застосунку, і кнопці в Пункті керування.
struct OpenAddIntent: AppIntent {
    static var title: LocalizedStringResource = "Відкрити «Нова витрата»"
    static var description = IntentDescription("Відкриває застосунок одразу на формі нової витрати.", categoryName: "Відкрити")
    static var openAppWhenRun: Bool = true

    func perform() async throws -> some IntentResult {
        Router.shared.open(["to": "add"])
        return .result()
    }
}
