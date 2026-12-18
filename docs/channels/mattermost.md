[All channels](README.md) / [Getuser](../../README.md)

# Mattermost

Creates a message in the channel identified by its ID on the configured server. It does not select a thread parent.

## Before you approve

Verify team membership and channel visibility. Keep ongoing incident chatter in its own thread; a new top-level message should communicate a material change.

**Example:** A maintenance completion notice with a validation step and an escalation contact.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect mattermost --set base_url="$BASE_URL" --key "$API_KEY" --set channel_id="$CHANNEL_ID"
getuser connections
```

Check for `mattermost` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://api.mattermost.com/) · [Review and launch](../../README.md#walkthrough)
