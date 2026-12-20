[All channels](README.md) / [Getuser](../../README.md)

# Hashnode

Submits the article title and Markdown through the publishing API. A publication ID is required in addition to the access token.

## Before you approve

Select the publication where you have editorial permission. Review code fences and links before submission. The adapter sends an empty tag list; it does not curate tags or set a canonical URL.

**Example:** Explain how you verified a restore without connecting to production, including the test fixture.

## Connect · Key or connection fields

A key-based console connection form is not available in this version. The connection requires the provider API key or token and `publication_id`. Until the console collects those values, new key-based connections for this channel are unavailable. Existing transitional scripts remain governed by [the migration contract](../../MIGRATION.md); do not treat that compatibility as the public setup path. Keep private values out of Git, `getuser.yaml` and public issues.

Check `hashnode` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://apidocs.hashnode.com/) · [Public commands](../../README.md#commands)
