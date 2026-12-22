import { t } from "./i18n";

// Resolve required nodes once and report markup drift at the selector.
export function get(selector: string): HTMLElement;
export function get<T extends Element>(selector: string, type: { new(): T }): T;
export function get(selector: string, type: { new(): Element } = HTMLElement) {
  const node = document.querySelector(selector);
  if (!(node instanceof type)) throw new Error("Missing or invalid element: " + selector);
  return node;
}

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K, text?: string | number | null, className?: string
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (text != null) node.textContent = String(text);
  if (className) node.className = className;
  return node;
}

export function copier(label: string, value: string, css?: string) {
  const button = el("button", label, css);
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(value);
      button.textContent = t("Copied", "已复制");
      setTimeout(() => { button.textContent = label; }, 1700);
    } catch {
      const fallback = el("code", value);
      button.replaceWith(fallback);
      const range = document.createRange();
      range.selectNodeContents(fallback);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  };
  return button;
}
