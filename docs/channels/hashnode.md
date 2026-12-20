[All channels](README.md) / [Getuser](../../README.md)

# Hashnode

Submits the article title and Markdown through the publishing API. A publication ID is required in addition to the access token.

## Before you approve

Select the publication where you have editorial permission. Review code fences and links before submission. The adapter sends an empty tag list; it does not curate tags or set a canonical URL.

**Example:** Explain how you verified a restore without connecting to production, including the test fixture.

## Connect · Key or connection fields

The Getuser console connection flow for `hashnode` asks for the provider API key or token and `publication_id`. Prepare these values locally, then enter them in the console. Use a trusted machine and keep private values out of Git, `getuser.yaml` and public issues.

Check `hashnode` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://apidocs.hashnode.com/) · [Public commands](../../README.md#commands)
