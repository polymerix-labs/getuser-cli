[All channels](README.md) / [Getuser](../../README.md)

# Discord

Sends one message to the channel bound to an incoming webhook. It cannot read channel history, join servers or answer members through that webhook.

## Before you approve

Ask a moderator which channel allows updates. Check mentions including `@everyone` and role tags. The adapter does not suppress pings; do not turn a release note into a server-wide alert.

**Example:** A compact patch note in the approved changelog channel, with a link to the migration guide.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect discord --set webhook_url="$WEBHOOK_URL"
getuser connections
```

Check for `discord` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://discord.com/developers/docs/resources/webhook) · [Review and launch](../../README.md#walkthrough)
