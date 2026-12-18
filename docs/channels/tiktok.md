[All channels](README.md) / [Getuser](../../README.md)

# TikTok

Starts a video publishing request using a public `video_url` and public visibility. It does not generate video or verify that processing finished.

## Before you approve

Use only if the integration meets current creator consent, URL ownership, visibility and review requirements. If you cannot review the video and choose the required settings, use the native publishing flow instead.

**Example:** A short screen recording showing a failed restore check and how to diagnose it.

## Connect · OAuth

Authorize the account in your browser. The service must have this provider configured. Do not pass `--set` to an OAuth integration.

```sh
getuser connect tiktok
getuser connections
```

Check for `tiktok` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://developers.tiktok.com/doc/content-posting-api-get-started/) · [Review and launch](../../README.md#walkthrough)
