[All channels](README.md) / [Getuser](../../README.md)

# WhatsApp Business

Targets a single recipient. If `template` is configured it sends that named template with `lang`; otherwise it attempts a text message.

## Before you approve

Obtain recipient permission and respect opt-outs. Outside the customer service window, use an approved template where required. Getuser does not establish consent or approve a template. The template can differ from the draft preview.

**Example:** A requested confirmation that an export is available, not a cold launch announcement.

## Connect · Key or connection fields

A key-based console connection form is not available in this version. The connection requires the provider API key or token, `phone_number_id` and `to`. Until the console collects those values, new key-based connections for this channel are unavailable. Existing transitional scripts remain governed by [the migration contract](../../MIGRATION.md); do not treat that compatibility as the public setup path. Keep private values out of Git, `getuser.yaml` and public issues.

Check `whatsapp` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://business.whatsapp.com/policy) · [Public commands](../../README.md#commands)
