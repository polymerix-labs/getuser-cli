[All channels](README.md) / [Getuser](../../README.md)

# Misskey

Creates a text note on the supplied instance hostname. No local-only flag, poll or content warning is supplied.

## Before you approve

Check the server's federation policy and default audience. If the message is intended only for local members, do not assume it stays local.

**Example:** A concise note about an accessibility improvement, written in the local community's language.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect misskey --set instance="$INSTANCE" --key "$API_KEY"
getuser connections
```

Check for `misskey` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://misskey-hub.net/en/docs/) · [Review and launch](../../README.md#walkthrough)
