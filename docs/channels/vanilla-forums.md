[All channels](README.md) / [Getuser](../../README.md)

# Vanilla Forums

Creates a Markdown discussion in the indicated category. Confirm the numeric category ID rather than relying on a default.

## Before you approve

Check whether the category expects questions, ideas or ordinary discussions. Getuser creates a discussion, not a poll or a formal idea submission.

**Example:** A how-to for reproducing an account setting in the community's guides category.

## Connect · Key or connection fields

A key-based console connection form is not available in this version. The connection requires the provider API key or token, `base_url` and `category_id`. Until the console collects those values, new key-based connections for this channel are unavailable. Existing transitional scripts remain governed by [the migration contract](../../MIGRATION.md); do not treat that compatibility as the public setup path. Keep private values out of Git, `getuser.yaml` and public issues.

Check `vanilla-forums` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://success.vanillaforums.com/) · [Public commands](../../README.md#commands)
