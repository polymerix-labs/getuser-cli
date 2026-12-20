[All channels](README.md) / [Getuser](../../README.md)

# Discord

Sends one message to the channel bound to an incoming webhook. It cannot read channel history, join servers or answer members through that webhook.

## Before you approve

Ask a moderator which channel allows updates. Check mentions including `@everyone` and role tags. The adapter does not suppress pings; do not turn a release note into a server-wide alert.

**Example:** A compact patch note in the approved changelog channel, with a link to the migration guide.

## Connect · Key or connection fields

The Getuser console connection flow for `discord` asks for `webhook_url`. Prepare these values locally, then enter them in the console. Use a trusted machine and keep private values out of Git, `getuser.yaml` and public issues.

Check `discord` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://discord.com/developers/docs/resources/webhook) · [Public commands](../../README.md#commands)
