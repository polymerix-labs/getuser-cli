[All channels](README.md) / [Getuser](../../README.md)

# diaspora*

Attempts a status through the configured pod's API. Set `pod` to its full base URL. API availability varies between pods.

## Before you approve

Check the pod's publishing support and privacy defaults. This adapter does not provide an aspect picker, so don't use it for updates restricted to a particular circle.

**Example:** A public project update that is safe to redistribute across pods.

## Connect · Key or connection fields

A key-based console connection form is not available in this version. The connection requires the provider API key or token and `pod`. Until the console collects those values, new key-based connections for this channel are unavailable. Existing transitional scripts remain governed by [the migration contract](../../MIGRATION.md); do not treat that compatibility as the public setup path. Keep private values out of Git, `getuser.yaml` and public issues.

Check `diaspora` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://diasporafoundation.org/) · [Public commands](../../README.md#commands)
