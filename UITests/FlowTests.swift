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
        let t = app.webViews.firstMatch.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS %@", text)).firstMatch
        XCTAssertTrue(t.waitForExistence(timeout: 15), "\(url): немає «\(text)»")
        sleep(1)
    }

    func test1Screens() {
        let app = start(demo: true)
        sleep(1); shot("01-accounts")
        for (n, url, text) in [("02-budget", "budget://tab?id=budget", "На рахунках зараз"), ("03-tx", "budget://tab?id=tx", "Заплановані"), ("04-reports", "budget://tab?id=rep", "Прийшло"), ("05-debts", "budget://debts", "Лишилося віддати"), ("06-add", "budget://add?amt=12,50&payee=Lidl", "Нова транзакція"), ("07-commands", "budget://cmd", "записуються самі"), ("08-due", "budget://due", "Найближчі списання"), ("09-say", "budget://say?text=%D0%BB%D1%96%D0%B4%D0%BB%205", "Одним рядком")] {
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

    private func shortcuts() -> XCUIApplication {
        let s = XCUIApplication(bundleIdentifier: "com.apple.shortcuts")
        s.activate(); sleep(6)
        for _ in 0..<3 { if let b = find(s, ["Weiter", "Fortfahren", "Continue"], 2) { b.tap(); sleep(2) } }
        return s
    }

    /// Поля дій у редакторі «Команд» не видно тестам, тому натискаємо самі клавіші.
    private func press(_ s: XCUIApplication, _ text: String) {
        for c in text {
            let k = String(c)
            if !s.keys[k].exists { (s.keys["Zahlen"].exists ? s.keys["Zahlen"] : s.keys["numbers"].exists ? s.keys["numbers"] : s.keys["more"]).tap(); usleep(400_000) }
            if s.keys[k].exists { s.keys[k].tap() } else if s.keys[k.uppercased()].exists { s.keys[k.uppercased()].tap() }
        }
    }

    private func check(_ app: XCUIApplication, _ sum: String, _ name: String) {
        app.activate(); sleep(3); shot(name + "-app")
        XCUIDevice.shared.system.open(URL(string: "budget://tab?id=tx")!)
        if let ok = find(home, ["Öffnen", "Open"], 1.5) { ok.tap() }
        let t = app.webViews.firstMatch.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", sum)).firstMatch
        XCTAssertTrue(t.waitForExistence(timeout: 10), "\(sum) з «Команд» немає в програмі")
        shot(name + "-list")
    }

    /// Готова команда «Нова витрата» питає суму, записує витрату, і програма її показує. (Симулятор iOS 26.4–27 готових команд не запускає — помилка Apple.)
    func test3ReadyShortcut() throws {
        if ProcessInfo.processInfo.isOperatingSystemAtLeast(.init(majorVersion: 26, minorVersion: 4, patchVersion: 0)) { throw XCTSkip("симулятор цієї версії не запускає готових команд") }
        let app = start(demo: true); sleep(3)
        let s = shortcuts(); shot("30-shortcuts")
        if find(s, ["Mein Budget", "My Budget"], 5) == nil { find(s, ["Mediathek", "Kurzbefehle", "Library"], 3)?.tap(); sleep(2); find(s, ["Alle Kurzbefehle", "All Shortcuts"], 3)?.tap(); sleep(2) }
        find(s, ["Mein Budget", "My Budget"], 8)?.tap(); sleep(2); shot("31-actions")
        guard let tile = find(s, ["Neue Ausgabe", "New expense"], 5) else { print("ДЕРЕВО:", s.debugDescription); return XCTFail("дії не видно в «Командах»") }
        tile.tap(); sleep(4); shot("32-amount")
        print("ДЕРЕВО КОМАНД:", s.debugDescription, "ДЕРЕВО СИСТЕМИ:", home.debugDescription)
        for root in [home, s] {
            let f = root.textFields.firstMatch
            if f.exists { f.tap(); f.typeText("12,34"); sleep(1); shot("33-typed"); find(root, ["Fertig", "Done", "Senden", "Submit"], 3)?.tap(); break }
        }
        sleep(3); shot("34-category"); print("СИСТЕМА 34:", home.debugDescription)
        find(home, ["Продукти"], 15)?.tap()
        sleep(4); shot("34-result")
        find(home, ["Fertig", "Done"], 1)?.tap()
        check(app, "12,34", "35")
    }

    /// Пошук: цифрова клавіатура лишається після кожного оновлення списку; «Одним рядком» видно над клавіатурою.
    func test6Keyboard() {
        let app = start(demo: true); sleep(2)
        XCUIDevice.shared.system.open(URL(string: "budget://tab?id=tx")!)
        if let ok = find(home, ["Öffnen", "Open"], 1.5) { ok.tap() }
        sleep(1)
        let b = app.webViews.buttons["Пошук"].firstMatch
        XCTAssertTrue(b.waitForExistence(timeout: 8)); b.tap(); sleep(1)
        let f = app.webViews.textFields.firstMatch
        XCTAssertTrue(f.waitForExistence(timeout: 5)); f.tap(); sleep(1)
        shot("60-focus"); print("ДЕРЕВО 60:", app.debugDescription)
        let tip = app.buttons.matching(NSPredicate(format: "label IN {'Weiter', 'Continue'}")).allElementsBoundByIndex.first { $0.frame.minY > 600 }   // підказка клавіатури, а не стрілка «далі»
        if let tip { tip.tap(); sleep(1) }
        press(app, "23,4"); sleep(1); shot("60-search")
        XCTAssertTrue(app.keys["7"].exists, "клавіатура перемкнулася на літери")
        XCTAssertEqual(f.value as? String, "23,4")
        XCUIDevice.shared.system.open(URL(string: "budget://say")!)
        if let ok = find(home, ["Öffnen", "Open"], 1.5) { ok.tap() }
        sleep(2)
        let t = app.webViews.textViews.firstMatch
        XCTAssertTrue(t.waitForExistence(timeout: 5)); t.tap(); sleep(2); shot("61-line")
        XCTAssertLessThan(t.frame.maxY, app.keyboards.firstMatch.frame.minY, "поле сховалося під клавіатурою")
    }

    /// Власна команда з дією застосунку: саме так людина складає автоматизацію.
    func test5OwnShortcut() {
        let app = start(demo: true); sleep(3)
        let s = shortcuts()
        // кнопка ＋ угорі праворуч; у самих дій теж є «плюс», тож дивимося лише на верх екрана
        func top() -> XCUIElement? { s.buttons.allElementsBoundByIndex.first { $0.frame.minY < 125 && $0.frame.minX > 250 && ["Kurzbefehl erstellen", "Create Shortcut", "Neuer Kurzbefehl", "New Shortcut", "Hinzufügen", "Add"].contains($0.label) } }
        for _ in 0..<4 where top() == nil {
            let back = s.buttons["BackButton"].firstMatch
            if back.exists { back.tap() } else { find(s, ["Alle Kurzbefehle", "All Shortcuts", "Mediathek", "Library"], 1)?.tap() }
            sleep(2)
        }
        guard let plus = top() else { print("ДЕРЕВО 50:", s.debugDescription); shot("50-none"); return XCTFail("немає кнопки нової команди") }
        plus.tap(); sleep(4); shot("50-editor"); print("ДЕРЕВО 50:", s.debugDescription)
        let hit = s.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH 'Apple-Pay-Zahlung eintragen' OR label BEGINSWITH 'Log Apple Pay payment'"))
        for k in 0..<8 where !hit.firstMatch.exists {        // система вивчає нові дії не одразу
            let q = s.searchFields.firstMatch.exists ? s.searchFields.firstMatch : s.textFields.firstMatch
            guard q.exists else { break }
            q.tap(); sleep(1)
            if let x = find(s, ["Text löschen", "Clear text"], 1) { x.tap(); sleep(1) }
            q.typeText("Apple-Pay"); sleep(12); shot("51-search-\(k)")
        }
        print("ДЕРЕВО 51:", s.debugDescription)
        for i in 0..<min(hit.count, 5) where hit.element(boundBy: i).isHittable { hit.element(boundBy: i).tap(); break }
        sleep(3); shot("52-action"); print("ДЕРЕВО 52:", s.debugDescription)
        // поля дії: сума й магазин текстом, як їх передає Гаманець
        for (x, y, text) in [(45.0, 189.0, "Lidl"), (227.0, 158.0, "45,67")] {
            s.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: x, dy: y)).tap(); sleep(2); shot("52-field-\(Int(x))")
            press(s, text); sleep(1)
        }
        shot("52-filled")
        // клавіатура закриває кнопку запуску, тож спершу ✓
        let ok = s.keyboards.buttons.matching(NSPredicate(format: "identifier IN {'Return', 'Done', 'Go'} OR label IN {'Fertig', 'Return', 'Done'}")).firstMatch
        if ok.exists { ok.tap() } else { s.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: 350, dy: 777)).tap() }
        sleep(2); shot("52-closed")
        find(s, ["wiedergeben", "Ausführen", "Run", "Play", "play"], 4)?.tap(); sleep(4); shot("53-run"); print("ДЕРЕВО 53:", s.debugDescription, "СИСТЕМА 53:", home.debugDescription)
        find(home, ["Immer erlauben", "Always Allow", "Erlauben", "Allow"], 3)?.tap()
        sleep(5); shot("55-result"); print("СИСТЕМА 55:", home.debugDescription)
        find(home, ["Fertig", "Done"], 1)?.tap()
        check(app, "45,67", "56")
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
