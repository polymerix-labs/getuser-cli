[All channels](README.md) / [Getuser](../../README.md)

# IFTTT

Triggers a Webhooks event by name. The connected Applet determines the real destination and any downstream actions.

## Before you approve

Inspect every action in the Applet and check for feedback loops. Test with a harmless event first. A successful webhook does not prove publication or authorize every downstream action.

**Example:** Send an approved release summary to an internal review queue.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect ifttt --set event="$EVENT" --key "$API_KEY"
getuser connections
```

Check for `ifttt` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://ifttt.com/maker_webhooks) · [Review and launch](../../README.md#walkthrough)
