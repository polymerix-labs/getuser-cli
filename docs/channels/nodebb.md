[All channels](README.md) / [Getuser](../../README.md)

# NodeBB

Opens a topic in the numeric category `cid`. A server may also require an authorized `uid`.

## Before you approve

Check category creation rights, tags and moderation queues. Don't open a second topic just because the first is awaiting approval.

**Example:** A plugin compatibility note that names the NodeBB and plugin versions.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect nodebb --set base_url="$BASE_URL" --key "$API_KEY" --set cid="$CID"
getuser connections
```

Check for `nodebb` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://docs.nodebb.org/) · [Review and launch](../../README.md#walkthrough)
