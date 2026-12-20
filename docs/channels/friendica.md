[All channels](README.md) / [Getuser](../../README.md)

# Friendica

Submits text to the server's Mastodon-compatible status endpoint. This requires a compatible server and an instance hostname.

## Before you approve

Check the default audience and federation scope. The integration doesn't select a private contact group. Keep private conversation excerpts out of public updates.

**Example:** A public note about a federation compatibility change with affected versions.

## Connect · Key or connection fields

A key-based console connection form is not available in this version. The connection requires the provider API key or token and `instance`. Until the console collects those values, new key-based connections for this channel are unavailable. Existing transitional scripts remain governed by [the migration contract](../../MIGRATION.md); do not treat that compatibility as the public setup path. Keep private values out of Git, `getuser.yaml` and public issues.

Check `friendica` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://friendi.ca/) · [Public commands](../../README.md#commands)
