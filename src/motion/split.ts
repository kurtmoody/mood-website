/**
 * Wrap each word (or character) of an element in a mask so it can slide up from behind its baseline.
 * Keeps inline formatting (e.g. <em>) and the real text for screen readers and search engines:
 * the element gets aria-label, the pieces are aria-hidden.
 */
export function splitMask(el: HTMLElement, by: "words" | "chars" = "words"): HTMLElement[] {
  if (el.dataset.split === "done") return [...el.querySelectorAll<HTMLElement>(".m-in")];
  el.setAttribute("aria-label", el.textContent?.replace(/\s+/g, " ").trim() ?? "");
  const out: HTMLElement[] = [];
  const wrap = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? "";
      const frag = document.createDocumentFragment();
      const parts = by === "chars" ? [...text] : text.split(/(\s+)/);
      for (const p of parts) {
        if (!p) continue;
        if (/^\s+$/.test(p)) {
          frag.append(p.includes("\n") ? document.createElement("br") : document.createTextNode(" "));
          continue;
        }
        const m = document.createElement("span");
        m.className = "m";
        m.setAttribute("aria-hidden", "true");
        const i = document.createElement("span");
        i.className = "m-in";
        i.textContent = p;
        m.append(i);
        frag.append(m);
        out.push(i);
      }
      node.parentNode?.replaceChild(frag, node);
    } else if (node.nodeType === Node.ELEMENT_NODE && (node as Element).tagName !== "BR") {
      [...node.childNodes].forEach(wrap);
    }
  };
  [...el.childNodes].forEach(wrap);
  el.dataset.split = "done";
  return out;
}
