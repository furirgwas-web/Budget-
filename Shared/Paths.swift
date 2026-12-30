import Foundation

/// Де лежать дані. Основна тека — приватна тека застосунку; спільна — лише для віджетів.
enum Paths {
    static let groupBase = "group.com.miybudzhet.app"

    /// Library/budget: дані програми, черга з «Команд», копії за останні дні.
    static let home: URL = {
        let u = FileManager.default.urls(for: .libraryDirectory, in: .userDomainMask)[0].appendingPathComponent("budget", isDirectory: true)
        try? FileManager.default.createDirectory(at: u, withIntermediateDirectories: true)
        return u
    }()

    /// Спільна тека застосунку й віджетів. AltStore і Sideloadly перейменовують групу під ваш Apple ID, тому справжню назву беремо з підпису.
    static let group: URL? = {
        for id in groupIDs() {
            if let u = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: id) { return u }
        }
        return nil
    }()

    static let profile: Data? = Bundle.main.url(forResource: "embedded", withExtension: "mobileprovision").flatMap { try? Data(contentsOf: $0) }

    /// Безкоштовний підпис діє 7 днів: повертаємо день, коли він закінчиться. Для річного підпису — nil.
    static func shortSignature(_ data: Data?) -> Date? {
        guard let p = plist(inProfile: data), let end = p["ExpirationDate"] as? Date, let days = p["TimeToLive"] as? Int, days <= 14 else { return nil }
        return end
    }

    static func groupIDs() -> [String] {
        var out: [String] = []
        if let a = Bundle.main.object(forInfoDictionaryKey: "ALTAppGroups") as? [String] { out += a }
        out += groups(inProfile: profile)
        out.append(groupBase)
        var seen = Set<String>()
        return out.filter { seen.insert($0).inserted }
    }

    /// Профіль підпису — це plist у підписаному контейнері: беремо текст між <?xml і </plist>.
    static func groups(inProfile data: Data?) -> [String] {
        ((plist(inProfile: data)?["Entitlements"] as? [String: Any])?["com.apple.security.application-groups"] as? [String]) ?? []
    }

    private static func plist(inProfile data: Data?) -> [String: Any]? {
        guard let data, let a = data.range(of: Data("<?xml".utf8)), let b = data.range(of: Data("</plist>".utf8)), a.lowerBound < b.upperBound else { return nil }
        return (try? PropertyListSerialization.propertyList(from: data.subdata(in: a.lowerBound..<b.upperBound), options: [], format: nil)) as? [String: Any]
    }
}
