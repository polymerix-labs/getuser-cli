[All channels](README.md) / [Getuser](../../README.md)

# GitHub Discussions

Looks up the repository and its first ten discussion categories. Prefers a name containing Announce or General, otherwise uses the first category. Creates a discussion, not an issue.

## Before you approve

Set `repo` to `owner/name`. Enable Discussions and check the fallback category before approval. Use your own project's announcement space, not another maintainer's support queue.

**Example:** A migration note with the affected versions, rollback steps and a request for upgrade reports.

## Connect · Key or connection fields

A key-based console connection form is not available in this version. The connection requires the provider API key or token and `repo`. Until the console collects those values, new key-based connections for this channel are unavailable. Existing transitional scripts remain governed by [the migration contract](../../MIGRATION.md); do not treat that compatibility as the public setup path. Keep private values out of Git, `getuser.yaml` and public issues.

Check `github-discussions` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://docs.github.com/en/discussions) · [Public commands](../../README.md#commands)
