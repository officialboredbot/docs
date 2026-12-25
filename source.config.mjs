import { defineDocs, defineConfig } from "fumadocs-mdx/config";

export const docs = defineDocs({
  dir: "content/docs"
});

// Fumadocs skips fenced examples when indexing prose. Use the headings it has
// already assigned so command results follow custom anchors and duplicate titles.
function commandExamples() {
  return (tree, file) => {
    const commands = [];
    const previews = [];
    let heading;

    function visit(node, label) {
      if (node.type === "heading") heading = node.data?.hProperties?.id;
      // Fumadocs converts Markdown images to JSX but keeps the original URL.
      if (label && (node.type === "image" || node.name === "img")) {
        const name = node.url?.match(/^\/discord-([\w-]+)\.png$/)?.[1];
        if (name) previews.push({ id: `example-${name}`, content: label });
      }
      // Table shorthand can include positional arguments such as "/roleinfo role".
      if (node.type === "tableCell") return;
      if (node.type === "code" || node.type === "inlineCode") {
        for (const line of node.value.split("\n")) {
          const match = line.trim().match(/^\/[\w-]+(?=\s|$)(?:\s+[\w-]+(?=\s|$)){0,2}/);
          if (match) commands.push([match[0], heading, node.type === "code"]);
        }
      }
      if (node.name === "PreviewSteps") {
        const attribute = node.attributes.find(item => item.name === "labels");
        const labels = attribute?.value?.data?.estree?.body[0]?.expression?.elements;
        node.children?.forEach((child, i) => visit(child, labels?.[i]?.value));
        return;
      }
      node.children?.forEach(child => visit(child, label));
    }

    visit(tree);
    file.data.guideCommands = commands;
    file.data.guidePreviews = previews;
  };
}

export default defineConfig({
  mdxOptions: {
    remarkPlugins: [commandExamples],
    valueToExport: ["guideCommands", "guidePreviews"]
  }
});
