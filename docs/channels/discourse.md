[All channels](README.md) / [Getuser](../../README.md)

# Discourse

Creates a topic from a title and raw body. Provide the site URL, authorized username and numeric category ID.

## Before you approve

Search for an existing topic first. Check category templates, tags and trust requirements. The adapter creates a new topic rather than appending to an existing support conversation.

**Example:** A reproducible workaround under the site's tutorials category with the affected version in the title.

## Connect · Key or connection fields

A key-based console connection form is not available in this version. The connection requires the provider API key or token, `base_url`, `api_username` and `category`. Until the console collects those values, new key-based connections for this channel are unavailable. Existing transitional scripts remain governed by [the migration contract](../../MIGRATION.md); do not treat that compatibility as the public setup path. Keep private values out of Git, `getuser.yaml` and public issues.

Check `discourse` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://docs.discourse.org/) · [Public commands](../../README.md#commands)
