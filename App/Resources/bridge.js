/* Місток між програмою й застосунком: ті самі виклики, що й у Capacitor, але без зайвих бібліотек */
(() => {
  const H = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.budget; if (!H || window.Capacitor) return;
  const call = (plugin, method, opts) => H.postMessage({ plugin, method, opts: opts || {} }), on = ["Filesystem", "Share", "NativeBiometric", "Haptics", "Budget"];
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "ios", isPluginAvailable: n => on.includes(n), nativePromise: call,
    Plugins: { Haptics: { impact: o => call("Haptics", "impact", o) }, NativeBiometric: {} } };
})();
