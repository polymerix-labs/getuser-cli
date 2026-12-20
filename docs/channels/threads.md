[All channels](README.md) / [Getuser](../../README.md)

# Threads

Creates a text container, then asks Threads to publish that container. Creation alone does not mean the post is visible.

## Before you approve

Keep the opening understandable without a link. Ask a question you can follow up on. Check the profile before retrying a partial submission to avoid duplicates.

**Example:** What is the first thing you check after a restore finishes?

## Connect · OAuth

Authorize `threads` in your browser from the Getuser console connection flow. The service must have this provider configured. Do not pass `--set` to an OAuth integration.

Check `threads` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://developers.facebook.com/docs/threads/) · [Public commands](../../README.md#commands)
