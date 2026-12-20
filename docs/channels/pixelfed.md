[All channels](README.md) / [Getuser](../../README.md)

# Pixelfed

Attempts a text-only status using a Mastodon-compatible endpoint at the supplied hostname. No image upload is implemented.

## Before you approve

Check whether the instance even permits text-only posts. When a photo is required, use the native composer and include alt text, credits and permissions.

**Example:** A visual before-and-after comparison belongs in a native photo post, not an empty text placeholder.

## Connect · Key or connection fields

A key-based console connection form is not available in this version. The connection requires the provider API key or token and `instance`. Until the console collects those values, new key-based connections for this channel are unavailable. Existing transitional scripts remain governed by [the migration contract](../../MIGRATION.md); do not treat that compatibility as the public setup path. Keep private values out of Git, `getuser.yaml` and public issues.

Check `pixelfed` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://pixelfed.org/) · [Public commands](../../README.md#commands)
