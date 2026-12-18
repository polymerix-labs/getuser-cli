[All channels](README.md) / [Getuser](../../README.md)

# WriteFreely

Signs in to the instance URL and submits a post to the specified collection alias. Without a collection the destination differs.

## Before you approve

Verify the collection alias and visibility. Use a dedicated publishing identity where permitted. If account credentials cannot be delegated, publish manually.

**Example:** A long-form retrospective about a failed drill and what changed afterwards.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect writefreely --set instance="$INSTANCE" --set username="$USERNAME" --set password="$PASSWORD" --set collection="$COLLECTION"
getuser connections
```

Check for `writefreely` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://developers.write.as/docs/api/) · [Review and launch](../../README.md#walkthrough)
