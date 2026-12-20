[All channels](README.md) / [Getuser](../../README.md)

# WordPress

Uses the site REST API with an application password and requests `publish`, not `draft`. Sends the body without converting Markdown to HTML.

## Before you approve

Check author rights, formatting and site editorial workflow. If your site requires an editorial review in WordPress, don't use direct publishing. The CLI preview is not a site preview.

**Example:** An evergreen recovery playbook with code examples checked in your site's renderer.

## Connect · Key or connection fields

A key-based console connection form is not available in this version. The connection requires the provider API key or token, `base_url` and `username`. Until the console collects those values, new key-based connections for this channel are unavailable. Existing transitional scripts remain governed by [the migration contract](../../MIGRATION.md); do not treat that compatibility as the public setup path. Keep private values out of Git, `getuser.yaml` and public issues.

Check `wordpress` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://developer.wordpress.org/rest-api/reference/posts/) · [Public commands](../../README.md#commands)
