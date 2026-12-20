[All channels](README.md) / [Getuser](../../README.md)

# Zulip

Targets a stream using the bot email and API key. Set `site` to the organization URL. The draft title becomes the topic; a missing title falls back to `Annonce`.

## Before you approve

Use a stable, descriptive topic so readers can follow one release without subscribing to every discussion. Check stream visibility and bot access.

**Example:** Post the migration checklist under the existing topic for the affected version.

## Connect · Key or connection fields

The Getuser console connection flow for `zulip` asks for the provider API key or token, `site`, `email` and `stream`. Prepare these values locally, then enter them in the console. Use a trusted machine and keep private values out of Git, `getuser.yaml` and public issues.

Check `zulip` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://zulip.com/api/send-message) · [Public commands](../../README.md#commands)
