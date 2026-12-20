[All channels](README.md) / [Getuser](../../README.md)

# IFTTT

Triggers a Webhooks event by name. The connected Applet determines the real destination and any downstream actions.

## Before you approve

Inspect every action in the Applet and check for feedback loops. Test with a harmless event first. A successful webhook does not prove publication or authorize every downstream action.

**Example:** Send an approved release summary to an internal review queue.

## Connect · Key or connection fields

The Getuser console connection flow for `ifttt` asks for the provider API key or token and `event`. Prepare these values locally, then enter them in the console. Use a trusted machine and keep private values out of Git, `getuser.yaml` and public issues.

Check `ifttt` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://ifttt.com/maker_webhooks) · [Public commands](../../README.md#commands)
