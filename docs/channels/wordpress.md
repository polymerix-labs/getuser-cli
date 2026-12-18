[All channels](README.md) / [Getuser](../../README.md)

# WordPress

Uses the site REST API with an application password and requests `publish`, not `draft`. Sends the body without converting Markdown to HTML.

## Before you approve

Check author rights, formatting and site editorial workflow. If your site requires an editorial review in WordPress, don't use direct publishing. The CLI preview is not a site preview.

**Example:** An evergreen recovery playbook with code examples checked in your site's renderer.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect wordpress --set base_url="$BASE_URL" --set username="$USERNAME" --key "$API_KEY"
getuser connections
```

Check for `wordpress` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://developer.wordpress.org/rest-api/reference/posts/) · [Review and launch](../../README.md#walkthrough)
