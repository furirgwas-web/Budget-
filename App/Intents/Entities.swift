import AppIntents

private func words(_ s: [String]?) -> [LocalizedStringResource] { (s ?? []).map { LocalizedStringResource(stringLiteral: $0) } }
private func fits(_ q: String, _ names: [String]) -> Bool { names.contains { $0.localizedStandardContains(q) || q.localizedStandardContains($0) } }

/// Категорія витрат: список береться з вашого бюджету. Назви із шаблону Siri розуміє й німецькою та англійською.
struct CategoryEntity: AppEntity {
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "Категорія"
    static var defaultQuery = CategoryQuery()

    let id: String
    let name: String
    let icon: String
    let group: String
    let other: [String]

    var displayRepresentation: DisplayRepresentation { DisplayRepresentation(title: "\(name)", subtitle: "\(icon) \(group)", synonyms: words(other)) }

    init(_ c: Snapshot.Category) { id = c.id; name = c.n; icon = c.i; group = c.g; other = c.s ?? [] }
}

struct CategoryQuery: EntityStringQuery {
    /// Спершу категорії, якими користуються найчастіше.
    private static func sorted() -> [Snapshot.Category] { (Snapshot.load()?.cats ?? []).sorted { ($0.use, $0.plan) > ($1.use, $1.plan) } }

    /// Лише повсякденні: для запитання «На що?».
    static func top(_ n: Int) -> [CategoryEntity] { sorted().filter { $0.k == "life" }.prefix(n).map(CategoryEntity.init) }

    private func all() -> [CategoryEntity] { Self.sorted().map(CategoryEntity.init) }

    func entities(for identifiers: [String]) async throws -> [CategoryEntity] { all().filter { identifiers.contains($0.id) } }
    func entities(matching string: String) async throws -> [CategoryEntity] { all().filter { fits(string, [$0.name] + $0.other) } }
    func suggestedEntities() async throws -> [CategoryEntity] { all() }
}

/// Рахунок або готівка.
struct AccountEntity: AppEntity {
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "Рахунок"
    static var defaultQuery = AccountQuery()

    let id: String
    let name: String
    let kind: String
    let other: [String]

    var displayRepresentation: DisplayRepresentation { DisplayRepresentation(title: "\(name)", image: .init(systemName: kind == "cash" ? "banknote" : "building.columns"), synonyms: words(other)) }

    init(_ a: Snapshot.Account) { id = a.id; name = a.n; kind = a.t; other = a.s ?? [] }
}

struct AccountQuery: EntityStringQuery {
    private func all() -> [AccountEntity] { (Snapshot.load()?.accs ?? []).map(AccountEntity.init) }

    func entities(for identifiers: [String]) async throws -> [AccountEntity] { all().filter { identifiers.contains($0.id) } }
    func entities(matching string: String) async throws -> [AccountEntity] { all().filter { fits(string, [$0.name] + $0.other) } }
    func suggestedEntities() async throws -> [AccountEntity] { all() }
}

/// Борг або розстрочка.
struct DebtEntity: AppEntity {
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "Борг"
    static var defaultQuery = DebtQuery()

    let id: String
    let name: String
    let owed: String

    var displayRepresentation: DisplayRepresentation { DisplayRepresentation(title: "\(name)", subtitle: "\(owed)", image: .init(systemName: "creditcard")) }

    init(_ d: Snapshot.Debt, lang: String, hide: Bool) { id = d.id; name = d.n; owed = Money.text(d.b, lang: lang, hide: hide) }
}

struct DebtQuery: EntityStringQuery {
    private func all() -> [DebtEntity] {
        guard let s = Snapshot.load() else { return [] }
        return s.debts.map { DebtEntity($0, lang: s.lang, hide: s.hide == 1) }
    }

    func entities(for identifiers: [String]) async throws -> [DebtEntity] { all().filter { identifiers.contains($0.id) } }
    func entities(matching string: String) async throws -> [DebtEntity] { all().filter { fits(string, [$0.name]) } }
    func suggestedEntities() async throws -> [DebtEntity] { all() }
}
