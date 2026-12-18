[All channels](README.md) / [Getuser](../../README.md)

# WhatsApp Business

Targets a single recipient. If `template` is configured it sends that named template with `lang`; otherwise it attempts a text message.

## Before you approve

Obtain recipient permission and respect opt-outs. Outside the customer service window, use an approved template where required. Getuser does not establish consent or approve a template. The template can differ from the draft preview.

**Example:** A requested confirmation that an export is available, not a cold launch announcement.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect whatsapp --key "$API_KEY" --set phone_number_id="$PHONE_NUMBER_ID" --set to="$TO"
getuser connections
```

Check for `whatsapp` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://business.whatsapp.com/policy) · [Review and launch](../../README.md#walkthrough)
