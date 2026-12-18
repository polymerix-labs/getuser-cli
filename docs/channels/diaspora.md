[All channels](README.md) / [Getuser](../../README.md)

# diaspora*

Attempts a status through the configured pod's API. Set `pod` to its full base URL. API availability varies between pods.

## Before you approve

Check the pod's publishing support and privacy defaults. This adapter does not provide an aspect picker, so don't use it for updates restricted to a particular circle.

**Example:** A public project update that is safe to redistribute across pods.

## Connect · Key or connection fields

Set the shell variables below locally. Use a trusted machine: arguments may be visible to other processes. Keep private values out of Git and `getuser.yaml`.

```sh
getuser connect diaspora --set pod="$POD" --key "$API_KEY"
getuser connections
```

Check for `diaspora` in the list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and use `getuser plan` to review the proposed action. Connecting a channel does not force its selection.

## After submission

The current metrics reader does not collect engagement here. Check the destination itself; a run status is not a measure of adoption.

[Provider reference](https://diasporafoundation.org/) · [Review and launch](../../README.md#walkthrough)
