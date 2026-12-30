import Foundation

/// Тексти. Назви дій і віджетів система показує мовою iPhone; те, що каже сама програма, — мовою програми (вони можуть відрізнятися).
enum Words {
    static let known = ["uk", "de", "en"]

    /// Мова iPhone (або та, яку вибрано для застосунку в Параметрах).
    static let system: String = {
        let l = String((Bundle.main.preferredLocalizations.first ?? "uk").prefix(2))
        return known.contains(l) ? l : "uk"
    }()

    private static let bundles: [String: Bundle] = Dictionary(uniqueKeysWithValues: known.compactMap { l in
        Bundle.main.path(forResource: l, ofType: "lproj").flatMap(Bundle.init(path:)).map { (l, $0) }
    })

    /// Переклад фрази; {x} підставляється зі словника.
    static func t(_ key: String, _ lang: String, _ values: [String: String] = [:]) -> String {
        var s = (bundles[lang] ?? .main).localizedString(forKey: key, value: key, table: nil)
        for (k, v) in values { s = s.replacingOccurrences(of: "{\(k)}", with: v) }
        return s
    }
}
