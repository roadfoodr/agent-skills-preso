---
theme: none
fonts:
  sans: Geist
  mono: Geist Mono
title: 'Agent Skills: Teaching AI Agents Your Tricks'
background: '#F9FAF5'
layout: center
class: text-center
---

<img src="/logo.svg" class="slide-logo" />

# Agent Skills
## Reusable Knowledge for AI Agents

<br>

Michael Powers | Cville AI Explorers

<br>

[github.com/roadfoodr/agent-skills-preso](https://github.com/roadfoodr/agent-skills-preso)

<div class="slide-footer">Cville AI Explorers - May 2025</div>

---
layout: default
title: The Single API Call
---

<img src="/logo.svg" class="slide-logo" />

<h2 class="slide-title">Ancient History: The Single API Call</h2>

<div class="slide-grid">
<div class="slide-text-col">

- One request -> one response -- **stateless, no memory**
- You send the full context every time
- Each session starts from scratch

```python
import anthropic
client = anthropic.Anthropic()

response = client.messages.create(
    model="claude-opus-4-7",
    max_tokens=256,
    messages=[
        {"role": "user", "content": "Summarize this report."}
    ]
)
print(response.content[0].text)
# -> "The report covers Q3 revenue..."
```

</div>
<div class="slide-image-col">

<img src="/images/slide-ctx-01.png" />

</div>
</div>

<div class="slide-footer">Cville AI Explorers - May 2025</div>

---
layout: default
title: Tool Use
---

<img src="/logo.svg" class="slide-logo" />

<h2 class="slide-title">Nostalgia: Adding Tools to the Call</h2>

<div class="slide-grid">
<div class="slide-text-col">

- LLM returns a **`tool_use` block** instead of final text
- Your code executes the function and sends the result back
- LLM gets the result and writes the final response

```python
tools = [{"name": "read_file",
           "description": "Read a file from disk",
           "input_schema": {"type": "object",
               "properties": {"path": {"type": "string"}}}}]

response = client.messages.create(
    model="claude-opus-4-7", tools=tools,
    messages=[{"role": "user",
                "content": "Summarize report.pdf"}]
)
# stop_reason == "tool_use"
# -> your code: read_file(path="report.pdf")
# -> result sent back -> LLM writes final answer
```

</div>
<div class="slide-image-col">

<img src="/images/slide-ctx-02.png" />

</div>
</div>

<div class="slide-footer">Cville AI Explorers - May 2025</div>

---
layout: default
title: The Agent Loop
---

<img src="/logo.svg" class="slide-logo" />

<h2 class="slide-title">Recent History: The Agent Loop</h2>

<div class="slide-grid">
<div class="slide-text-col">

- A control loop runs **N turns** until the LLM says it's done
- Each turn: reason -> call tools -> accumulate context -> repeat
- **This is the foundation of every agent harness**

```python
messages = [{"role": "user", "content": user_prompt}]

while True:
    response = client.messages.create(
        model="claude-opus-4-7",
        tools=tools, messages=messages
    )
    if response.stop_reason == "end_turn":
        break  # task complete

    messages.append({"role": "assistant",
                      "content": response.content})
    for call in get_tool_calls(response):
        messages.append(tool_result(call.id, execute(call)))
```

</div>
<div class="slide-image-col">

<img src="/images/slide-ctx-03.png" />

</div>
</div>

<div class="slide-footer">Cville AI Explorers - May 2025</div>

---
layout: default
title: The Agentic Harness
---

<img src="/logo.svg" class="slide-logo" />

<h2 class="slide-title">Today: The Agentic Harness</h2>

<div class="slide-grid">
<div class="slide-text-col">

- The harness **wraps the model** and supplies everything it needs to act
  - Tools (read files, run commands, search the web)
  - Context management
  - Execution environment
- *"Claude Code serves as the agentic harness around Claude: it provides the tools, context management, and execution environment that turn a language model into a capable coding agent."* -- Anthropic docs
- Modern harnesses you may already use:
  - **Claude Code** - **Codex CLI** - **Gemini CLI** - **Cursor** - **GitHub Copilot**

</div>
<div class="slide-image-col">

<img src="/images/slide-ctx-04.png" />

</div>
</div>

<div class="slide-footer">Cville AI Explorers - May 2025</div>

---
layout: default
title: What is an Agent Skill?
---

<img src="/logo.svg" class="slide-logo" />

<h2 class="slide-title">What is an Agent Skill?</h2>

<div class="slide-grid">
<div class="slide-text-col">

- A **folder** with a `SKILL.md` file and additional subdirectories-- that's it
- Three things it packages:
  1. **Instructions** -- the procedural "how we do X"
  2. **Code** -- deterministic scripts (no token cost for logic)
  3. **Resources** -- reference docs loaded on demand
- **Open standard** ([agentskills.io](https://agentskills.io/)) -- works across Claude Code, Codex, Gemini CLI, Copilot

</div>
<div class="slide-image-col">

```
skill-name/
|--- SKILL.md        # Required: YAML frontmatter
|                   #   + Markdown instructions
|--- scripts/        # Optional: Python, Bash, JS
|--- references/     # Optional: docs, API specs
|--- assets/         # Optional: templates, schemas
\--- evals/          # Optional (recommended)
    \--- evals.json  #   evaluation test cases
```

</div>
</div>

<div class="slide-footer">Cville AI Explorers - May 2025</div>

---
layout: default
title: Anatomy of a SKILL.md
---

<img src="/logo.svg" class="slide-logo" />

<h2 class="slide-title">Anatomy of a SKILL.md</h2>

<div class="slide-grid">
<div class="slide-text-col">

**Where skills live:**
- `~/.claude/skills/` -- personal, everywhere
- `.claude/skills/` -- project-level, in git
- `claude.ai` settings -> Skills (upload custom)

**Frontmatter fields:**
- `name` -- max 64 chars, lowercase + hyphens
- `description` -- max 1024 chars; **this is the trigger**

**Good description pattern:**
- Verbs first: "Format", "Generate", "Extract"
- Specific trigger phrases the user might say
- Negative boundary: "Do NOT use for..."

</div>
<div class="slide-image-col">

```yaml
---
name: quarterly-report
description: Format and generate quarterly business
  reports with standard section headings and an
  executive summary. Use when the user asks to write,
  format, or update a quarterly or annual report.
  Do NOT use for ad-hoc data analysis.
---

## Instructions

Use section order: Executive Summary, Financials,
KPIs, Outlook.
Always draft the executive summary first.
See references/style-guide.md for formatting rules.
```

</div>
</div>

<div class="slide-footer">Cville AI Explorers - May 2025</div>

---
layout: default
title: Progressive Disclosure
---

<img src="/logo.svg" class="slide-logo" />

<h2 class="slide-title">Progressive Disclosure</h2>

<div class="slide-grid">
<div class="slide-text-col">

- **Level 1 -- Advertise:** just `name` + `description` (~100 tokens/skill)
- **Level 2 -- Activate:** full `SKILL.md` body, only when relevant
- **Level 3 -- Drill in:** scripts, references, assets -- pulled file by file
- Install **50 skills**, pay the cost of **half a page of text**
- The **description is a trigger** -- vague descriptions are the #1 failure mode

</div>
<div class="slide-image-col">

<img src="/images/slide-04.png" />

</div>
</div>

<div class="slide-footer">Cville AI Explorers - May 2025</div>

---
layout: default
title: Building Your First Skill
---

<img src="/logo.svg" class="slide-logo" />

<h2 class="slide-title">Building Your First Skill</h2>

<div class="slide-grid">
<div class="slide-text-col">

- **`skill-creator`** is a meta-skill from Anthropic that builds skills
- **What it does:**
  - Walks you through use case definition and trigger phrases
  - Generates a properly formatted `SKILL.md` with frontmatter
  - Flags over/under-triggering risks before you ship
  - Iterative loop: draft -> test -> improve -> repeat
- A working skill in **15-30 minutes** if you know your top 2-3 workflows
- Invoke it: *"Use the skill-creator skill to help me build a skill for [X]"*

</div>
<div class="slide-image-col">

<img src="/images/slide-ctx-05.png" />

</div>
</div>

<div class="slide-footer">Cville AI Explorers - May 2025</div>

---
layout: default
title: Practical Tips and Patterns
---

<img src="/logo.svg" class="slide-logo" />

<h2 class="slide-title">Practical Tips and Patterns</h2>

<div class="slide-grid">
<div class="slide-text-col">

- **Use a `references/style-guide.md`** for style and formatting rules
  - Keep `SKILL.md` procedural -- the *how*; style guide holds the *look*
  - **Don't write it from scratch** -- feed the agent existing examples and ask: *"Derive a style guide from these"*
- **Include a knowledge base with a script abstraction**
  - Local file, remote API, or database -- the agent shouldn't care which
  - Put a `scripts/fetch_kb.py` in front of it; swap backends without touching `SKILL.md`
- **When you see the agent writing similar ad-hoc code repeatedly**
  - Worth asking: should this move into `scripts/`?
  - A formalized script is testable, reusable, and token-free next time

</div>
<div class="slide-image-col">

<img src="/images/slide-ctx-06.png" />

</div>
</div>

<div class="slide-footer">Cville AI Explorers - May 2025</div>

---
layout: default
title: Plugins
---

<img src="/logo.svg" class="slide-logo" />

<h2 class="slide-title">Plugins: The Distribution Story</h2>

<div class="slide-grid">
<div class="slide-text-col">

- **Skill** = the content. **Plugin** = the package.
- A plugin bundles skills + MCP servers + commands + hooks
- **Before plugins:** copy folders manually, no versioning
- **Now:** `/plugin install <name>@<market>` -- versioned, updateable
  - e.g. `/plugin install skill-creator` to get Anthropic's meta-skill
- **Updates:** `/plugin update <name>` pulls the latest version
  - Explicit versioning: author bumps `version` in `plugin.json` to release
  - Commit-SHA versioning: every new commit is a new version (good for team plugins)

</div>
<div class="slide-image-col">

<img src="/images/slide-07.png" />

</div>
</div>

<div class="slide-footer">Cville AI Explorers - May 2025</div>

---
layout: default
title: Marketplaces
---

<img src="/logo.svg" class="slide-logo" />

<h2 class="slide-title">Marketplaces</h2>

<div class="slide-grid">
<div class="slide-text-col">

- **Access in Claude Code:** `/plugin` -> Discover tab, or browse at [claude.com/plugins](https://claude.com/plugins)
- **Anthropic official marketplace** -- pre-installed, verified plugins
- **`anthropics/skills` repo** -- document skills (docx, pdf, pptx, xlsx), source-available
- **[skills.sh](https://skills.sh)** -- Vercel's open cross-tool directory
  - Indexes skills from GitHub across Claude Code, Codex, Gemini CLI, Copilot
  - Community-published; tens of thousands of installs
  - `npx skills add owner/repo` auto-detects your agent
- **Trust caveat:** skills can run scripts on your machine -- audit before installing

</div>
<div class="slide-image-col">

<img src="/images/slide-08.png" />

</div>
</div>

<div class="slide-footer">Cville AI Explorers - May 2025</div>

---
layout: default
title: When to Use What
---

<img src="/logo.svg" class="slide-logo" />

<h2 class="slide-title">When to Use What</h2>

<div class="slide-grid">
<div class="slide-text-col">

- **Prompt** -- one-off instruction for a single chat
- **Skill** -- reusable procedural knowledge across sessions
- **Plugin** -- bundle of skills + extras for a team
- **MCP server** -- access to an external API or live data
- **Marketplace** -- discovery and updates for skills/plugins
- They **compose**: a plugin ships skills that tell the agent which MCP tools to call

</div>
<div class="slide-image-col">

<img src="/images/slide-09.png" />

</div>
</div>

<div class="slide-footer">Cville AI Explorers - May 2025</div>

---
layout: default
title: From Skill to Product
---

<img src="/logo.svg" class="slide-logo" />

<h2 class="slide-title">From Skill to Product</h2>

<div class="slide-grid">
<div class="slide-text-col">

- Skills aren't just personal tools -- they can ship inside your own apps
- The **Claude Agent SDK** (Python / TypeScript) embeds the same loop that powers Claude Code
- Point it at your skills directory and the same progressive disclosure applies

```python
from claude_agent_sdk import query, ClaudeAgentOptions

options = ClaudeAgentOptions(
    cwd="/path/to/project",
    setting_sources=["user", "project"],  # finds skills on disk
    allowed_tools=["Skill", "Read", "Write", "Bash"],
)
async for message in query(
    prompt="Help me process this report",
    options=options,
):
    print(message)
```

- Same `SKILL.md` files, same trigger logic -- now inside your product

</div>
<div class="slide-image-col">

<img src="/images/slide-ctx-07.png" />

</div>
</div>

<div class="slide-footer">Cville AI Explorers - May 2025</div>

---
layout: default
title: It's Your Turn
---

<img src="/logo.svg" class="slide-logo" />

<h2 class="slide-title">It's Your Turn</h2>

<div class="slide-grid">
<div class="slide-text-col">

- The format is **barely a year old** -- spec fits on a couple pages
- Already **cross-platform** across all major agent runtimes
- Real distribution ecosystem: directories, marketplaces, scanners
- **Workflow 1:** pick the thing you most often re-explain to Claude
  - Run `/skill-creator`
  - Let it draft your first `SKILL.md`
- **Workflow 2:** at the end of any productive agent session
  - *"Now help me turn what we've done into a reusable skill"*
  - Your next session starts with that knowledge already loaded

</div>
<div class="slide-image-col">

<img src="/images/slide-10.png" />

</div>
</div>

<div class="slide-footer">Cville AI Explorers - May 2025</div>

---
layout: default
title: Resources
---

<img src="/logo.svg" class="slide-logo" />

<h2 class="slide-title">Resources</h2>

<div class="slide-text-col">

- **Agent Skills spec:** [agentskills.io](https://agentskills.io/)
  - Open `SKILL.md`-based standard for portable agent capabilities
- **Skills directory:** [skills.sh](https://skills.sh)
  - Browse and install with `npx skills add`; built by Vercel
- **Intro video series:** [agentic-ventures.com/introduction-to-agent-skills](https://agentic-ventures.com/introduction-to-agent-skills)
  - Eleanor Berger's four-part, no-code introduction to Agent Skills
- **Deep dive reference:** [jutsu.sh](https://jutsu.sh)
  - Anshumani Ruddra's guide to implementations, triggers, and evals

</div>

<div class="slide-footer">Cville AI Explorers - May 2025</div>
