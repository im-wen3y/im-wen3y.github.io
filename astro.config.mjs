import { defineConfig } from "astro/config";

const languages = new Map([
  ["js", "JavaScript"], ["jsx", "JSX"], ["ts", "TypeScript"], ["tsx", "TSX"],
  ["html", "HTML"], ["css", "CSS"], ["json", "JSON"], ["diff", "Diff"],
  ["text", "텍스트"], ["plaintext", "텍스트"],
]);

const codeBlock = {
  name: "blog-code-block",
  root(node) {
    const pre = node.children[0];
    if (pre?.tagName !== "pre") return;
    const lang = pre.properties.dataLanguage;
    const label = languages.get(lang) ?? (lang || "텍스트");
    node.children = [{
      type: "element", tagName: "figure", properties: { class: "w-code" },
      children: [{
        type: "element", tagName: "figcaption", properties: { class: "w-code__head" },
        children: [{ type: "text", value: label }],
      }, pre],
    }];
  },
};

export default defineConfig({
  site: "https://im-wen3y.github.io",
  markdown: {
    shikiConfig: {
      theme: {
        name: "blog",
        type: "light",
        settings: [
          { settings: { foreground: "var(--code-text)", background: "var(--bg-code)" } },
          { scope: ["keyword", "storage", "constant.language"], settings: { foreground: "var(--code-keyword)" } },
          { scope: "comment", settings: { foreground: "var(--code-comment)" } },
        ],
      },
      transformers: [codeBlock],
    },
  },
});
