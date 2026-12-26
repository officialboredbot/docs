# Contributing

We welcome corrections and improvements to bored's documentation.

Most changes belong in `content/docs`. Check the existing page before editing
it and make sure examples match bored's current behavior.

For larger changes, open an issue first so the structure can be discussed.

## Pull requests

1. Fork the repository and create a branch.
2. Make the change and keep it focused.
3. Run `bun install` and `bun run build`.
4. Open a pull request with a short description.

## Discord examples

Show the reply next to the command that produced it. For profiles, social posts
and other cards with artwork, run the command with sample data and use the
same renderer as the bot. Include the avatar, artwork and buttons. Check that
mentions, links and private replies look right in the Discord client.

For a screenshot, use the official Discord client without plugins. Use a test
server and keep private messages and credentials out of the image.

Save each preview as `public/discord-name.png` and describe the result in
the alt text. Check the full image and its mobile view. Keep the filename
when you update a preview so links to it still work.

See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before contributing.
