[All channels](README.md) / [Getuser](../../README.md)

# Etsy

Requests a **draft listing**, not a public product. Requires shop and taxonomy IDs, an application key and valid listing data beyond browser sign-in.

## Before you approve

Confirm seller eligibility, price, product type, images and disclosure requirements in Shop Manager. Default fields are not a substitute for a compliant listing. Do not publish software promotion as a placeholder product.

**Example:** A draft for an eligible original item that the shop owner completes and reviews manually.

## Connect · OAuth

Authorize the account in your browser. The service must have this provider configured. Do not pass `--set` to an OAuth integration.

```sh
getuser connect etsy-api
getuser connections
```

Check for `etsy-api` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://www.etsy.com/legal/sellers/) · [Review and launch](../../README.md#walkthrough)
