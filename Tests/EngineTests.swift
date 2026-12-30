import AppIntents
import XCTest
@testable import MiyBudzhet

/// Рушій, черга й дії «Команд» на вигаданому бюджеті (demo.json).
final class EngineTests: XCTestCase {
    static let demo: String = try! String(contentsOf: Bundle(for: EngineTests.self).url(forResource: "demo", withExtension: "json")!, encoding: .utf8)

    override func setUpWithError() throws {
        try Store.saveData(Self.demo)
        Inbox.shared.ack(Inbox.shared.items().compactMap { $0["id"] as? String })
        Prefs.lang = "uk"
        Prefs.hide = false
        Refresher.now()
    }

    func testSnapshotForWidgets() throws {
        let s = try XCTUnwrap(MiyBudzhet.Snapshot.load())
        XCTAssertEqual(s.accs.count, 2)
        XCTAssertEqual(s.debts.count, 1)
        XCTAssertEqual(s.days.count, 8)
        XCTAssertEqual(s.day, Dates.key(Date()))
        XCTAssertFalse(s.due.isEmpty)
        XCTAssertNotNil(MiyBudzhet.Paths.group, "спільна тека для віджетів")
        XCTAssertTrue(FileManager.default.fileExists(atPath: MiyBudzhet.Paths.group!.appendingPathComponent(Snapshot.file).path))
    }

    func testWalletPayment() async throws {
        let i = WalletPaymentIntent()
        i.amount = "€12.34"
        i.merchant = "LIDL SAGT DANKE"
        i.card = "ING Visa Debit"
        i.notify = false
        let r = try await i.perform()
        XCTAssertTrue((r.value ?? "").contains("Lidl"), r.value ?? "nil")
        let q = Inbox.shared.items()
        XCTAssertEqual(q.count, 1)
        XCTAssertEqual(q[0]["src"] as? String, "pay")
        XCTAssertEqual(((q[0]["L"] as? [[String: Any]])?.first?["amt"] as? NSNumber)?.intValue, 1234)
    }

    func testWalletWithoutAmountIsNotGuessed() async throws {
        let i = WalletPaymentIntent()
        i.merchant = "REWE"
        i.amount = "0,00 €"
        i.notify = false
        _ = try await i.perform()
        XCTAssertEqual(Inbox.shared.items().count, 1, "лишається слід, щоб програма спитала суму")
        XCTAssertNil(Inbox.shared.items()[0]["L"])
    }

    func testEveryAction() async throws {
        let snap = try XCTUnwrap(MiyBudzhet.Snapshot.load())
        let food = CategoryEntity(try XCTUnwrap(snap.cats.first { $0.id == "food" })), giro = AccountEntity(snap.accs[0]), cash = AccountEntity(snap.accs[1]), phone = DebtEntity(snap.debts[0], lang: "uk", hide: false)
        let was = try XCTUnwrap(try await { let g = AccountBalanceIntent(); g.account = giro; return try await g.perform().value }())
        let a = AddExpenseIntent(); a.amount = "23,4"; a.shop = "REWE"; a.category = food
        let b = AddIncomeIntent(); b.amount = "50"; b.from = "Oma"
        let c = SayIntent(); c.text = "Lidl 23,40 € und Kaffee 3,20 €"
        let d = TransferIntent(); d.amount = "20,00 €"; d.source = giro; d.target = cash
        let e = PayDebtIntent(); e.debt = phone; e.amount = "40.00"
        for r in [try await a.perform().value, try await b.perform().value, try await c.perform().value, try await d.perform().value, try await e.perform().value] { print("дія:", r ?? "nil") }
        // записи або ще в черзі, або програма вже перенесла їх у бюджет, тож рахуємо за залишком: −23,40 + 50 − 26,60 − 20 − 40
        let f = CategoryLeftIntent(); f.category = food
        let g = AccountBalanceIntent(); g.account = giro
        let h = UpcomingPaymentsIntent(); h.days = 14
        let k = AskBudgetIntent(); k.question = "скільки на лідл"
        let left = try await f.perform().value, bal = try await g.perform().value, due = try await h.perform().value, free = try await FreeTodayIntent().perform().value, ans = try await k.perform().value, file = try await BackupIntent().perform().value
        print("дія:", left as Any, bal as Any, due as Any, free as Any, ans as Any, file?.filename as Any)
        XCTAssertEqual(try XCTUnwrap(bal) - was, -60, accuracy: 0.001, "жоден запис не загубився")
        XCTAssertGreaterThan(due ?? 0, 0)
        XCTAssertTrue(file?.filename.hasSuffix(".json") ?? false)
        XCTAssertNotNil((try JSONSerialization.jsonObject(with: file?.data ?? Data()) as? [String: Any])?["meta"])
        d.target = giro
        do { _ = try await d.perform(); XCTFail("переказ на той самий рахунок") } catch let e as Say { print("помилка словами:", e.text) }
    }

    func testEntityNamesInOtherLanguages() async throws {
        let q = try await CategoryQuery().entities(matching: "Lebensmittel")
        XCTAssertEqual(q.map(\.id), ["food"])
        let all = try await AccountQuery().suggestedEntities()
        XCTAssertEqual(all.count, 2)
    }

    func testLinks() {
        XCTAssertEqual(Router.route(URL(string: "budget://add?amt=12,50&payee=Lidl")!)?["payee"] as? String, "Lidl")
        XCTAssertEqual(Router.route(URL(string: "budget://due")!)?["to"] as? String, "due")
        XCTAssertNil(Router.route(URL(string: "https://example.org")!))
    }

    func testGroupFromProfile() {
        let p = Data("x".utf8) + Data("<?xml version=\"1.0\"?><plist version=\"1.0\"><dict><key>Entitlements</key><dict><key>com.apple.security.application-groups</key><array><string>group.a.B1</string></array></dict></dict></plist>".utf8) + Data([0, 1])
        XCTAssertEqual(MiyBudzhet.Paths.groups(inProfile: p), ["group.a.B1"])
        XCTAssertEqual(MiyBudzhet.Paths.groups(inProfile: nil), [])
        func profile(_ days: Int) -> Data { Data("<?xml version=\"1.0\"?><plist version=\"1.0\"><dict><key>ExpirationDate</key><date>2027-01-06T10:00:00Z</date><key>TimeToLive</key><integer>\(days)</integer></dict></plist>".utf8) }
        XCTAssertEqual(MiyBudzhet.Paths.shortSignature(profile(7)).map(Dates.key), "2027-01-06")
        XCTAssertNil(MiyBudzhet.Paths.shortSignature(profile(365)))
        XCTAssertNil(MiyBudzhet.Paths.shortSignature(nil))
    }

    func testNoBudgetYet() async throws {
        try? FileManager.default.removeItem(at: Store.dataURL)
        let i = AddExpenseIntent(); i.amount = "5"; i.shop = "Lidl"
        do { _ = try await i.perform(); XCTFail("без бюджету записувати нікуди") } catch let e as Say { XCTAssertFalse(e.text.isEmpty) }
        XCTAssertTrue(Inbox.shared.items().isEmpty)
    }

    func testDeleteEverything() throws {
        try Store.saveData(Self.demo)
        XCTAssertNotNil(MiyBudzhet.Snapshot.load())
        try Store.saveData("{}")
        Refresher.now()
        XCTAssertNil(MiyBudzhet.Snapshot.load(), "віджети не мають показувати видалений бюджет")
        XCTAssertFalse(FileManager.default.fileExists(atPath: Store.historyURL.path))
    }

    func testDailyCopies() throws {
        try? FileManager.default.removeItem(at: Store.historyURL)
        try Store.saveData(Self.demo)
        XCTAssertEqual(try FileManager.default.contentsOfDirectory(atPath: Store.historyURL.path).count, 1)
    }

    func testSpeed() throws {
        let t = Date()
        for _ in 0..<5 { _ = try Engine.shared.run("add", ["id": UUID().uuidString, "kind": "out", "raw": "5,00 €", "payee": "Lidl"]) }
        print("рушій: один запис", Int(Date().timeIntervalSince(t) * 200), "мс")
    }
}
