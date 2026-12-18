[All channels](README.md) / [Getuser](../../README.md)

# Matrix

Sends a plain room message through the homeserver URL to a room ID. No end-to-end encryption workflow is implemented.

## Before you approve

Check room membership, power levels and bridges to other networks. Do not send sensitive content or use this path for encrypted rooms.

**Example:** A public maintenance update for a bridged project room, including the time zone.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect matrix --set homeserver="$HOMESERVER" --key "$API_KEY" --set room_id="$ROOM_ID"
getuser connections
```

Check for `matrix` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://spec.matrix.org/latest/client-server-api/) · [Review and launch](../../README.md#walkthrough)
