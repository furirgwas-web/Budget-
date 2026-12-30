import SwiftUI
import UIKit
import UserNotifications

@main
struct MiyBudzhetApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) private var delegate

    var body: some Scene {
        WindowGroup {
            WebScreen()
                .ignoresSafeArea()
                .onOpenURL { Links.open($0) }
        }
    }
}

final class AppDelegate: NSObject, UIApplicationDelegate {
    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        #if DEBUG
        Demo.prepare()
        #endif
        UNUserNotificationCenter.current().delegate = Notifier.shared
        Notifier.prepare()
        Notifier.remindSignature()
        application.shortcutItems = [
            UIApplicationShortcutItem(type: "add", localizedTitle: Words.t("Нова витрата", Words.system), localizedSubtitle: nil, icon: UIApplicationShortcutIcon(systemImageName: "plus.circle")),
            UIApplicationShortcutItem(type: "say", localizedTitle: Words.t("Одним реченням", Words.system), localizedSubtitle: nil, icon: UIApplicationShortcutIcon(systemImageName: "text.bubble")),
            UIApplicationShortcutItem(type: "due", localizedTitle: Words.t("Найближчі списання", Words.system), localizedSubtitle: nil, icon: UIApplicationShortcutIcon(systemImageName: "calendar")),
        ]
        return true
    }

    func application(_ application: UIApplication, configurationForConnecting session: UISceneSession, options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        if let s = options.shortcutItem { Router.shared.open(["to": s.type]) }
        let c = UISceneConfiguration(name: nil, sessionRole: session.role)
        c.delegateClass = SceneDelegate.self
        return c
    }
}

/// Швидкі дії з іконки, коли застосунок уже відкритий.
final class SceneDelegate: NSObject, UIWindowSceneDelegate {
    func windowScene(_ windowScene: UIWindowScene, performActionFor item: UIApplicationShortcutItem, completionHandler: @escaping (Bool) -> Void) {
        Router.shared.open(["to": item.type])
        completionHandler(true)
    }
}

enum Links {
    /// Посилання budget://… або файл (копія бюджету, виписка, звіт PayPal), відкритий у застосунку.
    static func open(_ url: URL) {
        if let r = Router.route(url) { return Router.shared.open(r) }
        guard url.isFileURL else { return }
        let access = url.startAccessingSecurityScopedResource()
        defer { if access { url.stopAccessingSecurityScopedResource() } }
        guard let d = try? Data(contentsOf: url), d.count < 20_000_000 else { return }
        let text = String(data: d, encoding: .utf8) ?? String(data: d, encoding: .windowsCP1252) ?? ""
        Router.shared.open(["to": "file", "name": url.lastPathComponent, "text": text])
    }
}

#if DEBUG
/// Лише для перевірок у симуляторі: вигадані дані або порожній початок. У готовий застосунок не потрапляє.
enum Demo {
    private static let env = ProcessInfo.processInfo.environment

    static func prepare() {
        guard env["BUDGET_DEMO"] != nil || env["BUDGET_EMPTY"] != nil else { return }
        for f in (try? FileManager.default.contentsOfDirectory(at: Paths.home, includingPropertiesForKeys: nil)) ?? [] { try? FileManager.default.removeItem(at: f) }
        if let json = env["BUDGET_DEMO"] { try? Store.saveData(json) }
    }

    static let script: String? = env["BUDGET_DEMO"] != nil || env["BUDGET_EMPTY"] != nil ? "if (!sessionStorage.demo){ localStorage.clear(); sessionStorage.demo = 1; localStorage.setItem('budget-lang', 'uk'); }" : nil
}
#endif
