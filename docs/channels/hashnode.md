[All channels](README.md) / [Getuser](../../README.md)

# Hashnode

Submits the article title and Markdown through the publishing API. A publication ID is required in addition to the access token.

## Before you approve

Select the publication where you have editorial permission. Review code fences and links before submission. The adapter sends an empty tag list; it does not curate tags or set a canonical URL.

**Example:** Explain how you verified a restore without connecting to production, including the test fixture.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect hashnode --key "$API_KEY" --set publication_id="$PUBLICATION_ID"
getuser connections
```

Check for `hashnode` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://apidocs.hashnode.com/) · [Review and launch](../../README.md#walkthrough)
