[All channels](README.md) / [Getuser](../../README.md)

# WriteFreely

Signs in to the instance URL and submits a post to the specified collection alias. Without a collection the destination differs.

## Before you approve

Verify the collection alias and visibility. Use a dedicated publishing identity where permitted. If account credentials cannot be delegated, publish manually.

**Example:** A long-form retrospective about a failed drill and what changed afterwards.

## Connect · Key or connection fields

A key-based console connection form is not available in this version. The connection requires `instance`, `username`, `password` and `collection`. Until the console collects those values, new key-based connections for this channel are unavailable. Existing transitional scripts remain governed by [the migration contract](../../MIGRATION.md); do not treat that compatibility as the public setup path. Keep private values out of Git, `getuser.yaml` and public issues.

Check `writefreely` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://developers.write.as/docs/api/) · [Public commands](../../README.md#commands)
