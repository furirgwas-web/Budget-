import AppIntents
import SwiftUI

// Сума в усіх діях — текстом: «12,34», «12.34» і «12,34 €» розбирає сама програма, тож кома чи крапка в мові iPhone нічого не змінюють.
private func say(_ r: Reply) -> IntentDialog { IntentDialog(stringLiteral: r.msg) }

/// Для автоматизації «Гаманець» у «Командах»: сума й магазин приходять текстом, тому поля текстові.
struct WalletPaymentIntent: AppIntent {
    static var title: LocalizedStringResource = "Записати оплату Apple Pay"
    static var description = IntentDescription("Для автоматизації «Гаманець»: записує оплату сама, щойно ви приклали iPhone до термінала. У поля «Сума», «Магазин» і «Картка» вставте відповідні значення з «Вхідні дані команди».", categoryName: "Записати")
    static var openAppWhenRun: Bool = false
    static var authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed

    @Parameter(title: "Сума", description: "Вхідні дані команди → Сума") var amount: String?
    @Parameter(title: "Магазин", description: "Вхідні дані команди → Продавець") var merchant: String?
    @Parameter(title: "Картка", description: "Вхідні дані команди → Картка або квиток. За нею програма вибере рахунок") var card: String?
    @Parameter(title: "Рахунок", description: "Якщо не вибрано — за карткою або типовий") var account: AccountEntity?
    @Parameter(title: "Категорія", description: "Якщо не вибрано — звична для цього магазину") var category: CategoryEntity?
    @Parameter(title: "Сповістити", description: "Показати, що записано й скільки лишилось", default: true) var notify: Bool

    static var parameterSummary: some ParameterSummary {
        Summary("Записати оплату \(\.$amount) у \(\.$merchant)") {
            \.$card
            \.$account
            \.$category
            \.$notify
        }
    }

    /// Без діалогу: автоматизація працює й на замкненому екрані, а про запис каже сповіщення застосунку.
    func perform() async throws -> some IntentResult & ReturnsValue<String> {
        let shop = (merchant ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        // Гаманець іноді не передає суму: тоді не вигадуємо її, а просимо вписати
        guard (amount ?? "").contains(where: { ("1"..."9").contains($0) }) else {
            // Слід лишаємо: коли відкриєте програму, вона нагадає про цю оплату
            if !shop.isEmpty { try? Inbox.shared.add(["id": UUID().uuidString, "ts": Int(Date().timeIntervalSince1970 * 1000), "date": Dates.key(Date()), "kind": "out", "raw": "", "payee": shop, "src": "pay"]) }
            let b = (shop.isEmpty ? "" : shop + ": ") + Words.t("Гаманець не передав суму. Торкніться, щоб вписати її.", Prefs.lang)
            Notifier.tell(Words.t("Оплата без суми", Prefs.lang), b, route: ["to": "add", "payee": shop])
            return .result(value: b)
        }
        let r = try Recorder.add(["kind": "out", "raw": amount, "payee": shop, "card": card, "acc": account?.id, "cat": category?.id, "src": "pay"])
        if notify { Notifier.tell("\(r.icon) \(r.title)" + (r.cents == 0 ? "" : " " + Money.text(r.cents, lang: Prefs.lang)), r.sub, route: ["to": "tab", "id": "tx"], item: r.id) }
        return .result(value: r.text)
    }
}

struct AddExpenseIntent: AppIntent {
    static var title: LocalizedStringResource = "Додати витрату"
    static var description = IntentDescription("Записує витрату, не відкриваючи застосунок. Вкажіть магазин — і програма підставить звичну категорію. Без магазину й категорії дія спитає, на що.", categoryName: "Записати")
    static var openAppWhenRun: Bool = false
    static var authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed

    @Parameter(title: "Сума", description: "У євро", inputOptions: String.IntentInputOptions(keyboardType: .numbersAndPunctuation), requestValueDialog: "Яка сума?") var amount: String
    @Parameter(title: "Магазин") var shop: String?
    @Parameter(title: "Категорія") var category: CategoryEntity?
    @Parameter(title: "Рахунок") var account: AccountEntity?
    @Parameter(title: "Дата") var date: Date?
    @Parameter(title: "Нотатка") var memo: String?

    static var parameterSummary: some ParameterSummary {
        Summary("Додати витрату \(\.$amount) у \(\.$shop)") {
            \.$category
            \.$account
            \.$date
            \.$memo
        }
    }

    func perform() async throws -> some IntentResult & ReturnsValue<String> & ProvidesDialog & ShowsSnippetView {
        var cat = category
        if cat == nil, (shop ?? "").trimmingCharacters(in: .whitespaces).isEmpty {      // лише сума — спитаємо, на що: список найчастіших категорій
            let top = CategoryQuery.top(10)
            if !top.isEmpty { cat = try await $category.requestDisambiguation(among: top, dialog: "На що?") }
        }
        let r = try Recorder.add(["kind": "out", "raw": amount, "payee": shop, "cat": cat?.id, "acc": account?.id, "date": date.map(Dates.key), "memo": memo])
        return .result(value: r.text, dialog: say(r), view: ReplyView(r))
    }
}

struct AddIncomeIntent: AppIntent {
    static var title: LocalizedStringResource = "Додати дохід"
    static var description = IntentDescription("Записує дохід: зарплату, повернення грошей, подарунок.", categoryName: "Записати")
    static var openAppWhenRun: Bool = false
    static var authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed

    @Parameter(title: "Сума", description: "У євро", inputOptions: String.IntentInputOptions(keyboardType: .numbersAndPunctuation), requestValueDialog: "Яка сума?") var amount: String
    @Parameter(title: "Від кого") var from: String?
    @Parameter(title: "Рахунок") var account: AccountEntity?
    @Parameter(title: "Дата") var date: Date?
    @Parameter(title: "Нотатка") var memo: String?

    static var parameterSummary: some ParameterSummary {
        Summary("Додати дохід \(\.$amount) від \(\.$from)") {
            \.$account
            \.$date
            \.$memo
        }
    }

    func perform() async throws -> some IntentResult & ReturnsValue<String> & ProvidesDialog & ShowsSnippetView {
        let r = try Recorder.add(["kind": "in", "raw": amount, "payee": from, "acc": account?.id, "date": date.map(Dates.key), "memo": memo])
        return .result(value: r.text, dialog: say(r), view: ReplyView(r))
    }
}

struct SayIntent: AppIntent {
    static var title: LocalizedStringResource = "Записати одним реченням"
    static var description = IntentDescription("Розбирає звичайне речення: «лідл 23,40 і кава 3,20», «зняв готівку 50», «вчора аптека 8». Підходить для голосу: перед цією дією поставте «Диктувати текст».", categoryName: "Записати")
    static var openAppWhenRun: Bool = false
    static var authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed

    @Parameter(title: "Речення", requestValueDialog: "Що купили й за скільки?") var text: String

    static var parameterSummary: some ParameterSummary { Summary("Записати: \(\.$text)") }

    func perform() async throws -> some IntentResult & ReturnsValue<String> & ProvidesDialog & ShowsSnippetView {
        let r = try Recorder.add(["kind": "say", "text": text])
        return .result(value: r.text, dialog: say(r), view: ReplyView(r))
    }
}

struct TransferIntent: AppIntent {
    static var title: LocalizedStringResource = "Переказати між рахунками"
    static var description = IntentDescription("Зняли готівку або поклали гроші на рахунок: сума переходить з одного рахунку на інший і не рахується витратою.", categoryName: "Записати")
    static var openAppWhenRun: Bool = false
    static var authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed

    @Parameter(title: "Сума", description: "У євро", inputOptions: String.IntentInputOptions(keyboardType: .numbersAndPunctuation), requestValueDialog: "Яка сума?") var amount: String
    @Parameter(title: "З рахунку") var source: AccountEntity
    @Parameter(title: "На рахунок") var target: AccountEntity

    static var parameterSummary: some ParameterSummary { Summary("Переказати \(\.$amount) з \(\.$source) на \(\.$target)") }

    func perform() async throws -> some IntentResult & ReturnsValue<String> & ProvidesDialog & ShowsSnippetView {
        let r = try Recorder.add(["kind": "xfer", "raw": amount, "acc": source.id, "to": target.id])
        return .result(value: r.text, dialog: say(r), view: ReplyView(r))
    }
}

struct PayDebtIntent: AppIntent {
    static var title: LocalizedStringResource = "Сплатити борг"
    static var description = IntentDescription("Записує платіж за боргом або розстрочкою: борг меншає, а платіж цього місяця позначається сплаченим.", categoryName: "Записати")
    static var openAppWhenRun: Bool = false
    static var authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed

    @Parameter(title: "Борг", requestValueDialog: "Який борг?") var debt: DebtEntity
    @Parameter(title: "Сума", description: "У євро", inputOptions: String.IntentInputOptions(keyboardType: .numbersAndPunctuation), requestValueDialog: "Яка сума?") var amount: String
    @Parameter(title: "Рахунок") var account: AccountEntity?
    @Parameter(title: "Дата") var date: Date?

    static var parameterSummary: some ParameterSummary {
        Summary("Сплатити \(\.$amount) за \(\.$debt)") {
            \.$account
            \.$date
        }
    }

    func perform() async throws -> some IntentResult & ReturnsValue<String> & ProvidesDialog & ShowsSnippetView {
        let r = try Recorder.add(["kind": "pay", "raw": amount, "to": debt.id, "acc": account?.id, "date": date.map(Dates.key)])
        return .result(value: r.text, dialog: say(r), view: ReplyView(r))
    }
}
