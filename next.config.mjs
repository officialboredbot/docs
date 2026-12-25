import { createMDX } from "fumadocs-mdx/next";

const withMDX = createMDX({
  configPath: "source.config.mjs"
});

export default withMDX({
  expireTime: 120,
  turbopack: {
    root: new URL(".", import.meta.url).pathname
  },
  async redirects() {
    return [{ source: "/index", destination: "/", permanent: true }];
  },
  async rewrites() {
    return [
      {
        source: "/logo/bored2d.png",
        destination: "/logo/design3transparent.png"
      }
    ];
  }
});
