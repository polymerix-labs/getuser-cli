[All channels](README.md) / [Getuser](../../README.md)

# Mastodon

Sends a text status to the instance hostname you specify. The adapter does not set visibility or a content warning.

## Before you approve

Read the instance's local rules, language expectations and default visibility. Use the native composer if a content warning or narrower audience is needed.

**Example:** A short explanation of a self-hosting fix with one relevant hashtag.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect mastodon --key "$API_KEY" --set instance="$INSTANCE"
getuser connections
```

Check for `mastodon` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://docs.joinmastodon.org/methods/statuses/) · [Review and launch](../../README.md#walkthrough)
