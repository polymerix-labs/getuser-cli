[All channels](README.md) / [Getuser](../../README.md)

# Telegram

Uses a bot token and the specified chat ID to send a message. The bot needs posting rights in that destination.

## Before you approve

Distinguish a broadcast channel from a discussion group. Test formatting and the exact chat ID in a private test space. Avoid repeated notifications for small edits.

**Example:** A pinned-worthy upgrade notice with one action and a link to the full instructions.

## Connect · Key or connection fields

A key-based console connection form is not available in this version. The connection requires the provider API key or token and `chat_id`. Until the console collects those values, new key-based connections for this channel are unavailable. Existing transitional scripts remain governed by [the migration contract](../../MIGRATION.md); do not treat that compatibility as the public setup path. Keep private values out of Git, `getuser.yaml` and public issues.

Check `telegram` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://core.telegram.org/bots/api#sendmessage) · [Public commands](../../README.md#commands)
