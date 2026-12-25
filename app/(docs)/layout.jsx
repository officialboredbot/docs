import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { baseOptions } from "../../lib/layout.shared.jsx";
import { source } from "../../lib/source.js";

export default function Layout({ children }) {
  return (
    <>
      <a href="#nd-page" className="skip-guide">Skip to guide</a>
      <DocsLayout tree={source.getPageTree()} {...baseOptions()}>
        {children}
      </DocsLayout>
    </>
  );
}
