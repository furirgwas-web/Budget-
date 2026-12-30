import XCTest

/// Застосунок очима людини: знімки екранів на вигаданих даних.
final class FlowTests: XCTestCase {
    private let demo = try! String(contentsOf: Bundle(for: FlowTests.self).url(forResource: "demo", withExtension: "json")!, encoding: .utf8)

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
        return app
    }

    func test1Screens() {
        let app = start(demo: true), web = app.webViews.firstMatch
        XCTAssertTrue(web.staticTexts["Рахунки"].waitForExistence(timeout: 30))
        sleep(1); shot("01-accounts")
        for (i, url) in ["budget://tab?id=budget", "budget://tab?id=tx", "budget://tab?id=rep", "budget://add?amt=12,50&payee=Lidl", "budget://cmd", "budget://due", "budget://debts", "budget://say?text=%D0%BB%D1%96%D0%B4%D0%BB%205"].enumerated() {
            app.open(URL(string: url)!)
            sleep(2); shot("0\(i + 2)-" + url.dropFirst(9).prefix { $0.isLetter })
        }
    }

    func test2FirstLaunch() {
        let app = start(demo: false)
        sleep(4); shot("20-first-launch")
        _ = app
    }

    /// Чи бачать «Команди» дії застосунку.
    func test3Shortcuts() {
        let app = start(demo: true)
        XCTAssertTrue(app.webViews.firstMatch.staticTexts["Рахунки"].waitForExistence(timeout: 30))
        sleep(2)
        let s = XCUIApplication(bundleIdentifier: "com.apple.shortcuts")
        s.launch(); sleep(6); shot("30-shortcuts")
        for t in ["Continue", "Weiter", "Продовжити"] where s.buttons[t].exists { s.buttons[t].tap(); sleep(3) }
        shot("31-shortcuts")
        print("ДЕРЕВО КОМАНД:", s.debugDescription)
        for t in ["Мій бюджет", "Mein Budget", "My Budget"] {
            let e = s.descendants(matching: .any)[t].firstMatch
            if e.exists { e.tap(); sleep(3); shot("32-shortcuts-app"); print("ДЕРЕВО ДІЙ:", s.debugDescription); break }
        }
    }
}
