[All channels](README.md) / [Getuser](../../README.md)

# Tumblr

Creates a text block in the configured blog using the post title and body. Requires `blog` in addition to OAuth; the CLI cannot select it in the browser flow.

## Before you approve

Verify the blog identity, particularly for secondary blogs. This path doesn't add media, a queue schedule or tags. Use the native editor if those are essential.

**Example:** A short development diary about the decision to support offline use.

## Connect · OAuth

Authorize the account in your browser. The service must have this provider configured. Do not pass `--set` to an OAuth integration.

```sh
getuser connect tumblr
getuser connections
```

Check for `tumblr` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://www.tumblr.com/docs/en/api/v2) · [Review and launch](../../README.md#walkthrough)
