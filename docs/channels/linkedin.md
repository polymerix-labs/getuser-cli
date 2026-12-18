[All channels](README.md) / [Getuser](../../README.md)

# LinkedIn

Resolves the signed-in member and requests a **public personal** text post. It does not publish as a company Page.

## Before you approve

Confirm that the author can speak publicly about the work. Describe a concrete professional decision and its trade-off without exposing customer or employer information.

**Example:** What a recovery drill taught the on-call team about the gap between backup success and readiness.

## Connect · OAuth

Authorize the account in your browser. The service must have this provider configured. Do not pass `--set` to an OAuth integration.

```sh
getuser connect linkedin
getuser connections
```

Check for `linkedin` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://learn.microsoft.com/en-us/linkedin/consumer/integrations/self-serve/share-on-linkedin) · [Review and launch](../../README.md#walkthrough)
