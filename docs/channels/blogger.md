[All channels](README.md) / [Getuser](../../README.md)

# Blogger

Inserts a post into a specified blog. The service must supply `blog_id` in addition to the OAuth token; the CLI has no blog picker.

## Before you approve

Check which blog owns the post and preview HTML. The adapter passes through the content rather than rendering Markdown or selecting labels.

**Example:** A searchable walkthrough with a clear title, headings and a version date.

## Connect · OAuth

Authorize `blogger` in your browser from the Getuser console connection flow. The service must have this provider configured. Do not pass `--set` to an OAuth integration.

Check `blogger` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://developers.google.com/blogger/docs/3.0/reference/posts/insert) · [Public commands](../../README.md#commands)
