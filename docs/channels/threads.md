[All channels](README.md) / [Getuser](../../README.md)

# Threads

Creates a text container, then asks Threads to publish that container. Creation alone does not mean the post is visible.

## Before you approve

Keep the opening understandable without a link. Ask a question you can follow up on. Check the profile before retrying a partial submission to avoid duplicates.

**Example:** What is the first thing you check after a restore finishes?

## Connect · OAuth

Authorize the account in your browser. The service must have this provider configured. Do not pass `--set` to an OAuth integration.

```sh
getuser connect threads
getuser connections
```

Check for `threads` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://developers.facebook.com/docs/threads/) · [Review and launch](../../README.md#walkthrough)
