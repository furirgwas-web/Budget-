import AppIntents
import SwiftUI
import UniformTypeIdentifiers

private func say(_ r: Reply) -> IntentDialog { IntentDialog(stringLiteral: r.msg) }

struct CategoryLeftIntent: AppIntent {
    static var title: LocalizedStringResource = "Залишок категорії"
    static var description = IntentDescription("Повертає залишок категорії до кінця місяця числом у євро: його можна порівнювати в умовах «Якщо».", categoryName: "Дізнатися")
    static var openAppWhenRun: Bool = false
    static var authenticationPolicy: IntentAuthenticationPolicy = .requiresAuthentication

    @Parameter(title: "Категорія", requestValueDialog: "Яка категорія?") var category: CategoryEntity

    static var parameterSummary: some ParameterSummary { Summary("Скільки лишилось на \(\.$category)") }

    func perform() async throws -> some IntentResult & ReturnsValue<Double> & ProvidesDialog & ShowsSnippetView {
        let (r, _) = try Recorder.ask("left", ["id": category.id])
        return .result(value: r.value / 100, dialog: say(r), view: ReplyView(r, showValue: true))
    }
}

struct FreeTodayIntent: AppIntent {
    static var title: LocalizedStringResource = "Скільки можна витратити сьогодні"
    static var description = IntentDescription("Вільні гроші, поділені на дні до кінця місяця. Гроші на борги й обов’язкові платежі не чіпаються.", categoryName: "Дізнатися")
    static var openAppWhenRun: Bool = false
    static var authenticationPolicy: IntentAuthenticationPolicy = .requiresAuthentication

    func perform() async throws -> some IntentResult & ReturnsValue<Double> & ProvidesDialog & ShowsSnippetView {
        let (r, _) = try Recorder.ask("free")
        return .result(value: r.value / 100, dialog: say(r), view: ReplyView(r, showValue: true))
    }
}

struct AccountBalanceIntent: AppIntent {
    static var title: LocalizedStringResource = "Залишок на рахунку"
    static var description = IntentDescription("Повертає залишок рахунку на сьогодні числом у євро.", categoryName: "Дізнатися")
    static var openAppWhenRun: Bool = false
    static var authenticationPolicy: IntentAuthenticationPolicy = .requiresAuthentication

    @Parameter(title: "Рахунок", requestValueDialog: "Який рахунок?") var account: AccountEntity

    static var parameterSummary: some ParameterSummary { Summary("Залишок на \(\.$account)") }

    func perform() async throws -> some IntentResult & ReturnsValue<Double> & ProvidesDialog & ShowsSnippetView {
        let (r, _) = try Recorder.ask("bal", ["id": account.id])
        return .result(value: r.value / 100, dialog: say(r), view: ReplyView(r, showValue: true))
    }
}

struct UpcomingPaymentsIntent: AppIntent {
    static var title: LocalizedStringResource = "Найближчі списання"
    static var description = IntentDescription("Скільки спишуть найближчими днями: борги, оренда, підписки. Повертає суму числом.", categoryName: "Дізнатися")
    static var openAppWhenRun: Bool = false
    static var authenticationPolicy: IntentAuthenticationPolicy = .requiresAuthentication

    @Parameter(title: "Днів наперед", default: 7, inclusiveRange: (1, 366)) var days: Int

    static var parameterSummary: some ParameterSummary { Summary("Списання на \(\.$days) днів наперед") }

    func perform() async throws -> some IntentResult & ReturnsValue<Double> & ProvidesDialog & ShowsSnippetView {
        let (r, _) = try Recorder.ask("due", ["days": days])
        return .result(value: r.value / 100, dialog: say(r), view: ReplyView(r, showValue: true))
    }
}

struct AskBudgetIntent: AppIntent {
    static var title: LocalizedStringResource = "Запитати бюджет"
    static var description = IntentDescription("Відповідає на запитання про витрати: «скільки на лідл у листопаді», «скільки на продукти цього року».", categoryName: "Дізнатися")
    static var openAppWhenRun: Bool = false
    static var authenticationPolicy: IntentAuthenticationPolicy = .requiresAuthentication

    @Parameter(title: "Запитання", requestValueDialog: "Що хочете дізнатися?") var question: String

    static var parameterSummary: some ParameterSummary { Summary("Запитати: \(\.$question)") }

    func perform() async throws -> some IntentResult & ReturnsValue<String> & ProvidesDialog & ShowsSnippetView {
        let (r, _) = try Recorder.ask("ask", ["text": question])
        return .result(value: r.text, dialog: say(r), view: ReplyView(r, showValue: true))
    }
}

struct BackupIntent: AppIntent {
    static var title: LocalizedStringResource = "Зробити резервну копію"
    static var description = IntentDescription("Повертає файл з усім бюджетом. Поставте після неї дію «Зберегти файл», і автоматизація щоночі кластиме копію в iCloud Drive.", categoryName: "Дані")
    static var openAppWhenRun: Bool = false
    static var authenticationPolicy: IntentAuthenticationPolicy = .requiresAuthentication

    func perform() async throws -> some IntentResult & ReturnsValue<IntentFile> {
        let (_, raw) = try Recorder.ask("backup")
        guard let s = raw["file"] as? String, let name = raw["name"] as? String else { throw Say(text: Words.t("Не вдалося порахувати. Відкрийте програму й спробуйте ще раз.", Words.system)) }
        return .result(value: IntentFile(data: Data(s.utf8), filename: name, type: .json))
    }
}

enum Screen: String, AppEnum {
    case budget, tx, acc, rep

    static var typeDisplayRepresentation: TypeDisplayRepresentation = "Екран"
    static var caseDisplayRepresentations: [Screen: DisplayRepresentation] = [.budget: "Бюджет", .tx: "Транзакції", .acc: "Рахунки", .rep: "Звіти"]
}

struct OpenScreenIntent: AppIntent {
    static var title: LocalizedStringResource = "Відкрити екран"
    static var description = IntentDescription("Відкриває застосунок на потрібному екрані.", categoryName: "Відкрити")
    static var openAppWhenRun: Bool = true

    @Parameter(title: "Екран", default: .budget) var screen: Screen

    static var parameterSummary: some ParameterSummary { Summary("Відкрити \(\.$screen)") }

    func perform() async throws -> some IntentResult {
        Router.shared.open(["to": "tab", "id": screen.rawValue])
        return .result()
    }
}

/// Готові команди: їх видно в «Командах», Spotlight і Siri одразу після встановлення.
struct BudgetShortcuts: AppShortcutsProvider {
    static var shortcutTileColor: ShortcutTileColor = .teal

    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: SayIntent(), phrases: ["Записати в \(.applicationName)", "Додати в \(.applicationName)"], shortTitle: "Одним реченням", systemImageName: "text.bubble")
        AppShortcut(intent: AddExpenseIntent(), phrases: ["Нова витрата в \(.applicationName)", "Додати витрату в \(.applicationName)"], shortTitle: "Нова витрата", systemImageName: "plus.circle")
        AppShortcut(intent: FreeTodayIntent(), phrases: ["Скільки можна витратити в \(.applicationName)", "Вільні гроші в \(.applicationName)"], shortTitle: "Можна сьогодні", systemImageName: "eurosign.circle")
        AppShortcut(intent: CategoryLeftIntent(), phrases: ["Скільки лишилось на \(\.$category) в \(.applicationName)", "Залишок категорії в \(.applicationName)"], shortTitle: "Залишок категорії", systemImageName: "cart")
        AppShortcut(intent: UpcomingPaymentsIntent(), phrases: ["Найближчі списання в \(.applicationName)", "Що спишуть в \(.applicationName)"], shortTitle: "Списання", systemImageName: "calendar")
        AppShortcut(intent: AccountBalanceIntent(), phrases: ["Залишок на рахунку в \(.applicationName)"], shortTitle: "Залишок на рахунку", systemImageName: "building.columns")
        AppShortcut(intent: AskBudgetIntent(), phrases: ["Запитати \(.applicationName)"], shortTitle: "Запитати", systemImageName: "magnifyingglass")
        AppShortcut(intent: WalletPaymentIntent(), phrases: ["Записати оплату в \(.applicationName)"], shortTitle: "Оплата Apple Pay", systemImageName: "creditcard")
        AppShortcut(intent: BackupIntent(), phrases: ["Зробити копію \(.applicationName)"], shortTitle: "Копія", systemImageName: "externaldrive")
        AppShortcut(intent: OpenAddIntent(), phrases: ["Відкрити нову витрату в \(.applicationName)"], shortTitle: "Форма витрати", systemImageName: "square.and.pencil")
    }
}
