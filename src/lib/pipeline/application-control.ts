import { parse, type DefaultTreeAdapterMap } from "parse5";
import { resolvePostingIdentity, type PostingIdentity } from "./posting-identity";

type Node = DefaultTreeAdapterMap["node"];
type Control = { label: string[]; target?: string; anchor: boolean };
const ACTION =
  /^(?:apply(?: now| online| (?:for|to) (?:this|the) (?:job|role|position))?|(?:submit|start) (?:(?:an|your) )?application|i['’]m interested)[.!]?$/i;
const SKIP = new Set(["script", "style", "noscript", "template", "svg", "textarea"]);
const BLOCK = new Set([
  "div",
  "p",
  "br",
  "section",
  "li",
  "h1",
  "h2",
  "h3",
  "h4",
  "tr",
  "article",
  "button",
  "a",
]);

// Inspect the captured markup only. A matching control is never proof of submission.
export function inspectPostingMarkup(body: string, base: string, expected: PostingIdentity) {
  const stack: { node: Node; control?: Control; disabled?: boolean; form?: string }[] = [
    { node: parse(body) },
  ];
  const controls: Control[] = [];
  const targets = new Set<string>();
  const visible: string[] = [];
  let hasBase = false;
  while (stack.length) {
    const item = stack.pop()!;
    const { node } = item;
    let { control, disabled, form } = item;
    if ("value" in node) {
      visible.push(node.value);
      control?.label.push(node.value);
      continue;
    }
    if ("tagName" in node) {
      const tag = node.tagName;
      if (tag === "base") hasBase = true;
      if (SKIP.has(tag)) continue;
      const attrs = new Map(node.attrs.map((a) => [a.name, a.value.trim()]));
      if (tag === "head") {
        if (node.childNodes.some((child) => "tagName" in child && child.tagName === "base")) hasBase = true;
        continue;
      }
      if (
        attrs.has("hidden") ||
        attrs.has("inert") ||
        attrs.get("aria-hidden")?.toLowerCase() === "true" ||
        /(?:display\s*:\s*none|visibility\s*:\s*(?:collapse|hidden))/i.test(attrs.get("style") ?? "")
      )
        continue;
      if (BLOCK.has(tag)) visible.push("\n");
      disabled ||= attrs.has("disabled") || attrs.get("aria-disabled")?.toLowerCase() === "true";
      if (tag === "form") form = attrs.get("action");
      const id = attrs.get("id");
      if (id && tag === "form") targets.add(id);
      if (
        tag === "a" ||
        tag === "button" ||
        (tag === "input" && attrs.get("type")?.toLowerCase() === "submit")
      ) {
        const anchor = tag === "a";
        const target = anchor ? attrs.get("href") : (attrs.get("formaction") ?? form);
        control = { anchor, target, label: [] };
        if (!disabled && !attrs.has("download") && attrs.get("type")?.toLowerCase() !== "reset")
          controls.push(control);
        if (tag === "input" && !disabled) {
          const value = attrs.get("value") ?? "";
          visible.push(value);
          control.label.push(value);
        }
      }
    }
    if ("childNodes" in node) {
      for (let i = node.childNodes.length - 1; i >= 0; i--)
        stack.push({ node: node.childNodes[i], control, disabled, form });
    }
  }
  const text = visible
    .join(" ")
    .split("\n")
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
  const label = controls
    .find(({ label, target, anchor }) => {
      if (!ACTION.test(label.join(" ").replace(/\s+/g, " ").trim())) return false;
      if (target === undefined) return !anchor;
      if (!target || hasBase || !expected.detailPage) return false;
      if (target.startsWith("#"))
        return /^#(?:apply|application)(?:[-_]form)?$/i.test(target) && targets.has(target.slice(1));
      try {
        const url = new URL(target, base);
        if (url.protocol !== "https:" || url.origin !== new URL(base).origin || url.username || url.password)
          return false;
        const identity = resolvePostingIdentity(url.href);
        if (identity.detailPage && identity.identityKey !== expected.identityKey) return false;
        let explicitId = false;
        for (const [key, value] of url.searchParams) {
          if (/^(?:gh_jid|job_?id|req(?:uisition)?_?id|posting_?id)$/i.test(key)) {
            if (value.toLowerCase() !== expected.requisitionId?.toLowerCase()) return false;
            explicitId = true;
          }
        }
        return (
          /\/(?:apply|application|apply-now)\/?$/i.test(url.pathname) &&
          (explicitId ||
            (!!identity.identityKey && identity.identityKey === expected.identityKey) ||
            url.pathname.startsWith(new URL(base).pathname.replace(/\/$/, "") + "/"))
        );
      } catch {
        return false;
      }
    })
    ?.label.join(" ")
    .replace(/\s+/g, " ")
    .trim();
  return { text, label: label && text.includes(label) ? label : undefined };
}
