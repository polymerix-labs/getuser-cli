[All channels](README.md) / [Getuser](../../README.md)

# VK

Sends a wall post using the configured account and optional owner ID. Check the destination if omitting `owner_id`.

## Before you approve

Confirm whether you represent an individual or a community. Match the language of that wall and check who may publish on the community's behalf.

**Example:** A localized release note with one compatibility change for existing members.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect vk --key "$API_KEY" --set owner_id="$OWNER_ID"
getuser connections
```

Check for `vk` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://dev.vk.com/) · [Review and launch](../../README.md#walkthrough)
