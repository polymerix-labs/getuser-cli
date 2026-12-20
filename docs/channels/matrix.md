[All channels](README.md) / [Getuser](../../README.md)

# Matrix

Sends a plain room message through the homeserver URL to a room ID. No end-to-end encryption workflow is implemented.

## Before you approve

Check room membership, power levels and bridges to other networks. Do not send sensitive content or use this path for encrypted rooms.

**Example:** A public maintenance update for a bridged project room, including the time zone.

## Connect · Key or connection fields

The Getuser console connection flow for `matrix` asks for the provider API key or token, `homeserver` and `room_id`. Prepare these values locally, then enter them in the console. Use a trusted machine and keep private values out of Git, `getuser.yaml` and public issues.

Check `matrix` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://spec.matrix.org/latest/client-server-api/) · [Public commands](../../README.md#commands)
