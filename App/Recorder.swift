import Foundation

/// Відповідь дії: її показують «Команди», вимовляє Siri, а після автоматизації — сповіщення.
struct Reply {
    var ok = true
    var id = ""
    var title = ""
    var sub = ""
    var icon = ""
    var msg = ""        // мовою iPhone: каже Siri, показують «Команди»
    var text = ""       // те саме мовою програми
    var cents: Double = 0
    var left: Double?
    var value: Double = 0
    var items: [(name: String, cents: Double, date: String)] = []

    init(_ r: [String: Any]) {
        ok = r["ok"] as? Bool ?? false
        title = r["title"] as? String ?? ""
        sub = r["sub"] as? String ?? ""
        icon = r["icon"] as? String ?? ""
        msg = r["msg"] as? String ?? ""
        text = r["text"] as? String ?? msg
        cents = (r["amt"] as? NSNumber)?.doubleValue ?? 0
        left = (r["left"] as? NSNumber)?.doubleValue
        value = (r["v"] as? NSNumber)?.doubleValue ?? 0
        items = (r["items"] as? [[String: Any]] ?? []).map { (($0["n"] as? String) ?? "", ($0["amt"] as? NSNumber)?.doubleValue ?? 0, ($0["d"] as? String) ?? "") }
    }

    init(msg: String, text: String, title: String) { self.msg = msg; self.text = text; self.title = title }
}

/// Помилка, яку «Команди» покажуть людині словами.
struct Say: Error, CustomLocalizedStringResourceConvertible {
    let text: String
    var localizedStringResource: LocalizedStringResource { LocalizedStringResource(stringLiteral: text) }
}

enum Recorder {
    /// Записати: рушій розбирає й перевіряє, черга зберігає, програма переносить у бюджет. Запис не губиться, навіть якщо рушій не впорався.
    @discardableResult
    static func add(_ fields: [String: Any?]) throws -> Reply {
        var item: [String: Any] = ["id": UUID().uuidString, "ts": Int(Date().timeIntervalSince1970 * 1000), "date": Dates.key(Date()), "src": "cmd"]
        for (k, v) in fields { if let v { item[k] = v } }
        let r: [String: Any]
        do { r = try Engine.shared.run("add", item) } catch {
            guard Store.loadData() != nil else { throw Say(text: Words.t("Спершу відкрийте «Мій бюджет» і створіть бюджет.", Words.system)) }
            try Inbox.shared.add(item)
            let k = "Записано. Відкрийте програму, щоб перевірити."
            return Reply(msg: Words.t(k, Words.system), text: Words.t(k, Prefs.lang), title: item["payee"] as? String ?? item["text"] as? String ?? "")
        }
        var reply = Reply(r)
        guard reply.ok else { throw Say(text: reply.msg) }
        reply.id = item["id"] as? String ?? ""
        if let resolved = r["item"] as? [String: Any] { try Inbox.shared.add(resolved) }      // без запису — це було запитання, а не витрата
        if let s = r["snap"] { Refresher.apply(s) }
        return reply
    }

    /// Запитати рушій, нічого не змінюючи.
    static func ask(_ op: String, _ arg: [String: Any] = [:]) throws -> (Reply, [String: Any]) {
        let r: [String: Any]
        do { r = try Engine.shared.run(op, arg) } catch { throw Say(text: Words.t("Не вдалося порахувати. Відкрийте програму й спробуйте ще раз.", Words.system)) }
        let reply = Reply(r)
        guard reply.ok else { throw Say(text: reply.msg) }
        return (reply, r)
    }
}
