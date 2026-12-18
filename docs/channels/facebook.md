[All channels](README.md) / [Getuser](../../README.md)

# Facebook Pages

Retrieves managed Pages and posts text to the **first Page returned**. It does not select a group or personal profile.

## Before you approve

If you manage multiple Pages and cannot confirm the destination, do not launch. Verify Page permissions and keep member-only group content out of a public Page update.

**Example:** A change in support hours or an onboarding improvement for existing Page followers.

## Connect · OAuth

Authorize the account in your browser. The service must have this provider configured. Do not pass `--set` to an OAuth integration.

```sh
getuser connect facebook
getuser connections
```

Check for `facebook` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://developers.facebook.com/docs/pages-api/posts/) · [Review and launch](../../README.md#walkthrough)
