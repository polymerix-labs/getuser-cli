[All channels](README.md) / [Getuser](../../README.md)

# Mattermost

Creates a message in the channel identified by its ID on the configured server. It does not select a thread parent.

## Before you approve

Verify team membership and channel visibility. Keep ongoing incident chatter in its own thread; a new top-level message should communicate a material change.

**Example:** A maintenance completion notice with a validation step and an escalation contact.

## Connect · Key or connection fields

A key-based console connection form is not available in this version. The connection requires the provider API key or token, `base_url` and `channel_id`. Until the console collects those values, new key-based connections for this channel are unavailable. Existing transitional scripts remain governed by [the migration contract](../../MIGRATION.md); do not treat that compatibility as the public setup path. Keep private values out of Git, `getuser.yaml` and public issues.

Check `mattermost` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://api.mattermost.com/) · [Public commands](../../README.md#commands)
