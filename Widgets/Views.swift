import SwiftUI
import WidgetKit

private let addURL = URL(string: "budget://add")!
private let sayURL = URL(string: "budget://say")!

// MARK: Можна витратити

struct TodayView: View {
    @Environment(\.widgetFamily) private var place
    let entry: Entry
    var size: WidgetFamily?      // лише для знімків у перевірках
    private var family: WidgetFamily { size ?? place }

    var body: some View {
        if let day = entry.snap?.day(for: entry.date) {
            switch family {
            case .accessoryInline:
                Text(entry.t("Сьогодні") + ": " + entry.money(day.left)).privacySensitive()
            case .accessoryCircular:
                ZStack {
                    AccessoryWidgetBackground()
                    VStack(spacing: 0) {
                        Image(systemName: "eurosign").font(.caption2.weight(.semibold))
                        Text(entry.hidden ? "•••" : String(Int(day.left / 100))).font(.headline).monospacedDigit().minimumScaleFactor(0.5).lineLimit(1).privacySensitive()
                    }
                    .padding(4)
                }
            case .accessoryRectangular:
                VStack(alignment: .leading, spacing: 1) {
                    Text(entry.t("Сьогодні можна витратити")).font(.caption2).lineLimit(1).minimumScaleFactor(0.8)
                    Text(entry.money(day.left)).font(.title3.weight(.semibold)).monospacedDigit().minimumScaleFactor(0.7).lineLimit(1).widgetAccentable().privacySensitive()
                    Text(rest(day)).font(.caption2).foregroundStyle(.secondary).lineLimit(1).privacySensitive()
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            case .systemMedium:
                HStack(spacing: 14) {
                    amount(day)
                    VStack(spacing: 8) {
                        button(addURL, "plus", "Нова витрата", filled: true)
                        button(sayURL, "text.bubble", "Одним реченням", filled: false)
                    }
                    .frame(maxWidth: 150)
                }
            default:
                amount(day)
            }
        } else {
            Empty(icon: "eurosign.circle", text: entry.t("Відкрийте «Мій бюджет»"))
        }
    }

    private func rest(_ day: Snapshot.Day) -> String { entry.t("Вільно {x}, ще {n} дн.", ["x": entry.money(day.total), "n": String(day.days)]) }

    private func amount(_ day: Snapshot.Day) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(entry.t("Сьогодні можна витратити")).font(.footnote).foregroundStyle(.secondary).fixedSize(horizontal: false, vertical: true)
            Spacer(minLength: 4)
            Text(entry.money(day.left)).font(.system(size: 34, weight: .bold, design: .rounded)).monospacedDigit().minimumScaleFactor(0.45).lineLimit(1)
                .foregroundStyle(day.left > 0 ? Color.primary : Color.secondary).widgetAccentable().privacySensitive()
            Text(rest(day)).font(.caption).foregroundStyle(.secondary).lineLimit(2).padding(.top, 3).privacySensitive()
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .widgetURL(URL(string: "budget://tab?id=budget"))
    }

    private func button(_ url: URL, _ icon: String, _ title: String, filled: Bool) -> some View {
        Link(destination: url) {
            Label(entry.t(title), systemImage: icon)
                .font(.footnote.weight(.semibold)).lineLimit(2).minimumScaleFactor(0.85)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .padding(.horizontal, 8)
                .foregroundStyle(filled ? Color.white : Color.budget)
                .background(filled ? Color.budget : Color.budget.opacity(0.15), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        }
    }
}

// MARK: Категорії

struct CategoriesView: View {
    @Environment(\.widgetFamily) private var place
    let entry: Entry
    var size: WidgetFamily?      // лише для знімків у перевірках
    private var family: WidgetFamily { size ?? place }

    /// Повсякденні категорії: спершу ті, де найчастіше витрачають.
    private func list(_ s: Snapshot) -> [Snapshot.Category] {
        let life = s.cats.filter { $0.k == "life" && ($0.use > 0 || $0.plan > 0 || $0.left != 0) }.sorted { ($0.use, $0.plan) > ($1.use, $1.plan) }
        return Array(life.prefix(family == .systemLarge ? 7 : 3))
    }

    var body: some View {
        if let s = entry.snap, !list(s).isEmpty {
            VStack(spacing: family == .systemLarge ? 15 : 0) {
                HStack {
                    Text(entry.t("Лишилось у категоріях")).font(.footnote).foregroundStyle(.secondary)
                    Spacer()
                    Link(destination: addURL) { Image(systemName: "plus.circle.fill").font(.title3).foregroundStyle(Color.budget) }
                }
                ForEach(list(s), id: \.id) { c in
                    if family != .systemLarge { Spacer(minLength: 4) }
                    row(c, left: s.left(c, on: entry.date))
                }
                if family == .systemLarge { Spacer(minLength: 0) }
            }
        } else {
            Empty(icon: "square.grid.2x2", text: entry.t("Розподіліть гроші по категоріях, і тут з’являться залишки"))
        }
    }

    private func row(_ c: Snapshot.Category, left: Double) -> some View {
        Link(destination: URL(string: "budget://cat?id=" + (c.id.addingPercentEncoding(withAllowedCharacters: .alphanumerics) ?? ""))!) {
            VStack(spacing: 3) {
                HStack(spacing: 6) {
                    Text(c.i).font(.footnote)
                    Text(c.n).font(.subheadline).foregroundStyle(Color.primary).lineLimit(1)
                    Spacer(minLength: 6)
                    Text(entry.money(left)).font(.subheadline.weight(.semibold)).monospacedDigit().foregroundStyle(left < 0 ? Color.red : Color.primary).widgetAccentable().privacySensitive()
                }
                GeometryReader { g in
                    ZStack(alignment: .leading) {
                        Capsule().fill(Color.primary.opacity(0.1))
                        if !entry.hidden { Capsule().fill(left < 0 ? Color.red : Color.green).frame(width: left < 0 ? g.size.width : g.size.width * min(1, left / max(1, c.plan))) }
                    }
                }
                .frame(height: 4)
            }
        }
    }
}

// MARK: Найближчі списання

struct DueView: View {
    @Environment(\.widgetFamily) private var place
    let entry: Entry
    var size: WidgetFamily?      // лише для знімків у перевірках
    private var family: WidgetFamily { size ?? place }

    var body: some View {
        let waves = (entry.snap?.due ?? []).filter { $0.to >= Dates.key(entry.date) }
        if let w = waves.first {
            Group {
                switch family {
                case .accessoryRectangular:
                    VStack(alignment: .leading, spacing: 1) {
                        label(w).font(.caption2)
                        sum(w, 19)
                        Text(w.items.prefix(3).map(\.n).joined(separator: ", ")).font(.caption2).foregroundStyle(.secondary).lineLimit(1)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                case .systemMedium:
                    HStack(alignment: .top, spacing: 18) {
                        VStack(alignment: .leading, spacing: 0) {
                            label(w).font(.footnote).foregroundStyle(.secondary)
                            sum(w, 28)
                            Spacer(minLength: 4)
                            if waves.count > 1 {
                                Text(entry.t("Далі: {d}", ["d": waves[1].label])).font(.caption).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.8)
                                Text(entry.money(waves[1].sum)).font(.subheadline.weight(.semibold)).monospacedDigit().privacySensitive()
                            }
                        }
                        .frame(maxWidth: 138, alignment: .leading)
                        items(w, 5)
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                default:
                    VStack(alignment: .leading, spacing: 0) {
                        label(w).font(.footnote).foregroundStyle(.secondary)
                        sum(w, 26)
                        Spacer(minLength: 4)
                        items(w, 3)
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                }
            }
            .widgetURL(URL(string: "budget://due"))
        } else {
            Empty(icon: "calendar", text: entry.t("Найближчим часом нічого не спишуть"))
        }
    }

    private func label(_ w: Snapshot.Wave) -> some View {
        Text(w.label.isEmpty ? entry.t("Найближчі списання") : entry.t("Спишуть {d}", ["d": w.label])).lineLimit(1).minimumScaleFactor(0.75)
    }

    private func sum(_ w: Snapshot.Wave, _ size: CGFloat) -> some View {
        Text(entry.money(w.sum)).font(.system(size: size, weight: .bold, design: .rounded)).monospacedDigit().minimumScaleFactor(0.5).lineLimit(1).widgetAccentable().privacySensitive()
    }

    private func items(_ w: Snapshot.Wave, _ max: Int) -> some View {
        VStack(spacing: 5) {
            ForEach(Array(w.items.prefix(w.items.count > max ? max - 1 : max).enumerated()), id: \.offset) { _, x in
                HStack(spacing: 6) {
                    Text(x.n).lineLimit(1)
                    Spacer(minLength: 4)
                    Text(entry.money(x.amt, whole: family == .systemSmall)).monospacedDigit().foregroundStyle(.secondary).layoutPriority(1).privacySensitive()
                }
            }
            if w.items.count > max { Text(entry.t("ще {n}", ["n": String(w.items.count - max + 1)])).foregroundStyle(.secondary).frame(maxWidth: .infinity, alignment: .leading) }
        }
        .font(.caption)
    }
}
