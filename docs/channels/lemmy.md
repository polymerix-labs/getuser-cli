[All channels](README.md) / [Getuser](../../README.md)

# Lemmy

Signs in to the configured instance and submits a new community post. Use the instance hostname and a community ID resolved on that instance.

## Before you approve

Check both instance rules and community rules. A federated community can have different local IDs. Avoid duplicate posts across instances that mirror the same community.

**Example:** A single question about a reproducible compatibility issue in the relevant project community.

## Connect · Key or connection fields

A key-based console connection form is not available in this version. The connection requires `instance`, `username`, `password` and `community_id`. Until the console collects those values, new key-based connections for this channel are unavailable. Existing transitional scripts remain governed by [the migration contract](../../MIGRATION.md); do not treat that compatibility as the public setup path. Keep private values out of Git, `getuser.yaml` and public issues.

Check `lemmy` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://join-lemmy.org/docs/) · [Public commands](../../README.md#commands)
