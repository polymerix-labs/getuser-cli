[All channels](README.md) / [Getuser](../../README.md)

# Bluesky

Uses the handle and an app password to create a session, then creates a text post. It does not start a reply chain.

## Before you approve

Use an app password, not your main password. Keep the useful observation in the post itself. Check length and link rendering: the adapter does not assemble rich-text facets or an image card.

**Example:** A short before-and-after account of what changed when download time was included.

## Connect · Key or connection fields

The Getuser console connection flow for `bluesky` asks for the provider API key or token and `handle`. Prepare these values locally, then enter them in the console. Use a trusted machine and keep private values out of Git, `getuser.yaml` and public issues.

Check `bluesky` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://docs.bsky.app/docs/tutorials/creating-a-post) · [Public commands](../../README.md#commands)
