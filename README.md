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

## Command examples

Use the current Discord slash command name and the option labels from the command picker.
For forms, show what to paste in the form separately from the command.
Use `@bored help` when explaining how to mention the bot.

Place a preview next to the command or form it illustrates. Capture Discord at 80%
zoom on a 2× display. The viewer accounts for both when sizing the image.
See [Discord examples](CONTRIBUTING.md#discord-examples) for screenshots and mock data.
Previews open in a keyboard-accessible viewer with zoom and fit controls.
Use sample activity, check the rendered result against the bot and omit private messages.

## Platform icons

Wrap a platform name in `<Platform>Instagram</Platform>` inside a table. Keep the
name as plain text so search and screen readers can find it. Add marks to
`lib/platform.jsx` using `react-icons` or the bot’s artwork in `public/platforms/`.
Use `<div className="platform-table">` around a two-column platform list to
stack its rows on phones. Check both themes at 320 pixels and on desktop.

## Changelog

Add release notes to `content/docs/changelog.mdx` under Overview, newest first.
Use a dated heading and a short release name. Group related changes under
`New Features`, `Changed Behavior` and `Bug Fixes`. Skip empty sections.
Show the command or button that readers can use, and mention any changed
defaults or limits. Keep the engineering log separate. Edit the existing
entry for a same-day correction and preserve older releases and their links.

For promotion releases and big updates, write a separate Discord summary
in `bored-dev/public_changelogs.md`. Use one short line per change with the
server’s add, improve and fixed emojis.
End every Discord changelog with `-# View a more detailed version of this changelog [here](x)` on its own line. Replace `x` with the full URL of that release’s dated docs heading.
Keep the full guides and examples in the docs. Check that both versions
agree before release and keep deployment notes in the engineering log.

## Community

Join the [bored support server](https://discord.com/invite/UePr2KBcFY) if you
have questions.

## License

[MIT](LICENSE)
