import LocalAuthentication
import UIKit
import WebKit

/// Виклики програми до iPhone: файли, «Поділитися», Face ID, вібрація, черга з «Команд».
final class Bridge: NSObject, WKScriptMessageHandlerWithReply {
    weak var host: WebController?
    private let disk = DispatchQueue(label: "budget.disk", qos: .userInitiated)

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) async -> (Any?, String?) {
        guard message.frameInfo.isMainFrame, let b = message.body as? [String: Any], let plugin = b["plugin"] as? String, let method = b["method"] as? String else { return (nil, "bad call") }
        let o = b["opts"] as? [String: Any] ?? [:]
        return await withCheckedContinuation { c in call(plugin, method, o) { v, e in c.resume(returning: (v, e)) } }
    }

    private func call(_ plugin: String, _ method: String, _ o: [String: Any], _ reply: @escaping (Any?, String?) -> Void) {
        switch plugin + "." + method {
        case "Filesystem.readFile": read(o, reply)
        case "Filesystem.writeFile": write(o, reply)
        case "Share.share": share(o, reply)
        case "NativeBiometric.isAvailable":
            reply(["isAvailable": LAContext().canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: nil)], nil)
        case "NativeBiometric.verifyIdentity":
            let c = LAContext()
            c.localizedFallbackTitle = ""
            c.evaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, localizedReason: o["reason"] as? String ?? "Мій бюджет") { ok, e in reply(ok ? ["ok": true] : nil, ok ? nil : (e?.localizedDescription ?? "cancel")) }
        case "Haptics.impact":
            UIImpactFeedbackGenerator(style: .light).impactOccurred()
            reply(["ok": true], nil)
        case "Budget.ready":
            prefs(o)
            Refresher.soon(0.2)
            host?.ready()
            Notifier.remindSignature()
            let exp: String = Paths.shortSignature(Paths.profile).map(Dates.key) ?? ""
            reply(["route": Router.shared.take() ?? NSNull(), "exp": exp, "sys": Words.system, "os": ProcessInfo.processInfo.operatingSystemVersion.majorVersion,
                   "name": Bundle.main.object(forInfoDictionaryKey: "CFBundleDisplayName") as? String ?? ""], nil)
        case "Budget.prefs":
            prefs(o)
            Refresher.soon(0.1)
            reply(["ok": true], nil)
        case "Budget.inbox": reply(["items": Inbox.shared.items()], nil)
        case "Budget.ack":
            Inbox.shared.ack(o["ids"] as? [String] ?? [])
            Refresher.soon(0.2)
            reply(["ok": true], nil)
        case "Budget.notify": Notifier.allow(ask: o["ask"] as? Bool ?? false) { if $0 { Notifier.remindSignature() }; reply(["ok": $0], nil) }
        case "Budget.open":
            guard let s = o["url"] as? String, let u = URL(string: s), ["https", "http", "shortcuts", "mailto"].contains(u.scheme?.lowercased() ?? "") else { return reply(nil, "bad url") }
            UIApplication.shared.open(u) { reply($0 ? ["ok": true] : nil, $0 ? nil : "not opened") }
        default: reply(nil, "unknown call \(plugin).\(method)")
        }
    }

    private func prefs(_ o: [String: Any]) {
        if let h = o["hide"] as? NSNumber { Prefs.hide = h.boolValue }
        if let l = o["lang"] as? String, l != Prefs.lang { Prefs.lang = l; Notifier.prepare() }
    }

    // MARK: файли

    private func isData(_ o: [String: Any]) -> Bool { o["directory"] as? String == "LIBRARY" && o["path"] as? String == "budget/data.json" }

    private func read(_ o: [String: Any], _ reply: @escaping (Any?, String?) -> Void) {
        guard isData(o) else { return reply(nil, "no such file") }
        disk.async { if let s = Store.loadData() { reply(["data": s], nil) } else { reply(nil, "File does not exist") } }
    }

    private func write(_ o: [String: Any], _ reply: @escaping (Any?, String?) -> Void) {
        guard let text = o["data"] as? String else { return reply(nil, "no data") }
        if isData(o) {
            let task = UIApplication.shared.beginBackgroundTask(expirationHandler: nil)      // щоб встигнути зберегти, коли застосунок саме згортають
            disk.async {
                if text == "{}" { Inbox.shared.clear() }
                do { try Store.saveData(text); reply(["uri": Store.dataURL.absoluteString], nil) } catch { reply(nil, error.localizedDescription) }
                Refresher.soon()
                DispatchQueue.main.asyncAfter(deadline: .now() + 3) { UIApplication.shared.endBackgroundTask(task) }
            }
            return
        }
        guard o["directory"] as? String == "CACHE", let name = (o["path"] as? String).map({ ($0 as NSString).lastPathComponent }), !name.isEmpty else { return reply(nil, "bad path") }
        disk.async {
            let dir = FileManager.default.temporaryDirectory.appendingPathComponent("share", isDirectory: true)
            try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
            let u = dir.appendingPathComponent(name)
            do { try Data(text.utf8).write(to: u, options: .atomic); reply(["uri": u.absoluteString], nil) } catch { reply(nil, error.localizedDescription) }
        }
    }

    private func share(_ o: [String: Any], _ reply: @escaping (Any?, String?) -> Void) {
        guard let s = o["url"] as? String, let u = URL(string: s), u.isFileURL, let host else { return reply(nil, "no file") }
        let vc = UIActivityViewController(activityItems: [u], applicationActivities: nil)
        vc.completionWithItemsHandler = { _, done, _, e in reply(done ? ["ok": true] : nil, done ? nil : (e?.localizedDescription ?? "Share canceled")) }
        vc.popoverPresentationController?.sourceView = host.view
        host.present(vc, animated: true)
    }
}
