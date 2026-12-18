[All channels](README.md) / [Getuser](../../README.md)

# Bluesky

Uses the handle and an app password to create a session, then creates a text post. It does not start a reply chain.

## Before you approve

Use an app password, not your main password. Keep the useful observation in the post itself. Check length and link rendering: the adapter does not assemble rich-text facets or an image card.

**Example:** A short before-and-after account of what changed when download time was included.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect bluesky --set handle="$HANDLE" --key "$API_KEY"
getuser connections
```

Check for `bluesky` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://docs.bsky.app/docs/tutorials/creating-a-post) · [Review and launch](../../README.md#walkthrough)
