[All channels](README.md) / [Getuser](../../README.md)

# Flarum

Creates a discussion with title and body. It does not supply tag relationships.

## Before you approve

Many communities organize discussions by tags rather than boards. If a tag is required or the discussion belongs behind a restricted tag, use the native form.

**Example:** A discussion inviting feedback on a specific extension behavior, not a general promotion.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect flarum --set base_url="$BASE_URL" --key "$API_KEY"
getuser connections
```

Check for `flarum` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://docs.flarum.org/) · [Review and launch](../../README.md#walkthrough)
