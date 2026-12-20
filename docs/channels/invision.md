[All channels](README.md) / [Getuser](../../README.md)

# Invision Community

Submits a topic to the specified forum ID through the site's REST API.

## Before you approve

Read forum-specific posting requirements. If a required custom field or attachment cannot be provided, use the site's editor. Check moderation status before retrying.

**Example:** A release support topic with a concise changelog and known limitations.

## Connect · Key or connection fields

A key-based console connection form is not available in this version. The connection requires the provider API key or token, `base_url` and `forum_id`. Until the console collects those values, new key-based connections for this channel are unavailable. Existing transitional scripts remain governed by [the migration contract](../../MIGRATION.md); do not treat that compatibility as the public setup path. Keep private values out of Git, `getuser.yaml` and public issues.

Check `invision` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://invisioncommunity.com/developers/rest-api/) · [Public commands](../../README.md#commands)
