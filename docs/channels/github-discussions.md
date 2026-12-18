[All channels](README.md) / [Getuser](../../README.md)

# GitHub Discussions

Looks up the repository and its first ten discussion categories. Prefers a name containing Announce or General, otherwise uses the first category. Creates a discussion, not an issue.

## Before you approve

Set `repo` to `owner/name`. Enable Discussions and check the fallback category before approval. Use your own project's announcement space, not another maintainer's support queue.

**Example:** A migration note with the affected versions, rollback steps and a request for upgrade reports.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect github-discussions --key "$API_KEY" --set repo="$REPO"
getuser connections
```

Check for `github-discussions` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://docs.github.com/en/discussions) · [Review and launch](../../README.md#walkthrough)
