[All channels](README.md) / [Getuser](../../README.md)

# XenForo

Submits a thread to a forum node. The optional `api_user_id` affects which authorized identity submits it.

## Before you approve

Read the node description and sticky posts. If a thread prefix is mandatory, use the native form; the adapter does not supply one.

**Example:** A support thread with a descriptive title, environment and steps already tried.

## Connect · Key or connection fields

A key-based console connection form is not available in this version. The connection requires the provider API key or token, `base_url` and `node_id`. Until the console collects those values, new key-based connections for this channel are unavailable. Existing transitional scripts remain governed by [the migration contract](../../MIGRATION.md); do not treat that compatibility as the public setup path. Keep private values out of Git, `getuser.yaml` and public issues.

Check `xenforo` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://xenforo.com/docs/dev/rest-api/) · [Public commands](../../README.md#commands)
