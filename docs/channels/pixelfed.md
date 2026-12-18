[All channels](README.md) / [Getuser](../../README.md)

# Pixelfed

Attempts a text-only status using a Mastodon-compatible endpoint at the supplied hostname. No image upload is implemented.

## Before you approve

Check whether the instance even permits text-only posts. When a photo is required, use the native composer and include alt text, credits and permissions.

**Example:** A visual before-and-after comparison belongs in a native photo post, not an empty text placeholder.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect pixelfed --set instance="$INSTANCE" --key "$API_KEY"
getuser connections
```

Check for `pixelfed` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://pixelfed.org/) · [Review and launch](../../README.md#walkthrough)
