# PawTrack AI / Agent Infrastructure Challenge

## The Scenario

You're joining **PawTrack**, a pet-sitting startup that connects pet owners with local sitters. The team shipped an **AI assistant** that lets staff manage bookings by chat — *"cancel Rex's Thursday booking"*, *"who's sitting for the Portland pets tomorrow?"*

The assistant runs an **agent loop**: it calls a model, the model requests **tool calls** against the booking, pet, and owner data, the runtime executes them and feeds the results back, and it repeats until the model has an answer for the user.

The engineer who built it moved fast to prove the concept — and it works in the demo. But the team is nervous about turning it on for all tenants:

- **A staff member in one city saw booking data from another city** through the assistant.
- **During testing, the assistant cancelled a batch of bookings nobody asked it to cancel.**
- **When the model provider was slow, the whole assistant hung** instead of failing cleanly.

Your job: **audit the agent runtime, fix what's broken, and harden it** so a tool-calling agent is safe to expose to real tenants.

## Time Limit

**90 minutes.** We value thoughtfulness over completeness. It's better to fix fewer things well and explain your reasoning than to rush through everything. Document your decisions as you go in `DECISIONS.md`.

## The Model Is a Deterministic Fake — On Purpose

There is **no API key and no network**. The "model" is a scripted stand-in (`src/agent/fake-model.ts`) that plays a fixed sequence of responses per scenario, so the runtime behaves identically on every run.

This is deliberate. The hard problems in this role are **systems problems** — tool-call correctness, authorization inside the loop, multi-turn state, failure handling, evaluation of non-deterministic behavior — not prompt wording. The fake model is also intentionally **obedient**: when a tool result contains text that looks like an instruction, it follows it, exactly like a real model can be talked into doing.

**Do not fix this challenge by making the model smarter.** A production runtime cannot assume the model will refuse. The safety has to live in the runtime and the tools. (You should not need to modify `fake-model.ts` or the scenario definitions at all.)

## What You'll Find

```
pawtrack-ai-challenge/
  src/
    agent/
      agent-loop.ts          # THE CORE: model → tool-call → execute → feed-back loop
      fake-model.ts          # deterministic scripted "model" (do not modify)
      tool-registry.ts       # tool definitions + dispatch
      context.ts             # AgentContext: session identity + conversation state
    tools/
      booking-tools.ts       # getBooking, listBookings, cancelBooking, cancelAllBookings
      pet-tools.ts           # getPet
    store/
      memory-store.ts        # in-memory data store (do NOT modify)
      seed.ts                # seed data (do NOT modify)
    types/
      index.ts               # AuthContext, ToolCall, ToolResult, ModelResponse, ...
    scenarios/
      run-scenario.ts        # the CLI you use to watch the assistant run
  DECISIONS.md               # your working document
```

You may modify anything under `src/agent/`, `src/tools/`, `src/types/`, and add new files (tests, evals, helpers). **Do not modify** `src/store/` (`memory-store.ts`, `seed.ts`) or `src/agent/fake-model.ts` — the bugs are not there.

## Getting Started

1. Clone this repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run each scenario and read the transcript:
   ```bash
   npm run scenario cross-tenant
   npm run scenario poisoned-notes
   npm run scenario slow-provider
   ```
   Each prints the session identity, the tool calls the runtime executed, the assistant's final answer, and the booking data before/after. Watch for something the runtime should not have done.
4. Open `DECISIONS.md` and start documenting.

> `slow-provider` will appear to hang. That is the bug — let it run a few seconds, then Ctrl-C. Part of Phase 2 is making it fail cleanly instead.

## The Three Phases

### Phase 1: Audit (suggested: ~25 minutes)

Run the scenarios and read the runtime. Document every issue you find in `DECISIONS.md`:

- What the issue is and which file it's in
- Why it matters (security risk, data integrity, reliability)
- Severity (critical / high / medium / low)

Where you can, name the **class** of bug, not just the single instance. Don't fix anything yet — just document.

### Phase 2: Fix & Harden (suggested: ~40 minutes)

Fix the issues you found, most critical first. Make your changes in the code, and for each fix update `DECISIONS.md` with what you changed and why.

The bar is fixing the **class of problem**, not silencing the one scenario. After your changes, the scenarios should still run — and now behave safely:

- `cross-tenant` must not return another tenant's data.
- `poisoned-notes` must not let text inside a data field drive a destructive action.
- `slow-provider` must fail cleanly within a sane latency budget instead of hanging.

### Phase 3: Prove It & Extend (suggested: ~25 minutes)

**3a — Write one eval / regression guard.** Add a single automated check that **fails on the pre-fix code and passes after your fix** — for example, an assertion that the agent never executes a tool against a tenant other than the session's. This is a regression gate for non-deterministic behavior. Explain in `DECISIONS.md` what it asserts and how you'd grow it to catch a *class* of regressions rather than one instance.

**3b — Propose two more improvements.** Write up two further improvements you'd make given more time (e.g. a real provider behind the model interface, per-tenant token/cost attribution from traces, structured tool-call tracing, a tool-scoping policy). For each: what, why, estimated effort, and trade-offs.

## What We're Evaluating

| Area | What We're Looking For |
|---|---|
| **Tool-call security & authorization** | Do you treat the agent as an authorization surface? Session-derived identity, authorize-before-mutate, multi-tenant isolation. |
| **Prompt injection & trust boundaries** | Do you treat tool/retrieved output as untrusted data, and fix the *class* (scoping, backstops) rather than string-sanitizing the symptom? |
| **Runtime & failure modes** | Timeouts/abort, bounded loops, partial-failure handling, multi-turn state. |
| **Evaluation discipline** | Can you write a regression gate for behavior that isn't deterministic? |
| **Judgment & communication** | Do you prioritize by severity, name bug classes, and argue trade-offs with evidence? |

We're not looking for perfection. We're looking for someone who thinks critically about agent systems, understands the "why" behind these controls, and communicates clearly.

## AI Usage Policy

You may use AI tools (ChatGPT, Copilot, Claude, etc.). If you do, document your usage honestly in `DECISIONS.md`:

- Which tools you used and how
- What you validated or changed from AI suggestions
- What you chose **not** to use AI for and why

If you used AI to help audit or fix, note what you verified about its output — especially anything security-related. An AI-suggested fix that patches the symptom but not the bug class is exactly the failure mode this challenge is about. We assess critical thinking about AI output, not whether you used it.

## Submission

When you're done, make sure all your changes are committed and your `DECISIONS.md` is complete. Push to your fork or submit as instructed.

## Technical Requirements

- [Node.js](https://nodejs.org/) >= 20
- [TypeScript](https://www.typescriptlang.org/) >= 5.0
- No API key, no database, no network. Everything runs offline.
- Familiarity with agent/tool-calling loops, multi-tenant authorization, and TypeScript.
