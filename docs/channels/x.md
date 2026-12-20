[All channels](README.md) / [Getuser](../../README.md)

# X

Submits a single text post using the authorized account. API access and write limits depend on the application's provider plan.

## Before you approve

Check current automation rules and length after links are added. Do not use unsolicited mentions or duplicate posts. This adapter does not build a thread or send direct messages.

**Example:** A single reproducible command and the specific problem it diagnoses.

## Connect · OAuth

Authorize `x` in your browser from the Getuser console connection flow. The service must have this provider configured. Do not pass `--set` to an OAuth integration.

Check `x` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://help.x.com/en/rules-and-policies/x-automation) · [Public commands](../../README.md#commands)
