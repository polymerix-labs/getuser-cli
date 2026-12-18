[All channels](README.md) / [Getuser](../../README.md)

# Rocket.Chat

Posts through the specified server and user identity. Set `channel` explicitly: the adapter otherwise targets `#general`.

## Before you approve

Confirm the workspace and bot identity before connecting. Check whether the destination is bridged or externally visible. Avoid accidental organization-wide updates.

**Example:** An integration change for the specific room that maintains the connector.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect rocketchat --set base_url="$BASE_URL" --key "$API_KEY" --set user_id="$USER_ID" --set channel="$CHANNEL"
getuser connections
```

Check for `rocketchat` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://developer.rocket.chat/) · [Review and launch](../../README.md#walkthrough)
