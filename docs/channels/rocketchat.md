[All channels](README.md) / [Getuser](../../README.md)

# Rocket.Chat

Posts through the specified server and user identity. Set `channel` explicitly: the adapter otherwise targets `#general`.

## Before you approve

Confirm the workspace and bot identity before connecting. Check whether the destination is bridged or externally visible. Avoid accidental organization-wide updates.

**Example:** An integration change for the specific room that maintains the connector.

## Connect · Key or connection fields

A key-based console connection form is not available in this version. The connection requires the provider API key or token, `base_url`, `user_id` and `channel`. Until the console collects those values, new key-based connections for this channel are unavailable. Existing transitional scripts remain governed by [the migration contract](../../MIGRATION.md); do not treat that compatibility as the public setup path. Keep private values out of Git, `getuser.yaml` and public issues.

Check `rocketchat` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://developer.rocket.chat/) · [Public commands](../../README.md#commands)
