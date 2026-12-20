[All channels](README.md) / [Getuser](../../README.md)

# Mastodon

Sends a text status to the instance hostname you specify. The adapter does not set visibility or a content warning.

## Before you approve

Read the instance's local rules, language expectations and default visibility. Use the native composer if a content warning or narrower audience is needed.

**Example:** A short explanation of a self-hosting fix with one relevant hashtag.

## Connect · Key or connection fields

A key-based console connection form is not available in this version. The connection requires the provider API key or token and `instance`. Until the console collects those values, new key-based connections for this channel are unavailable. Existing transitional scripts remain governed by [the migration contract](../../MIGRATION.md); do not treat that compatibility as the public setup path. Keep private values out of Git, `getuser.yaml` and public issues.

Check `mastodon` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://docs.joinmastodon.org/methods/statuses/) · [Public commands](../../README.md#commands)
