[All channels](README.md) / [Getuser](../../README.md)

# Pinterest

Creates a Pin from a title, description, destination link and image URL. A `board_id` must be available to the adapter.

## Before you approve

Check the board topic, image rights and landing page. OAuth alone does not select a board in the CLI. A missing image or board is a reason to stop, not to reuse another Pin.

**Example:** A legible vertical recovery checklist linked to the full guide.

## Connect · OAuth

Authorize `pinterest` in your browser from the Getuser console connection flow. The service must have this provider configured. Do not pass `--set` to an OAuth integration.

Check `pinterest` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://developers.pinterest.com/docs/api/v5/) · [Public commands](../../README.md#commands)
