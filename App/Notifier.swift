import Foundation
import UserNotifications

/// Сповіщення: що записала автоматизація і коли чекати на списання.
final class Notifier: NSObject, UNUserNotificationCenterDelegate {
    static let shared = Notifier()
    private static var center: UNUserNotificationCenter { .current() }

    static func allow(ask: Bool, _ done: @escaping (Bool) -> Void) {
        center.getNotificationSettings { s in
            switch s.authorizationStatus {
            case .authorized, .provisional, .ephemeral: done(true)
            case .notDetermined where ask: center.requestAuthorization(options: [.alert, .sound, .badge]) { ok, _ in done(ok) }
            default: done(false)
            }
        }
    }

    /// За день до кінця безкоштовного підпису: без нього застосунок і «Команди» зупиняться.
    static func remindSignature() {
        guard let end = Paths.shortSignature(Paths.profile), let day = Calendar.current.date(byAdding: .day, value: -1, to: end) else { return }
        var c = Calendar(identifier: .gregorian).dateComponents([.year, .month, .day], from: day)
        c.hour = 18
        let m = UNMutableNotificationContent()
        m.title = Words.t("Завтра закінчиться підпис застосунку", Prefs.lang)
        m.body = Words.t("Оновіть «Мій бюджет» тим самим способом, яким ставили. Не видаляйте його: дані залишаться.", Prefs.lang)
        m.sound = .default
        center.add(UNNotificationRequest(identifier: "sign", content: m, trigger: UNCalendarNotificationTrigger(dateMatching: c, repeats: false)))
    }

    /// Перепланувати всі нагадування про списання (список щоразу повний).
    static func plan(_ notes: [Snapshot.Note]) {
        center.getPendingNotificationRequests { old in
            center.removePendingNotificationRequests(withIdentifiers: old.map(\.identifier).filter { $0.hasPrefix("due-") })
            for n in notes.prefix(48) {
                guard let d = Dates.date(n.date) else { continue }
                var c = Calendar(identifier: .gregorian).dateComponents([.year, .month, .day], from: d)
                c.hour = 9
                let m = UNMutableNotificationContent()
                m.title = n.title
                m.body = n.body
                m.sound = .default
                m.userInfo = ["route": ["to": "due"]]
                center.add(UNNotificationRequest(identifier: n.id, content: m, trigger: UNCalendarNotificationTrigger(dateMatching: c, repeats: false)))
            }
        }
    }

    /// Кнопка в сповіщенні про оплату: Гаманець інколи повідомляє й про відхилену.
    static func prepare() {
        let undo = UNNotificationAction(identifier: "undo", title: Words.t("Видалити запис", Prefs.lang), options: [.destructive])
        center.setNotificationCategories([UNNotificationCategory(identifier: "pay", actions: [undo], intentIdentifiers: [])])
    }

    /// Коротке сповіщення після автоматизації. Дозволу немає — тихо нічого не показуємо.
    static func tell(_ title: String, _ body: String, route: [String: Any], item: String? = nil) {
        allow(ask: false) { ok in
            guard ok else { return }
            let m = UNMutableNotificationContent()
            m.title = title
            m.body = body
            m.userInfo = ["route": route, "item": item ?? ""]
            if item != nil { m.categoryIdentifier = "pay" }
            center.add(UNNotificationRequest(identifier: UUID().uuidString, content: m, trigger: nil))
        }
    }

    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification, withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        completionHandler([.banner, .list])
    }

    func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse, withCompletionHandler completionHandler: @escaping () -> Void) {
        let info = response.notification.request.content.userInfo
        if response.actionIdentifier == "undo", let id = info["item"] as? String, !id.isEmpty {
            Inbox.shared.undo(id)
            Refresher.now()
        } else if response.actionIdentifier == UNNotificationDefaultActionIdentifier, let r = info["route"] as? [String: Any] {
            Router.shared.open(r)
        }
        completionHandler()
    }
}
