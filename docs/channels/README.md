[Getuser](../../README.md) / Distribution channels

# Where should this release go?

Start with the people you want to help. An answer belongs in a conversation, a walkthrough in a publication, a migration warning where existing users already read updates.

These guides describe the service adapters, not a promise that every provider is enabled or every account can publish. Provider policies, local moderators and account permissions take precedence. Advice under **Before you approve** is for the person reviewing the plan, not a list of automated checks.

| Destination | Channels |
| --- | --- |
| Developer communities | [DEV Community](devto.md) · [GitHub Discussions](github-discussions.md) · [Hashnode](hashnode.md) · [Lemmy](lemmy.md) · [Reddit](reddit.md) |
| Social networks | [Bluesky](bluesky.md) · [Facebook Pages](facebook.md) · [Instagram](instagram.md) · [LinkedIn](linkedin.md) · [Pinterest](pinterest.md) · [Stocktwits](stocktwits.md) · [Threads](threads.md) · [TikTok](tiktok.md) · [VK](vk.md) · [X](x.md) |
| Federated networks | [Mastodon](mastodon.md) · [Misskey](misskey.md) · [Pixelfed](pixelfed.md) · [Friendica](friendica.md) · [diaspora*](diaspora.md) |
| Messaging and team spaces | [Discord](discord.md) · [Slack](slack-community.md) · [Telegram](telegram.md) · [WhatsApp Business](whatsapp.md) · [LINE](line.md) · [Matrix](matrix.md) · [Zulip](zulip.md) · [Mattermost](mattermost.md) · [Rocket.Chat](rocketchat.md) |
| Forums | [Discourse](discourse.md) · [XenForo](xenforo.md) · [NodeBB](nodebb.md) · [Flarum](flarum.md) · [Vanilla Forums](vanilla-forums.md) · [Invision Community](invision.md) |
| Blogs and publications | [WordPress](wordpress.md) · [WriteFreely](writefreely.md) · [Tumblr](tumblr.md) · [Blogger](blogger.md) |
| Commerce and automation | [Etsy](etsy-api.md) · [IFTTT](ifttt.md) |
| Retired | [Guilded](guilded.md) |

## How to read a guide

1. Choose a destination where you have permission to participate. Check the linked provider reference and any local rules.
2. Run bare `getuser` in your project to link it. Keep `approval: required` and `budget.monthly: 0` under `distribution` in `getuser.yaml` for manually reviewed, free-only distribution. Third-party fees can still apply.
3. Follow the connection instructions in the Getuser console; the onboarding flow opens that console when channel connection is reached. OAuth connection is available there; key-based console forms are not available in this version, so those channels are honestly unavailable for new connections rather than rerouted to a retired command. Keep private values out of Git, `getuser.yaml` and public issues.
4. Inspect the proposed conversation or draft with `getuser inbox --json`, then open interactive `getuser inbox` to review and decide. Scripted one-item review commands are unavailable in this version, so do not use them in scripts. Decline if a required field, review step or permission is missing.
5. After approval, inspect the outcome in `getuser inbox` and the attribution in `getuser learn`. When in doubt, verify the destination directly before retrying.
