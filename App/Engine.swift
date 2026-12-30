import Foundation
import JavaScriptCore

/// Рушій: виконує той самий код програми без екрана (JavaScriptCore), тож «Команди» рахують так само, як сам бюджет.
final class Engine {
    static let shared = Engine()

    struct Failure: LocalizedError {
        let text: String
        var errorDescription: String? { text }
    }

    private let queue = DispatchQueue(label: "budget.engine", qos: .userInitiated)
    private var context: JSContext?

    /// Виконати дію над збереженими даними разом із чергою, яку програма ще не перенесла.
    func run(_ op: String, _ arg: [String: Any] = [:]) throws -> [String: Any] {
        try queue.sync {
            let data = Store.loadData() ?? ""
            let ctx = try make(needsWords: Words.system != "uk" || Prefs.lang != "uk")
            var thrown: String?
            ctx.exceptionHandler = { _, e in thrown = e?.toString() ?? "?" }
            let a = String(data: try JSONSerialization.data(withJSONObject: arg), encoding: .utf8) ?? "{}"
            let r = ctx.objectForKeyedSubscript("BUDGET")?.call(withArguments: [op, a, data, Inbox.shared.json(), Prefs.hide, Words.system])
            if let thrown { context = nil; throw Failure(text: thrown) }
            guard let s = r?.toString(), let d = s.data(using: .utf8), let o = (try JSONSerialization.jsonObject(with: d)) as? [String: Any] else { throw Failure(text: "порожня відповідь") }
            return o
        }
    }

    func drop() { queue.async { self.context = nil } }

    private var hasWords = false
    private func make(needsWords: Bool) throws -> JSContext {
        if let context, hasWords || !needsWords { return context }
        guard let ctx = JSContext() else { throw Failure(text: "JSContext") }
        var thrown: String?
        ctx.exceptionHandler = { _, e in thrown = e?.toString() ?? "?" }
        for name in needsWords ? ["i18n", "engine"] : ["engine"] {
            guard let u = Bundle.main.url(forResource: name, withExtension: "js", subdirectory: "web"), let js = try? String(contentsOf: u, encoding: .utf8) else { throw Failure(text: "немає \(name).js") }
            if name == "i18n" { ctx.evaluateScript("var window = this;") }
            ctx.evaluateScript(js, withSourceURL: u)
            if let thrown { throw Failure(text: thrown) }
        }
        context = ctx
        hasWords = needsWords
        return ctx
    }
}
