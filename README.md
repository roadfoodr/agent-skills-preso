# Agent Skills: Reusable Knowledge for AI Agents

Source and exported artifacts for a talk on agent skills — the packaging format for reusable procedural knowledge in AI agent runtimes (Claude Code, Codex CLI, Gemini CLI, Copilot).

Presented at [Cville AI Explorers](https://www.cvaiex.org/past-meetups.html#event-2026-05-19), May 2026.

## What's here

### Presentation (`agent_skills_slidev/`)

The Slidev source for the deck. The exported PDF is at the repo root:

- `agent_skills_slides.pdf` — slide export for sharing

To build and preview locally from source:

```bash
cd agent_skills_slidev
npm install
npx slidev build --out spa --base ./   # build SPA
./preview.sh                           # serve at localhost:8080
```

## Presentation overview

The talk traces the evolution from single API calls to modern agentic harnesses, then explains the agent skills format and its ecosystem:

1. **The evolution** — Single API call → tool use → the agent loop → the agentic harness
2. **What a skill is** — A folder with a `SKILL.md` file: instructions, optional scripts, optional reference docs
3. **Progressive disclosure** — How skills load in three levels so 50+ installed skills cost roughly half a page of tokens
4. **Building skills** — Using `skill-creator` (a meta-skill) to build your first skill in 15–30 minutes
5. **Practical patterns** — Style guides as separate files, script abstraction layers, formalizing repeated ad-hoc agent code
6. **Distribution** — Plugins (versioned bundles), marketplaces (Anthropic official, `skills.sh`), the trust model
7. **Skills as product** — Embedding the same `SKILL.md` files in your own apps via the Claude Agent SDK

## Key ideas

**A skill packages three things: instructions, code, and resources.** Instructions are the procedural "how we do X" — the part the LLM reads. Code is deterministic scripts that run without consuming tokens for logic. Resources are reference docs loaded on demand. Progressive disclosure keeps the cost low: only the name and description (~100 tokens) are always loaded; the full body and files come in only when the skill is triggered.

**The description is the trigger.** Vague descriptions are the primary failure mode — they cause either over-triggering (skill fires when it shouldn't) or under-triggering (never fires at all). Good descriptions lead with action verbs and include explicit negative boundaries ("Do NOT use for...").

**`skill-creator` is a meta-skill.** Anthropic ships a skill that builds skills, walking you through use-case definition, trigger phrases, and iterative testing. A working skill typically takes 15–30 minutes if you know your top two or three workflows.

**Skill → Plugin → Marketplace is the distribution stack.** Skills are the content; plugins are the versioned packages; marketplaces are discovery. They compose: a plugin ships skills that instruct the agent which MCP tools to call.

**The same `SKILL.md` works in your own product.** The Claude Agent SDK (Python / TypeScript) embeds the same progressive disclosure loop that powers Claude Code. Point it at a skills directory and the trigger logic is identical — a personal productivity skill can become a shipped product feature with no format changes.
