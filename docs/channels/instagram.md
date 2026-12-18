[All channels](README.md) / [Getuser](../../README.md)

# Instagram

For an eligible professional account, creates an image container and then requests publication with a caption. Requires `ig_user_id` and a reachable `image_url` in the plan.

## Before you approve

A text-only plan cannot work. The CLI cannot add a missing account ID through the OAuth prompt. Confirm both inputs on the service and review rights, cropping and private details in screenshots.

**Example:** A readable screenshot of the verified recovery screen using synthetic data.

## Connect · OAuth

Authorize the account in your browser. The service must have this provider configured. Do not pass `--set` to an OAuth integration.

```sh
getuser connect instagram
getuser connections
```

Check for `instagram` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://developers.facebook.com/docs/instagram-platform/) · [Review and launch](../../README.md#walkthrough)
