# bored documentation

This repository contains the source for
[bored's documentation](https://docs.bored.rest/).

The site uses Next.js, [Fumadocs](https://fumadocs.dev), and MDX. Documentation pages are in
`content/docs`.

We welcome corrections and improvements. Please read
[CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## Development

```bash
bun install
bun run dev
```

Run `bun run build` before opening a pull request.
The `geist` package supplies both fonts locally, so the build doesn't fetch them from Google Fonts.

After changing the theme or updating Fumadocs, check the previous and next links on a phone, tablet and desktop. Both descriptions should wrap without clipping or widening the page.

Public copy and commit messages use bored branding. Describe donations as
optional support, separate from server-access payments; do not describe the
entire bot as free.

## Community

Join the [bored support server](https://discord.com/invite/UePr2KBcFY) if you
have questions.

## License

[MIT](LICENSE)
