import SwiftUI

/// Картка, яку «Команди» і Siri показують після дії.
struct ReplyView: View {
    let icon: String
    let title: String
    let sub: String
    let amount: String

    nonisolated init(_ r: Reply, showValue: Bool = false) {
        icon = r.icon
        title = r.title
        sub = r.sub
        let c = showValue ? r.value : r.cents
        amount = c == 0 && !showValue ? "" : (c > 0 && !showValue ? "+" : "") + Money.text(c, lang: Prefs.lang)
    }

    var body: some View {
        HStack(spacing: 12) {
            if !icon.isEmpty { Text(icon).font(.system(size: 30)) }
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.headline).lineLimit(2)
                if !sub.isEmpty { Text(sub).font(.subheadline).foregroundStyle(.secondary).lineLimit(2) }
            }
            Spacer(minLength: 8)
            if !amount.isEmpty { Text(amount).font(.title3.weight(.semibold)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.7) }
        }
        .padding()
    }
}
