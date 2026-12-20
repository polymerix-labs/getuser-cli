[All channels](README.md) / [Getuser](../../README.md)

# Reddit

Can submit a community post or reply to a specific thread or comment. With an AI-enabled service it can look for existing questions about the problem before suggesting a new post.

## When a reply makes more sense than a post

1. With AI enabled and a connection available, the planner can use incoming comments and look for recent questions. It derives searches from the problem and the first useful outcome, not just your product name.
2. It checks up to two queries across up to three communities, removes duplicates and threads older than 96 hours, then ranks up to eight candidates by activity. These are **candidates**, not a posting queue.
3. The AI planning path checks the account's standing before proposing a promotional submission. A reply must reference a discovered thread or a received comment. For a new post the planner needs a subreddit.
4. Check the actual discussion. If it is closed, solved, off-topic or disallows automated participation, decline. Don't use a reply to bypass a promotion rule.

For a submitted post the service can sample top-level comments. The unanswered count is a heuristic, not a complete inbox; check the thread before responding.

## Before you approve

Read the subreddit rules, pinned threads and moderator guidance, including rules on automation, before any action. A relevant question does not imply permission to promote. Disclose your connection when recommending a tool.

**Example:** Time the download as well as the import. Stop the clock when the application can read a known record. No product link is needed.

## Connect · OAuth

Authorize `reddit` in your browser from the Getuser console connection flow. The service must have this provider configured. Do not pass `--set` to an OAuth integration.

Check `reddit` in the console connection list. This confirms a saved connection, not delivery rights. Keep `distribution.approval: required` and review the proposed action in `getuser inbox` before approval. Connecting a channel does not force its selection.

## After submission

The service can retrieve score and comment count for supported external IDs. A score is not a view count.

[Provider reference](https://redditinc.com/policies/reddit-rules) · [Public commands](../../README.md#commands)
