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

    static func groupIDs() -> [String] {
        var out: [String] = []
        if let a = Bundle.main.object(forInfoDictionaryKey: "ALTAppGroups") as? [String] { out += a }
        out += groups(inProfile: Bundle.main.url(forResource: "embedded", withExtension: "mobileprovision").flatMap { try? Data(contentsOf: $0) })
        out.append(groupBase)
        var seen = Set<String>()
        return out.filter { seen.insert($0).inserted }
    }

    /// Профіль підпису — це plist у підписаному контейнері: беремо текст між <?xml і </plist>.
    static func groups(inProfile data: Data?) -> [String] {
        guard let data, let a = data.range(of: Data("<?xml".utf8)), let b = data.range(of: Data("</plist>".utf8)), a.lowerBound < b.upperBound,
              let p = (try? PropertyListSerialization.propertyList(from: data.subdata(in: a.lowerBound..<b.upperBound), options: [], format: nil)) as? [String: Any],
              let e = p["Entitlements"] as? [String: Any] else { return [] }
        return (e["com.apple.security.application-groups"] as? [String]) ?? []
    }
}
