[All channels](README.md) / [Getuser](../../README.md)

# Flarum

Creates a discussion with title and body. It does not supply tag relationships.

## Before you approve

Many communities organize discussions by tags rather than boards. If a tag is required or the discussion belongs behind a restricted tag, use the native form.

**Example:** A discussion inviting feedback on a specific extension behavior, not a general promotion.

## Connect · Key or connection fields

A key-based console connection form is not available in this version. The connection requires the provider API key or token and `base_url`. Until the console collects those values, new key-based connections for this channel are unavailable. Existing transitional scripts remain governed by [the migration contract](../../MIGRATION.md); do not treat that compatibility as the public setup path. Keep private values out of Git, `getuser.yaml` and public issues.

Check `flarum` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://docs.flarum.org/) · [Public commands](../../README.md#commands)
