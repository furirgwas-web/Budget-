import AppIntents
import SwiftUI
import WidgetKit

@main
struct BudgetWidgetBundle: WidgetBundle {
    var body: some Widget {
        TodayWidget()
        CategoriesWidget()
        DueWidget()
        if #available(iOS 18.0, *) { AddControl() }
    }
}

struct TodayWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "today", provider: Provider()) { TodayView(entry: $0).containerBackground(.background, for: .widget) }
            .configurationDisplayName("Можна витратити")
            .description("Скільки вільних грошей лишилось на сьогодні.")
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular, .accessoryInline, .accessoryCircular])
    }
}

struct CategoriesWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "cats", provider: Provider()) { CategoriesView(entry: $0).containerBackground(.background, for: .widget) }
            .configurationDisplayName("Категорії")
            .description("Скільки лишилось у категоріях, якими ви користуєтеся найчастіше.")
            .supportedFamilies([.systemMedium, .systemLarge])
    }
}

struct DueWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "due", provider: Provider()) { DueView(entry: $0).containerBackground(.background, for: .widget) }
            .configurationDisplayName("Найближчі списання")
            .description("Коли й скільки спишуть: оренда, підписки, борги.")
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular])
    }
}

// MARK: Кнопка для Пункта керування, екрана блокування й кнопки дії

@available(iOS 18.0, *)
struct AddControl: ControlWidget {
    var body: some ControlWidgetConfiguration {
        StaticControlConfiguration(kind: "add") {
            ControlWidgetButton(action: OpenAddIntent()) { Label("Нова витрата", systemImage: "plus.circle") }
        }
        .displayName("Нова витрата")
        .description("Відкриває форму нової витрати.")
    }
}
