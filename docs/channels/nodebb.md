[All channels](README.md) / [Getuser](../../README.md)

# NodeBB

Opens a topic in the numeric category `cid`. A server may also require an authorized `uid`.

## Before you approve

Check category creation rights, tags and moderation queues. Don't open a second topic just because the first is awaiting approval.

**Example:** A plugin compatibility note that names the NodeBB and plugin versions.

## Connect · Key or connection fields

The Getuser console connection flow for `nodebb` asks for the provider API key or token, `base_url` and `cid`. Prepare these values locally, then enter them in the console. Use a trusted machine and keep private values out of Git, `getuser.yaml` and public issues.

Check `nodebb` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://docs.nodebb.org/) · [Public commands](../../README.md#commands)
