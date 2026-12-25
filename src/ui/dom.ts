type Child = Node | string | null | undefined | false;
type Props = Record<string, unknown>;

/** Kleiner Elementbauer. on… = Ereignis, sonst Attribut; html = statisches Markup aus dem Repo. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v as EventListener);
    else if (k === 'html') el.innerHTML = String(v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  el.append(...children.filter((c): c is Node | string => !!c));
  return el;
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
export const art = (path: string) => `${import.meta.env.BASE_URL}art/${path}`;
