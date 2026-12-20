[All channels](README.md) / [Getuser](../../README.md)

# Slack

Delivers text to the channel configured for an incoming webhook. The webhook is a secret and the CLI does not choose a different destination at launch.

## Before you approve

Verify the workspace and channel with its owner. Keep broad mentions out of routine releases. Follow up in the message thread manually instead of sending repeated channel updates.

**Example:** A two-line heads-up for teams using a deprecated option and the date it changes.

## Connect · Key or connection fields

A key-based console connection form is not available in this version. The connection requires `webhook_url`. Until the console collects those values, new key-based connections for this channel are unavailable. Existing transitional scripts remain governed by [the migration contract](../../MIGRATION.md); do not treat that compatibility as the public setup path. Keep private values out of Git, `getuser.yaml` and public issues.

Check `slack-community` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://api.slack.com/messaging/webhooks) · [Public commands](../../README.md#commands)
