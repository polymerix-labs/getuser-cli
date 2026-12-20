[All channels](README.md) / [Getuser](../../README.md)

# VK

Sends a wall post using the configured account and optional owner ID. Check the destination if omitting `owner_id`.

## Before you approve

Confirm whether you represent an individual or a community. Match the language of that wall and check who may publish on the community's behalf.

**Example:** A localized release note with one compatibility change for existing members.

## Connect · Key or connection fields

The Getuser console connection flow for `vk` asks for the provider API key or token and `owner_id`. Prepare these values locally, then enter them in the console. Use a trusted machine and keep private values out of Git, `getuser.yaml` and public issues.

Check `vk` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://dev.vk.com/) · [Public commands](../../README.md#commands)
