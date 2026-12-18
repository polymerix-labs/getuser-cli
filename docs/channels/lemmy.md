[All channels](README.md) / [Getuser](../../README.md)

# Lemmy

Signs in to the configured instance and submits a new community post. Use the instance hostname and a community ID resolved on that instance.

## Before you approve

Check both instance rules and community rules. A federated community can have different local IDs. Avoid duplicate posts across instances that mirror the same community.

**Example:** A single question about a reproducible compatibility issue in the relevant project community.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect lemmy --set instance="$INSTANCE" --set username="$USERNAME" --set password="$PASSWORD" --set community_id="$COMMUNITY_ID"
getuser connections
```

Check for `lemmy` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://join-lemmy.org/docs/) · [Review and launch](../../README.md#walkthrough)
