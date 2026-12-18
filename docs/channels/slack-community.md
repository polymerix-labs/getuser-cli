[All channels](README.md) / [Getuser](../../README.md)

# Slack

Delivers text to the channel configured for an incoming webhook. The webhook is a secret and the CLI does not choose a different destination at launch.

## Before you approve

Verify the workspace and channel with its owner. Keep broad mentions out of routine releases. Follow up in the message thread manually instead of sending repeated channel updates.

**Example:** A two-line heads-up for teams using a deprecated option and the date it changes.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect slack-community --set webhook_url="$WEBHOOK_URL"
getuser connections
```

Check for `slack-community` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://api.slack.com/messaging/webhooks) · [Review and launch](../../README.md#walkthrough)
