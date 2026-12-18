[All channels](README.md) / [Getuser](../../README.md)

# Stocktwits

Requests a text message through the connected account. Availability depends on the provider granting API access.

## Before you approve

Use only for a genuinely relevant financial discussion. Avoid unrelated cashtags, unsupported performance promises and promotional repetition. Disclose conflicts of interest.

**Example:** A factual correction to the interpretation of a market-data export, with its time zone.

## Connect · OAuth

Authorize the account in your browser. The service must have this provider configured. Do not pass `--set` to an OAuth integration.

```sh
getuser connect stocktwits
getuser connections
```

Check for `stocktwits` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://stocktwits.com/) · [Review and launch](../../README.md#walkthrough)
