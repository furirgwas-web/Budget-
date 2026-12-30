import SwiftUI
import WidgetKit
import XCTest

/// Знімки віджетів: щоб побачити їх очима ще до iPhone.
final class WidgetShots: XCTestCase {
    @MainActor
    func testDraw() throws {
        let sizes: [(String, WidgetFamily, CGSize)] = [("small", .systemSmall, .init(width: 170, height: 170)), ("medium", .systemMedium, .init(width: 364, height: 170)), ("large", .systemLarge, .init(width: 364, height: 382)), ("lock", .accessoryRectangular, .init(width: 172, height: 76)), ("circle", .accessoryCircular, .init(width: 76, height: 76))]
        let real = Snapshot.load(), out = FileManager.default.temporaryDirectory.appendingPathComponent("widgets")
        try? FileManager.default.createDirectory(at: out, withIntermediateDirectories: true)
        var states: [(String, Snapshot?)] = [("sample", .sample), ("real", real), ("none", nil)]
        if var h = real { h.hide = 1; states.append(("hidden", h)) }
        for (state, snap) in states {
            let e = Entry(date: Date(), snap: snap)
            for (name, family, size) in sizes {
                for scheme in [ColorScheme.light, .dark] {
                    let lock = name == "lock" || name == "circle", pad: CGFloat = lock ? 0 : 16
                    func shot(_ kind: String, _ v: some View) throws {
                        let r = ImageRenderer(content: v.padding(pad).frame(width: size.width, height: size.height).background(scheme == .dark ? Color.black : .white).environment(\.colorScheme, scheme))
                        r.scale = 2
                        let d = try XCTUnwrap(r.uiImage?.pngData())
                        let a = XCTAttachment(data: d, uniformTypeIdentifier: "public.png")
                        a.name = "widget-\(kind)-\(name)-\(state)-\(scheme == .dark ? "dark" : "light").png"
                        a.lifetime = .keepAlways
                        add(a)
                    }
                    if name != "large" { try shot("today", TodayView(entry: e, size: family)) }
                    if name == "medium" || name == "large" { try shot("cats", CategoriesView(entry: e, size: family)) }
                    if name != "large" && name != "circle" { try shot("due", DueView(entry: e, size: family)) }
                }
            }
        }
    }
}
