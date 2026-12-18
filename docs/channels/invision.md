[All channels](README.md) / [Getuser](../../README.md)

# Invision Community

Submits a topic to the specified forum ID through the site's REST API.

## Before you approve

Read forum-specific posting requirements. If a required custom field or attachment cannot be provided, use the site's editor. Check moderation status before retrying.

**Example:** A release support topic with a concise changelog and known limitations.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect invision --set base_url="$BASE_URL" --key "$API_KEY" --set forum_id="$FORUM_ID"
getuser connections
```

Check for `invision` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://invisioncommunity.com/developers/rest-api/) · [Review and launch](../../README.md#walkthrough)
