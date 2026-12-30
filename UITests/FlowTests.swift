import XCTest

/// Застосунок очима людини, у якої iPhone німецькою, а програма українською. Дані вигадані.
final class FlowTests: XCTestCase {
    private let demo = try! String(contentsOf: Bundle(for: FlowTests.self).url(forResource: "demo", withExtension: "json")!, encoding: .utf8)
    private let home = XCUIApplication(bundleIdentifier: "com.apple.springboard")

    override func setUp() { continueAfterFailure = true }

    private func shot(_ name: String) {
        let a = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        a.name = name + ".png"
        a.lifetime = .keepAlways
        add(a)
    }

    private func start(demo with: Bool) -> XCUIApplication {
        let app = XCUIApplication()
        app.launchEnvironment[with ? "BUDGET_DEMO" : "BUDGET_EMPTY"] = with ? demo : "1"
        app.launch()
        app.launchEnvironment = [:]
        if with { XCTAssertTrue(app.webViews.firstMatch.staticTexts["Рахунки"].waitForExistence(timeout: 40)) }
        return app
    }

    /// Перший із написів, який є на екрані.
    private func find(_ root: XCUIElement, _ names: [String], _ wait: Double = 6) -> XCUIElement? {
        let end = Date().addingTimeInterval(wait)
        repeat {
            for n in names {
                let e = root.descendants(matching: .any).matching(NSPredicate(format: "label == %@", n)).firstMatch
                if e.exists { return e }
            }
            usleep(300_000)
        } while Date() < end
        return nil
    }

    /// Посилання у відкритий застосунок: чекаємо на текст, який має з'явитися.
    private func open(_ url: String, _ app: XCUIApplication, _ text: String) {
        XCUIDevice.shared.system.open(URL(string: url)!)
        if let ok = find(home, ["Öffnen", "Open"], 1) { ok.tap() }
        let t = app.webViews.firstMatch.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", text)).firstMatch
        XCTAssertTrue(t.waitForExistence(timeout: 15), "\(url): немає «\(text)»")
        sleep(1)
    }

    func test1Screens() {
        let app = start(demo: true)
        sleep(1); shot("01-accounts")
        for (n, url, text) in [("02-budget", "budget://tab?id=budget", "Готово до розподілу"), ("03-tx", "budget://tab?id=tx", "Заплановані"), ("04-reports", "budget://tab?id=rep", "Прийшло"), ("05-debts", "budget://debts", "Арена боргів"), ("06-add", "budget://add?amt=12,50&payee=Lidl", "Нова транзакція"), ("07-commands", "budget://cmd", "записуються самі"), ("08-due", "budget://due", "Найближчі списання"), ("09-say", "budget://say?text=%D0%BB%D1%96%D0%B4%D0%BB%205", "Одним рядком")] {
            open(url, app, text); shot(n)
        }
        // запис із форми з відкритою клавіатурою
        open("budget://add?amt=7,77&payee=Lidl", app, "Нова транзакція")
        let save = app.webViews.firstMatch.buttons["Зберегти"].firstMatch
        XCTAssertTrue(save.isHittable, "кнопку «Зберегти» закрила клавіатура")
        save.tap(); sleep(2); shot("10-saved")
    }

    func test2FirstLaunch() {
        _ = start(demo: false)
        sleep(3); shot("20-first-launch")
    }

    /// Дія з «Команд» записує витрату, і програма її показує.
    func test3Shortcuts() {
        let app = start(demo: true)
        sleep(3)
        let s = XCUIApplication(bundleIdentifier: "com.apple.shortcuts")
        s.activate(); sleep(6)
        for _ in 0..<3 { if let b = find(s, ["Weiter", "Fortfahren", "Continue"], 2) { b.tap(); sleep(2) } }
        shot("30-shortcuts")
        if find(s, ["Mein Budget", "My Budget"], 8) == nil { find(s, ["Mediathek", "Kurzbefehle", "Alle Kurzbefehle", "Library"], 3)?.tap(); sleep(2) }
        find(s, ["Mein Budget", "My Budget"], 8)?.tap(); sleep(2); shot("31-actions")
        guard let tile = find(s, ["Neue Ausgabe", "New expense"], 5) else { print("ДЕРЕВО:", s.debugDescription); return XCTFail("дії не видно в «Командах»") }
        tile.tap(); sleep(3); shot("32-amount")
        print("ДЕРЕВО КОМАНД:", s.debugDescription, "ДЕРЕВО СИСТЕМИ:", home.debugDescription)
        for root in [s, home] {
            let f = root.textFields.firstMatch
            if f.exists { f.tap(); f.typeText("12,34"); sleep(1); shot("33-typed"); find(root, ["Fertig", "Done", "Senden", "Submit"], 3)?.tap(); break }
        }
        sleep(4); shot("34-result")
        find(home, ["Fertig", "Done"], 1)?.tap()
        app.activate(); sleep(3); shot("35-in-app")
        XCUIDevice.shared.system.open(URL(string: "budget://tab?id=tx")!)
        if let ok = find(home, ["Öffnen", "Open"], 1.5) { ok.tap() }
        sleep(2); shot("36-list")
        XCTAssertTrue(app.webViews.firstMatch.staticTexts.matching(NSPredicate(format: "label CONTAINS '12,34'")).firstMatch.exists, "витрати з «Команд» немає в програмі")
    }

    /// Віджет на початковому екрані показує справжні числа.
    func test4Widget() {
        _ = start(demo: true)
        sleep(3)
        XCUIDevice.shared.press(.home); sleep(2)
        home.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.62)).press(forDuration: 2.5); sleep(2); shot("40-edit")
        guard let edit = find(home, ["Bearbeiten", "Edit"], 4) else { print("ДЕРЕВО ДОМУ:", home.debugDescription); return }
        edit.tap(); sleep(1)
        find(home, ["Widget hinzufügen", "Add Widget"], 4)?.tap(); sleep(3); shot("41-gallery")
        let q = home.searchFields.firstMatch
        if q.waitForExistence(timeout: 5) { q.tap(); q.typeText("Budget"); sleep(3) }
        shot("42-search")
        print("ДЕРЕВО ГАЛЕРЕЇ:", home.debugDescription)
        let hit = home.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH 'Mein Budget' OR label BEGINSWITH 'My Budget'"))
        for i in 0..<min(hit.count, 6) where hit.element(boundBy: i).isHittable { hit.element(boundBy: i).tap(); break }
        sleep(3); shot("43-widget")
        for k in 0..<3 { home.swipeLeft(); sleep(1); shot("44-widget-\(k)") }
        for _ in 0..<2 { home.swipeRight(); sleep(1) }
        let add = home.buttons.matching(NSPredicate(format: "label CONTAINS 'Widget hinzufügen' OR label CONTAINS 'Add Widget'")).firstMatch
        if add.exists { add.tap(); sleep(2) }
        XCUIDevice.shared.press(.home); sleep(3); shot("45-home")
    }
}
