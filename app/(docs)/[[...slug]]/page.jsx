import { source } from "../../../lib/source.js";
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/layouts/docs/page";
import { createRelativeLink } from "fumadocs-ui/mdx";
import { notFound } from "next/navigation";
import { getMDXComponents } from "../../../mdx-components.jsx";

// Keep shared caches from serving an old guide after a release.
export const revalidate = 120;

export default async function Page(props) {
  const params = await props.params;
  const slug = params.slug ?? [];
  const page = source.getPage(slug);
  if (!page) notFound();

  const MDX = page.data.body;
  // Keep the active release and archived months within reach on the long changelog.
  const toc = slug[0] === "changelog"
    ? page.data.toc.filter((item) => item.depth === 2)
    : page.data.toc;

  return (
    <DocsPage toc={toc} full={page.data.full} tableOfContent={{ style: "clerk", single: true }}>
      {!page.data.full ? <DocsTitle>{page.data.title}</DocsTitle> : null}
      {!page.data.full ? <DocsDescription>{page.data.description}</DocsDescription> : null}
      <DocsBody>
        <MDX
          components={getMDXComponents({
            a: createRelativeLink(source, page)
          })}
        />
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props) {
  const params = await props.params;
  const slug = params.slug ?? [];
  const page = source.getPage(slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description
  };
}
