[All channels](README.md) / [Getuser](../../README.md)

# LINE

Uses the Messaging API broadcast endpoint with a channel access token. This is not a test message to one recipient.

## Before you approve

Check the official account, follower audience, sending quota and cost before approval. Use a separate test account for previews. A free Getuser run does not eliminate provider fees.

**Example:** A single time-sensitive service notice relevant to all followers.

## Connect · Key or connection fields

A key-based console connection form is not available in this version. The connection requires the provider API key or token. Until the console collects those values, new key-based connections for this channel are unavailable. Existing transitional scripts remain governed by [the migration contract](../../MIGRATION.md); do not treat that compatibility as the public setup path. Keep private values out of Git, `getuser.yaml` and public issues.

Check `line` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://developers.line.biz/en/docs/messaging-api/sending-messages/) · [Public commands](../../README.md#commands)
