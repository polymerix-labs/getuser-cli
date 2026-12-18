[All channels](README.md) / [Getuser](../../README.md)

# Friendica

Submits text to the server's Mastodon-compatible status endpoint. This requires a compatible server and an instance hostname.

## Before you approve

Check the default audience and federation scope. The integration doesn't select a private contact group. Keep private conversation excerpts out of public updates.

**Example:** A public note about a federation compatibility change with affected versions.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect friendica --set instance="$INSTANCE" --key "$API_KEY"
getuser connections
```

Check for `friendica` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://friendi.ca/) · [Review and launch](../../README.md#walkthrough)
