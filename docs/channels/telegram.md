[All channels](README.md) / [Getuser](../../README.md)

# Telegram

Uses a bot token and the specified chat ID to send a message. The bot needs posting rights in that destination.

## Before you approve

Distinguish a broadcast channel from a discussion group. Test formatting and the exact chat ID in a private test space. Avoid repeated notifications for small edits.

**Example:** A pinned-worthy upgrade notice with one action and a link to the full instructions.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect telegram --key "$API_KEY" --set chat_id="$CHAT_ID"
getuser connections
```

Check for `telegram` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://core.telegram.org/bots/api#sendmessage) · [Review and launch](../../README.md#walkthrough)
