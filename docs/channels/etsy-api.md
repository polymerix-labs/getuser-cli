[All channels](README.md) / [Getuser](../../README.md)

# Etsy

Requests a **draft listing**, not a public product. Requires shop and taxonomy IDs, an application key and valid listing data beyond browser sign-in.

## Before you approve

Confirm seller eligibility, price, product type, images and disclosure requirements in Shop Manager. Default fields are not a substitute for a compliant listing. Do not publish software promotion as a placeholder product.

**Example:** A draft for an eligible original item that the shop owner completes and reviews manually.

## Connect · OAuth

Authorize `etsy-api` in your browser from the Getuser console connection flow. The service must have this provider configured. Do not pass `--set` to an OAuth integration.

Check `etsy-api` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://www.etsy.com/legal/sellers/) · [Public commands](../../README.md#commands)
