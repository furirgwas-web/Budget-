import SwiftUI
import UIKit
import WebKit

/// Віддає сторінці файли з самого застосунку: budget-app://localhost/index.html. Інтернет для цього не потрібен.
final class BundleScheme: NSObject, WKURLSchemeHandler {
    static let name = "budget-app"
    static let start = URL(string: "budget-app://localhost/index.html")!
    private let types = ["html": "text/html", "js": "text/javascript", "css": "text/css", "png": "image/png", "json": "application/json", "svg": "image/svg+xml"]

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url, let root = Bundle.main.url(forResource: "web", withExtension: nil)?.standardizedFileURL else { return task.didFailWithError(URLError(.badURL)) }
        let file = root.appendingPathComponent(url.path.isEmpty || url.path == "/" ? "index.html" : url.path).standardizedFileURL
        guard file.path.hasPrefix(root.path + "/"), let data = try? Data(contentsOf: file) else { return task.didFailWithError(URLError(.fileDoesNotExist)) }
        let type = types[file.pathExtension.lowercased()] ?? "application/octet-stream"
        let head = ["Content-Type": type.hasPrefix("image/png") ? type : type + "; charset=utf-8", "Content-Length": String(data.count), "Cache-Control": "no-cache"]
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: head)!)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

/// Екран програми.
final class WebController: UIViewController, WKNavigationDelegate, WKUIDelegate {
    private var web: WKWebView!
    private let icon = UIImageView(image: UIImage(named: "LaunchIcon"))
    private let bridge = Bridge()
    private var watch: [NSObjectProtocol] = []
    private var loaded = false

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(named: "Launch")
        icon.contentMode = .center
        icon.frame = view.bounds
        icon.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(icon)        // та сама іконка, що й на екрані запуску: поки сторінка завантажується, порожнечі немає
        let c = WKWebViewConfiguration()
        c.setURLSchemeHandler(BundleScheme(), forURLScheme: BundleScheme.name)
        c.userContentController.addScriptMessageHandler(bridge, contentWorld: .page, name: "budget")
        if let u = Bundle.main.url(forResource: "bridge", withExtension: "js"), let js = try? String(contentsOf: u, encoding: .utf8) {
            c.userContentController.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        #if DEBUG
        if let s = Demo.script { c.userContentController.addUserScript(WKUserScript(source: s, injectionTime: .atDocumentStart, forMainFrameOnly: true)) }
        #endif
        bridge.host = self
        web = WKWebView(frame: view.bounds, configuration: c)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.navigationDelegate = self
        web.uiDelegate = self
        web.isOpaque = false
        web.backgroundColor = .clear
        web.scrollView.backgroundColor = .clear
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.allowsLinkPreview = false
        #if DEBUG
        web.isInspectable = true
        #endif
        view.addSubview(web)
        let nc = NotificationCenter.default
        watch = [
            nc.addObserver(forName: Router.changed, object: nil, queue: .main) { [weak self] _ in self?.deliver() },
            nc.addObserver(forName: Inbox.changed, object: nil, queue: .main) { [weak self] _ in self?.send(["type": "inbox"]) },
            nc.addObserver(forName: UIResponder.keyboardWillChangeFrameNotification, object: nil, queue: .main) { [weak self] n in self?.keyboard(n) },
            nc.addObserver(forName: UIApplication.didReceiveMemoryWarningNotification, object: nil, queue: .main) { _ in Engine.shared.drop() },
        ]
    }

    /// Сторінку вантажимо, коли вже відомо, скільки місця займають годинник і камера: інакше заголовок на мить стрибає під них.
    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        guard !loaded, let w = view.window else { return }
        loaded = true
        let top = Int(max(view.safeAreaInsets.top, w.safeAreaInsets.top))
        web.configuration.userContentController.addUserScript(WKUserScript(source: "document.documentElement.style.setProperty('--sat', '\(top)px')", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        web.load(URLRequest(url: BundleScheme.start))
    }

    deinit { watch.forEach(NotificationCenter.default.removeObserver) }

    /// Сторінка показала себе — іконка запуску більше не потрібна.
    func ready() { icon.removeFromSuperview() }

    /// Клавіатура не накриває програму: сторінка стискається до її верхнього краю, і аркуш із кнопкою «Зберегти» лишається видимим.
    private func keyboard(_ n: Notification) {
        guard let end = n.userInfo?[UIResponder.keyboardFrameEndUserInfoKey] as? CGRect, view.window != nil else { return }
        let full = view.bounds.height, top = view.convert(end, from: nil).minY, open = top < full - 1 && presentedViewController == nil
        let frame = CGRect(x: 0, y: 0, width: view.bounds.width, height: open ? max(220, top) : full)
        guard frame != web.frame else { return }
        web.evaluateJavaScript("document.documentElement.classList.toggle('kb', \(open))", completionHandler: nil)
        UIView.animate(withDuration: n.userInfo?[UIResponder.keyboardAnimationDurationUserInfoKey] as? Double ?? 0.25) { self.web.frame = frame }
    }

    /// Програма ще не готова — маршрут почекає: вона сама забере його викликом Budget.ready.
    private func deliver() {
        web.evaluateJavaScript("!!window.budgetReady") { [weak self] v, _ in
            guard v as? Bool == true, let r = Router.shared.take() else { return }
            self?.send(["type": "route", "route": r])
        }
    }

    private func send(_ detail: [String: Any]) {
        guard let d = try? JSONSerialization.data(withJSONObject: detail), let s = String(data: d, encoding: .utf8) else { return }
        web.evaluateJavaScript("window.dispatchEvent(new CustomEvent('budget-native', { detail: \(s) }))", completionHandler: nil)
    }

    // MARK: навігація

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction) async -> WKNavigationActionPolicy {
        guard let u = action.request.url else { return .cancel }
        if [BundleScheme.name, "about", "blob", "data"].contains(u.scheme ?? "") { return .allow }
        if ["https", "http", "mailto", "shortcuts"].contains(u.scheme ?? "") { await UIApplication.shared.open(u) }
        return .cancel
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let u = action.request.url, ["https", "http", "mailto"].contains(u.scheme ?? "") { UIApplication.shared.open(u) }
        return nil
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.load(URLRequest(url: BundleScheme.start)) }

    // MARK: прості вікна сторінки

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo) async { _ = await ask(message, cancel: false) }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo) async -> Bool { await ask(message, cancel: true) }

    private func ask(_ message: String, cancel: Bool) async -> Bool {
        await withCheckedContinuation { c in
            let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
            if cancel { a.addAction(UIAlertAction(title: Words.t("Скасувати", Prefs.lang), style: .cancel) { _ in c.resume(returning: false) }) }
            a.addAction(UIAlertAction(title: "OK", style: .default) { _ in c.resume(returning: true) })
            present(a, animated: true)
        }
    }
}

struct WebScreen: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> WebController { WebController() }
    func updateUIViewController(_ controller: WebController, context: Context) {}
}
