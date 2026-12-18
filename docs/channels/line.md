[All channels](README.md) / [Getuser](../../README.md)

# LINE

Uses the Messaging API broadcast endpoint with a channel access token. This is not a test message to one recipient.

## Before you approve

Check the official account, follower audience, sending quota and cost before approval. Use a separate test account for previews. A free Getuser run does not eliminate provider fees.

**Example:** A single time-sensitive service notice relevant to all followers.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect line --key "$API_KEY"
getuser connections
```

Check for `line` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://developers.line.biz/en/docs/messaging-api/sending-messages/) · [Review and launch](../../README.md#walkthrough)
