# Guard Teemay Studio saves against accidental undo

Task 7e4b-design-studio-mc spans the connector in homelab and Teemay branches in Design Studio. Existing Teemay application history stays intact.

## Save invariant

After validating the edit and checking for conflicts under the branch lock, compare the resulting Git blob at the literal path against earlier versions on the same branch, including the fork version. Cover passage replacements, whole-file saves and recreation. Compare actual staged content to account for Git normalization. Keep unchanged saves distinct. Reject a match with an actionable commit identifier, age and explicit-undo guidance. Leave no change to Git, preview, checks or saved branch metadata on refusal.

## Explicit recovery

Require the exact human instruction in user_message_verbatim for edits. Introduce destructive revert_commit with branch, commit and user_words. Only editors on live managed branches may reverse a scoped, single-file Studio change. Append a new attributed commit with the original SHA and words, preserving unrelated saves. Refuse stale, conflicting, ambiguous or unsafe targets. Reuse preview, audit and check scheduling. Tell agents to clarify short or ambiguous replies after interruptions.

## Human recovery and verification

Show branch history in About this branch. Offer eligible editors a restore action with clear scope and feedback through the same guarded reversal. Test the December 16 pattern with real Git fixtures, earlier versions, failed and successful reversals, permission boundaries and Studio rendering. Refresh the tool contract, operator documentation and project knowledge. Review the changes independently before opening and merging both PRs.
