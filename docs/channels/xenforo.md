[All channels](README.md) / [Getuser](../../README.md)

# XenForo

Submits a thread to a forum node. The optional `api_user_id` affects which authorized identity submits it.

## Before you approve

Read the node description and sticky posts. If a thread prefix is mandatory, use the native form; the adapter does not supply one.

**Example:** A support thread with a descriptive title, environment and steps already tried.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect xenforo --set base_url="$BASE_URL" --key "$API_KEY" --set node_id="$NODE_ID"
getuser connections
```

Check for `xenforo` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://xenforo.com/docs/dev/rest-api/) · [Review and launch](../../README.md#walkthrough)
