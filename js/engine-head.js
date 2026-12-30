/* Рушій бюджету для «Команд» і віджетів: той самий код програми, але без екрана.
   Замість браузера — заглушки: вони нічого не роблять і нічого не показують. */
(function(g){
  "use strict";
  g.window = g; g.self = g; g.globalThis = g;
  const nope = function(){}, A = ["forEach", "map", "filter", "some", "find", "every", "reduce", "indexOf", "includes", "slice", "push", "join", "concat"];
  const U = () => new Proxy(function(){}, {
    get(t, k){ if (k === Symbol.toPrimitive) return () => ""; if (k === Symbol.iterator) return function*(){}; if (k === "length" || k === "childElementCount") return 0; if (k === "toString" || k === "valueOf") return () => ""; if (k === "then" || k === "nodeType") return undefined;
      if (k === "firstChild" || k === "nextSibling" || k === "parentNode" || k === "firstElementChild" || k === "nextElementSibling" || k === "parentElement") return null; if (typeof k === "string" && A.includes(k)) return Array.prototype[k].bind([]); return U(); },
    set(){ return true; }, has(){ return true; }, deleteProperty(){ return true; }, apply(){ return U(); }, construct(){ return U(); } });
  const def = (k, v) => { try { if (g[k] === undefined) Object.defineProperty(g, k, { value: v, writable: true, configurable: true }); } catch(_){ } };
  def("document", U()); def("navigator", { language: "uk", userAgent: "engine", onLine: false }); def("location", { protocol: "engine:", href: "engine://budget/", origin: "engine://budget", pathname: "/", search: "", hash: "", hostname: "budget" });
  def("history", { replaceState: nope, pushState: nope }); def("localStorage", { getItem: () => null, setItem: nope, removeItem: nope }); def("sessionStorage", g.localStorage);
  def("matchMedia", () => ({ matches: false, addEventListener: nope, addListener: nope, removeEventListener: nope })); def("getComputedStyle", () => U());
  ["MutationObserver", "IntersectionObserver", "ResizeObserver"].forEach(k => def(k, function(){ this.observe = nope; this.disconnect = nope; this.unobserve = nope; this.takeRecords = () => []; }));
  ["addEventListener", "removeEventListener", "dispatchEvent", "scrollTo", "scrollBy", "alert", "clearTimeout", "clearInterval", "cancelAnimationFrame", "cancelIdleCallback", "queueMicrotask"].forEach(k => def(k, nope));
  ["setTimeout", "setInterval", "requestAnimationFrame", "requestIdleCallback"].forEach(k => def(k, () => 0));
  def("console", { log: nope, warn: nope, error: nope, info: nope, debug: nope }); def("performance", { now: () => Date.now() });
  ["Image", "Audio", "FileReader", "File", "Blob", "FormData", "AbortController", "CustomEvent", "Event", "Worker", "DOMParser", "XMLSerializer", "OffscreenCanvas", "Path2D", "Node", "Element", "HTMLElement", "NodeFilter"].forEach(k => def(k, U()));
  def("URLSearchParams", function(){ this.get = () => null; this.has = () => false; }); def("URL", { createObjectURL: () => "", revokeObjectURL: nope }); def("fetch", () => new Promise(nope)); def("devicePixelRatio", 1); def("innerWidth", 390); def("innerHeight", 844);
  def("atob", () => ""); def("btoa", () => ""); def("TextEncoder", function(){ this.encode = s => ({ length: String(s).length }); }); def("TextDecoder", function(){ this.decode = () => ""; });
})(typeof globalThis !== "undefined" ? globalThis : this);
