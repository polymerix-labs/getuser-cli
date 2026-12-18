[All channels](README.md) / [Getuser](../../README.md)

# Discourse

Creates a topic from a title and raw body. Provide the site URL, authorized username and numeric category ID.

## Before you approve

Search for an existing topic first. Check category templates, tags and trust requirements. The adapter creates a new topic rather than appending to an existing support conversation.

**Example:** A reproducible workaround under the site's tutorials category with the affected version in the title.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect discourse --set base_url="$BASE_URL" --key "$API_KEY" --set api_username="$API_USERNAME" --set category="$CATEGORY"
getuser connections
```

Check for `discourse` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://docs.discourse.org/) · [Review and launch](../../README.md#walkthrough)
