[All channels](README.md) / [Getuser](../../README.md)

# Instagram

For an eligible professional account, creates an image container and then requests publication with a caption. Requires `ig_user_id` and a reachable `image_url` in the plan.

## Before you approve

A text-only plan cannot work. The CLI cannot add a missing account ID through the OAuth prompt. Confirm both inputs on the service and review rights, cropping and private details in screenshots.

**Example:** A readable screenshot of the verified recovery screen using synthetic data.

## Connect · OAuth

Authorize `instagram` in your browser from the Getuser console connection flow. The service must have this provider configured. Do not pass `--set` to an OAuth integration.

Check `instagram` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://developers.facebook.com/docs/instagram-platform/) · [Public commands](../../README.md#commands)
