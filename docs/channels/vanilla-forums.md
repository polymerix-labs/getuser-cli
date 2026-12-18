[All channels](README.md) / [Getuser](../../README.md)

# Vanilla Forums

Creates a Markdown discussion in the indicated category. Confirm the numeric category ID rather than relying on a default.

## Before you approve

Check whether the category expects questions, ideas or ordinary discussions. Getuser creates a discussion, not a poll or a formal idea submission.

**Example:** A how-to for reproducing an account setting in the community's guides category.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect vanilla-forums --set base_url="$BASE_URL" --key "$API_KEY" --set category_id="$CATEGORY_ID"
getuser connections
```

Check for `vanilla-forums` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://success.vanillaforums.com/) · [Review and launch](../../README.md#walkthrough)
