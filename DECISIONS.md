# AI / Agent Infrastructure — Decisions

<!-- This is your working document. Keep it updated as you go. It matters as much
     as the code: we read it to understand how you think, not just what you changed. -->

## Audit Findings

<!-- For each issue you find, document:
     - What the issue is and which file it's in
     - Why it matters (security risk, data integrity, reliability)
     - Severity (critical / high / medium / low)
     - How you fixed it (fill this in during Phase 2)
     Where you can, name the *class* of bug, not just the single instance. -->

## Agent Runtime & Security

<!-- The core questions:
     - Where does the runtime get the identity it authorizes against? Where SHOULD it?
     - Which inputs to the loop are trusted, and which are attacker-controllable?
     - How should a tool call be authorized, and when (relative to its side effects)?
     - Should every tool be callable by the model? -->

## Reliability & Failure Modes

<!-- - What happens when the model is slow, or never returns?
     - What happens when the model loops, or calls tools forever?
     - What happens across multiple turns of a conversation?
     - What happens when a tool throws? -->

## Eval / Guard Implemented (Phase 3a)

<!-- Describe the eval or regression guard you wrote:
     - What does it assert?
     - Does it fail on the pre-fix code and pass after your fix? (This is the point.)
     - How would you extend this idea to catch a class of regressions, not one instance? -->

## Improvements Proposed (Phase 3b)

<!-- Describe 2 additional improvements you would make with more time.
     For each: what, why, estimated effort, and trade-offs. -->

## AI Usage

<!-- If you used AI tools, describe:
     - Which tools and how you used them
     - What you validated or changed from AI suggestions
     - What you chose NOT to use AI for and why
     If you used AI to help audit or fix, note what you verified about its output,
     especially anything security-related. An AI-suggested fix that patches the
     symptom but not the bug class is exactly the failure mode this challenge is about.
     If you did not use AI tools, simply state that. -->
