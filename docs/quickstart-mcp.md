---
title: "Quickstart: Connect Credence to Your AI Assistant (Antigravity, Claude, Cursor & Cline)"
description: "Equip Google Antigravity, Claude Desktop, Cursor IDE, Cline, and AI swarms with Credence real-time fact checking and the Epistemic Brake in under 60 seconds."
since_version: v2.22.0
verified_version: v2.30.1
last_verified: 2026-12-19
---

# Quickstart: Connect Credence to Your AI Assistant (Antigravity, Claude, Cursor & Cline) ⚡

Paste one link into your AI assistant's settings — **zero downloads in Google Antigravity, Cursor, Cline, and paid Claude Desktop plans** *(free Claude Desktop plans need a quick free Node.js helper install, ~3 minutes)* — and immediately ask your AI to fact-check any web article or pasted text in **under 60 seconds**.

---

## 🎯 What Connecting Credence Delivers

AI assistants are great at writing and research, but they can invent plausible-sounding citations, repeat promotional PR **astroturfing** (fake grassroots marketing) as fact, or trust clickbait without checking.

**MCP (Model Context Protocol)** is an open plugin standard letting AI apps like Google Antigravity, Claude Desktop, Cursor, and Cline call external tools (under the hood, Credence's server uses the **FastMCP 2.0** framework — you don't need to install any FastMCP plugin). Once connected, your assistant gets two simple fact-checking tools (which you can also pair with an optional automatic **Epistemic Brake** rule below):

1. **`credence_check_url`**: Checks any public web link against journalism ethics (**SPJ** — Society of Professional Journalists), logical fallacies (**IEP** — Internet Encyclopedia of Philosophy), and deceptive page patterns — backing every single warning with an **exact word-for-word quote** from the article (100% exact-quote grounding, $G=1.00$). *(Checks standard webpages automatically; advanced self-hosted setups also inspect JavaScript-rendered interactive widgets.)*
2. **`credence_evaluate_text`**: Fact-checks any text you paste straight into chat for logical fallacies, clickbait, and deceptive framing — no web link needed.

* **Bonus — Instant Cached Results:** If someone already audited a link recently, Credence returns the saved signed receipt in milliseconds with zero AI wait time or token (AI usage credit) cost. *(Advanced local-mode & volunteer-worker users also have a third tool, `credence_verify_and_anchor`, covered in the Optional Local Mode section below.)*

---

## 🚀 60-Second Setup: Choose Your Connection Mode

**Which mode should I pick?**
* **Option A — Free Cloud Server (Recommended for beginners, zero downloads):** Paste one link (`https://mcp.credence.run/mcp`) into your AI app. Public volunteer workers run full AI language model (**LLM**) audits on public web links for you at **`$0.00` cost** — no Python, terminal commands, or accounts needed.
* **Option B — Private Local Mode (runs on your own computer)** or **Option C (Installed Command-Line Tool):** Choose this only if you are comfortable with a terminal and want to check **private/internal text locally** (nothing leaves your computer) or bring your own cloud AI key / local Ollama model. *(Without an AI key or Ollama, local mode runs fast `$0.00` built-in pattern-matching rules — called **offline heuristics** — with low certainty since no AI language model is running.)*

:::tabs
=== Option A: Free Cloud Server (Zero Local Install — Recommended)
No Python, terminal commands, or accounts needed *(zero downloads in Antigravity, Cursor, Cline, and paid Claude Desktop plans; free Claude Desktop plans use a quick free Node.js helper install)*. You'll connect to this behind-the-scenes server address inside your AI app below (do **not** open this link in Chrome/Safari — it is not a normal webpage):

* **Server URL (Recommended):** `https://mcp.credence.run/mcp` *(only if an older AI app shows a connection error, try `https://mcp.credence.run/sse` instead)*
* **How it works:** On a cache miss (a fresh link not audited yet), the public coordinator enqueues a rate-limited **Mempool Audit Job** (an unpaid volunteer verification task, `$0.00` cost to you) and waits up to 25 seconds for a signed **Worker Verdict**. If no volunteer worker finishes in time (or none are online), `credence_check_url` returns `{"status": "queued", "job_id": "..."}` so you can poll `credence_get_audit` later — anonymous remote calls never trigger paid coordinator LLM fallback. Unauthenticated remote `credence_evaluate_text` runs fast `$0.00` **offline heuristics** without a coordinator signature or public catalog persistence.
* **Privacy note:** Public cloud mode sends checked URLs and pasted text to the public server and saves URL receipts in the shared public catalog. For private/confidential text, use **Option B (Private Local Mode — requires installing terminal tools)** or host your own Sovereign Node.
* → **Ready?** Jump straight to **Connect Your AI App** below!

=== Option B: Private Local Mode (via uvx — Terminal Users)
Runs privately on your own computer (`stdio` = your AI app launches Credence in the background and talks to it over structured JSON messages / JSON-RPC).

* **Prerequisites:** Requires `git`, Python 3.12+, and [`uv`](https://docs.astral.sh/uv/) (provides `uvx` to run Python CLIs in a temporary isolated environment; installs from GitHub, not PyPI; fetches URLs over standard HTTP(S) without headless Chromium):
  - macOS / Linux: `curl -LsSf https://astral.sh/uv/install.sh | sh`
  - Windows PowerShell: `irm https://astral.sh/uv/install.ps1 | iex`
  - Restart your terminal after installing `uv`. In `uvx --from git+.../credence credence serve --mcp`, `--from` names the GitHub repo and the second `credence` is the CLI command name (not a typo).
* **Pre-warm once before restarting your AI app:** Run `uvx --from git+https://github.com/artibyrd/credence credence --help` once in a terminal so `uvx` finishes downloading Credence from GitHub before your AI app's startup timer expires.
* **Do not run `credence serve --mcp` directly in a terminal** (it waits for JSON-RPC input and appears to hang) — paste the Local Stdio JSON snippet into your AI app below. Audits save to your own SQLite database (`DB_PATH` or `DATABASE_URL`, default `sqlite+aiosqlite:///data/credence.db`) and auto-generated **Ed25519** (tamper-proof digital signature) key (`NODE_KEY_PATH`, default `data/node_identity.key`).
* **IDE Command:** `uvx --from git+https://github.com/artibyrd/credence credence serve --mcp`

=== Option C: Installed Credence CLI (Terminal Users)
Install the CLI permanently onto your `PATH` from GitHub via `uv tool install git+https://github.com/artibyrd/credence` (requires `git`, Python 3.12+, and `uv`; note `poetry install` keeps `credence` inside Poetry's virtualenv rather than on your GUI app's `PATH`). Then replace `"command": "uvx"` and `"args"` in any Local Stdio snippet below with `"command": "credence", "args": ["serve", "--mcp"]`.
:::

---

## 💻 Connect Your AI App (Pick Yours Below)

In **Google Antigravity**, **Claude Desktop** (paid plans with **Settings → Connectors**), and **Cursor**, you don't need to touch any config files at all — just follow the first bullet under your AI app below!

* **If you paste into a settings file manually:** Your AI app stores its tool list in a plain-text **JSON** file (a structured text format using `{ }` curly braces and straight `" "` double quotes). If the file is empty (or only has `{}` / `{"mcpServers": {}}`), select all (`Cmd+A` / `Ctrl+A`) and replace it with the snippet below. If other servers are already listed, don't overwrite them — paste the Credence snippet into your AI chat and ask: *"Add this Credence MCP server to my existing MCP config file without deleting my other servers."* *(In Claude Desktop, paste your existing file into chat too, then copy the merged result back into your config file.)*

### 1. Google Antigravity *(AI Coding App / IDE)*

* **Way 1 (Easiest — Ask Antigravity in chat):** Open a chat in Google Antigravity and paste this prompt word-for-word (works as-is on Mac, Windows, and Linux — Antigravity knows its own settings folder, and `"serverUrl"` tells it the exact setting name):
  > *"Add the Credence MCP server `https://mcp.credence.run/mcp` (using `"serverUrl"`) to my Antigravity MCP config (`mcp_config.json`) without deleting my other servers."*
  - Click **Allow / Accept** if Antigravity asks permission to edit a file inside `.gemini` (that's Antigravity's own settings folder — completely normal!), then **fully quit and reopen Google Antigravity** (`Cmd+Q` on Mac, or **File → Exit** on Windows/Linux; or click **Refresh** in the MCP Servers panel) and start a new chat — **you're done!** Jump straight to **Testing Your First Audit** below (skip Way 2 and the JSON box).
* **Way 2 (Paste into `mcp_config.json` manually):**
  1. In **Google Antigravity**, open the **MCP Servers** panel and open its raw JSON config (`mcp_config.json`) directly inside Antigravity (so you don't have to hunt for hidden folders).
  2. Paste the **Remote Hosted Endpoint** snippet below (select all & replace if the file is empty or only has `{}` / `{"mcpServers": {}}`; if other servers are already listed, use Way 1 above so Antigravity merges them safely).
  3. Save (`Cmd+S` on Mac / `Ctrl+S` on Windows), then click **Refresh** in the MCP panel (or quit and reopen Antigravity).

:::tabs
=== Antigravity Remote Hosted Endpoint (Recommended — Zero Install)
```json
{
  "mcpServers": {
    "credence": {
      "serverUrl": "https://mcp.credence.run/mcp"
    }
  }
}
```
*(To point Antigravity at your own Sovereign Node, replace the URL `"https://mcp.credence.run/mcp"` with `"http://localhost:8000/mcp"`.)*

=== Antigravity Local Stdio Runner (Advanced / Private Local Mode)
*(Want the free 60-second setup with zero file paths to edit? Use the **Remote Hosted** tab above instead!)*
```json
{
  "mcpServers": {
    "credence": {
      "command": "uvx",
      "args": ["--from", "git+https://github.com/artibyrd/credence", "credence", "serve", "--mcp"],
      "env": {
        "DATABASE_URL": "sqlite+aiosqlite:///<your-home>/.credence/credence.db",
        "NODE_KEY_PATH": "<your-home>/.credence/node_identity.key"
      }
    }
  }
}
```
*(Replace `<your-home>` with your absolute home path — 4 slashes on macOS/Linux like `////Users/alice/...`, 3 slashes + drive letter on Windows like `///C:/Users/alice/...`; never use `~` or backslashes `\` — see [Local Stdio Path & Cost Details](#local-stdio-path-privacy-security-rules) below.)*
:::

* **Fallback — finding `mcp_config.json` manually** *(if the file doesn't exist yet, use Way 1 above so Antigravity creates it for you)*:
  - **macOS / Linux:** `~/.gemini/antigravity/mcp_config.json` (`~` = your Home folder; in Mac Finder click **Go → Home** or press `Cmd+Shift+H` first, then press `Cmd+Shift+.` to reveal hidden `.gemini` folders).
  - **Windows:** Paste `%USERPROFILE%\.gemini\antigravity` into File Explorer's address bar and press Enter.
  - **Tip:** Drag the `.json` file onto Antigravity or edit it in plain-text Notepad — avoid Word, and in Mac TextEdit click **Edit → Substitutions → uncheck Smart Quotes** so straight `"` quotes aren't turned into curly `“` quotes!

### 2. Claude Desktop Setup

Open **Settings** in Claude Desktop — if you see **Connectors** and can add a custom server, use **Path A** below; otherwise (free plans), use **Path B**.

:::tabs
=== Remote Hosted Endpoint (Claude Desktop — Recommended)
* **Path A (Paid Claude plans — point-and-click in Settings, zero downloads):** Add `https://mcp.credence.run/mcp` under **Settings → Connectors** (if asked for a name, type `credence`) — you're done!
* **Path B (Free Claude plans without Settings → Connectors — quick free Node.js helper install, ~3 min):**
  1. Download and run the **LTS (Recommended)** installer from [Node.js](https://nodejs.org/) (adds a small free background helper called `npx` that connects Claude Desktop to Credence's cloud server). **Restart your computer** if you just installed Node.js for the first time.
  2. In Claude Desktop, click **Settings → Developer → Edit Config** to reveal `claude_desktop_config.json` (right-click it → **Open With** → plain-text **Notepad** on Windows, or **TextEdit** on Mac and click **Edit → Substitutions → uncheck Smart Quotes** so straight `"` quotes aren't turned into curly `“` quotes!).
  3. If the file is empty (or only has `{}` / `{"mcpServers": {}}`), select all (`Cmd+A` / `Ctrl+A`) and replace it with the JSON below; if other servers are already listed, paste your existing file and the snippet below into Claude chat, ask Claude to merge them without deleting your other servers, and paste the merged result back into `claude_desktop_config.json`. *(Only change `https://mcp.credence.run/mcp` to `https://mcp.credence.run/sse` if Claude shows a connection error.)*
```json
{
  "mcpServers": {
    "credence": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://mcp.credence.run/mcp"]
    }
  }
}
```
  **Then:** Save the file (`Cmd+S` on Mac / `Ctrl+S` on Windows), then **fully quit** and reopen Claude Desktop (clicking the window `X` does not quit it — press `Cmd+Q` on Mac, or right-click Claude in the Windows taskbar tray near the clock → **Quit**; the very first restart may take ~15–30 seconds while `npx` downloads the `mcp-remote` helper).

=== Local Stdio Runner (via uvx — Advanced / Private Local Mode)
*(Want the free 60-second setup with zero file paths to edit? Use the **Remote Hosted** tab above instead! Open `claude_desktop_config.json` via **Settings → Developer → Edit Config**.)*
```json
{
  "mcpServers": {
    "credence": {
      "command": "uvx",
      "args": ["--from", "git+https://github.com/artibyrd/credence", "credence", "serve", "--mcp"],
      "env": {
        "DATABASE_URL": "sqlite+aiosqlite:///<your-home>/.credence/credence.db",
        "NODE_KEY_PATH": "<your-home>/.credence/node_identity.key"
      }
    }
  }
}
```
*(Replace `<your-home>` with your absolute home path — 4 slashes on macOS/Linux like `////Users/alice/...`, 3 slashes + drive letter on Windows like `///C:/Users/alice/...`; never use `~` or backslashes `\` — see [Local Stdio Path & Cost Details](#local-stdio-path-privacy-security-rules) below.)*
:::

* **Fallback — finding `claude_desktop_config.json` manually:** macOS: `~/Library/Application Support/Claude/claude_desktop_config.json` (`~` = your Home folder); Linux: `~/.config/Claude/claude_desktop_config.json`; Windows: paste `%APPDATA%\Claude` into File Explorer's address bar.

### 3. Cursor & Cline (Visual Studio Code) Setup

* **Cursor (Click-only UI):** Open **Settings → Features → MCP Servers → + Add New MCP Server**, enter Name `credence`, and enter URL `https://mcp.credence.run/mcp`. *(Or edit your global `~/.cursor/mcp.json` [applies to every project — Windows: `%USERPROFILE%\.cursor\mcp.json`] or project `.cursor/mcp.json` [just one folder] directly with the JSON below.)*
* **Cline (inside Visual Studio Code):** Open the Cline sidebar → **MCP Servers** → **Configure MCP Servers** (`cline_mcp_settings.json`). If the file is empty (or only has `{}` / `{"mcpServers": {}}`), select all (`Cmd+A` / `Ctrl+A`) and replace it with the **Remote Hosted Endpoint** JSON block below (if other servers are already listed, ask Cline in chat to merge it without deleting them), then save (`Cmd+S` on Mac / `Ctrl+S` on Windows).

:::tabs
=== Remote Hosted Endpoint (Recommended — Zero Install)
```json
{
  "mcpServers": {
    "credence": {
      "url": "https://mcp.credence.run/mcp"
    }
  }
}
```
*(Only change the URL to `"https://mcp.credence.run/sse"` if an older version of Cursor or Cline shows a connection error. To point Cursor or Cline at your own Sovereign Node, replace the URL with `"http://localhost:8000/mcp"`.)*

=== Local Stdio Runner (via uvx — Advanced / Private Local Mode)
*(Want the free 60-second setup with zero file paths to edit? Use the **Remote Hosted** tab above instead!)*
```json
{
  "mcpServers": {
    "credence": {
      "command": "uvx",
      "args": ["--from", "git+https://github.com/artibyrd/credence", "credence", "serve", "--mcp"],
      "env": {
        "DATABASE_URL": "sqlite+aiosqlite:///<your-home>/.credence/credence.db",
        "NODE_KEY_PATH": "<your-home>/.credence/node_identity.key"
      }
    }
  }
}
```
*(Replace `<your-home>` with your absolute home path — 4 slashes on macOS/Linux, 3 slashes + drive letter on Windows; never use `~` or backslashes `\` — see [Local Stdio Path & Cost Details](#local-stdio-path-privacy-security-rules) below.)*
:::

See the [Claude & Cursor MCP Setup Tutorial](tutorials/03-claude-cursor-fastmcp.md) for a step-by-step UI walkthrough.

---

## 🔍 Testing Your First Audit Inside Your AI App

If you edited a config file, restart your AI app (or click Refresh in its MCP Servers panel), then open a new chat and ask:

> *"Do you see the Credence fact-checking tools?"*

If it says yes (`credence_check_url` and `credence_evaluate_text`), you're ready!

* **Not working / tools not appearing?**
  - **Free Cloud (Option A) users:** Make sure you fully quit (`Cmd+Q` on Mac; **File → Exit** on Windows/Linux, or for Claude Desktop right-click its icon in the Windows taskbar tray near the clock → **Quit**), reopened the app, and started a **brand-new chat**. If editing JSON manually, verify Antigravity uses `"serverUrl"` while Cursor/Cline uses `"url"`. If your app shows a connection error, try `https://mcp.credence.run/sse` instead.
  - **JSON formatting mistakes:** Paste your config file into your AI chat and ask: *"Fix any JSON formatting mistakes in this file."* (Windows users: always use forward slashes `/`, never backslashes `\`, in JSON.)
  - **Claude Desktop Path B (`npx` not found — often shown as `ENOENT`):** Open **Terminal** (`Cmd+Space` → type `Terminal` on Mac) or **PowerShell** (Start menu → type `PowerShell` on Windows), type `which npx` (Mac/Linux) or `where.exe npx` (Windows), press Enter, and replace `"npx"` in `"command": "npx"` with that printed path (e.g., `"command": "/usr/local/bin/npx"` on Mac or `"command": "C:/Program Files/nodejs/npx.cmd"` on Windows — pick the `.cmd` line if multiple appear, and change every `\` to `/`).
  - **Local `stdio` users only:** Confirm you pre-warmed `uvx --from git+https://github.com/artibyrd/credence credence --help` once in a terminal. If your AI app says `uvx` or `credence` wasn't found (`ENOENT`), run `which uvx` (Mac/Linux) or `where.exe uvx` (Windows) in Terminal/PowerShell and replace `"command"` with the full printed path (on Windows, replace every `\` with `/` in JSON; never use `~`).

### Prompt Your Assistant

Try **Test 1** right away (no URL needed — triggers a visible warning even in `$0.00` offline local mode), then try **Test 2** with any live news link (replace `<paste-any-live-article-url>`, including the `< >` brackets, with a real link):

* **Test 1 — Pasted clickbait text:**
  > *"Use Credence's `credence_evaluate_text` tool on this text: 'URGENT: ACT NOW before midnight! Anonymous insiders confirm this shocking secret will change everything — don't miss out!'"*
* **Test 2 — Any live public webpage:**
  > *"Check the credibility of this article using Credence: <paste-any-live-article-url>"*

*(If your AI app pops up a permission box asking whether to run `credence_check_url` or `credence_evaluate_text`, click **Allow**. Previously checked links return instantly; brand-new links can take up to ~25 seconds while volunteer workers verify them. Tip: For URL checks, pick a free public webpage — not behind a paywall or sign-in wall like NYTimes, WSJ, or X/Twitter; to check a paywalled article, copy its text and paste it into chat using `credence_evaluate_text` instead.)*

### Optional: Make Your AI Fact-Check Automatically (Epistemic Brake)

Once your first test works, you can tell your AI app to automatically run Credence before citing web articles.

* **In Google Antigravity:** With a project folder open (**File → Open Folder** — even a new empty folder for your research), paste this whole prompt into chat (`AGENTS.md` is a plain-text instructions file inside that project folder that Antigravity reads automatically whenever that folder is open):
  > *"Create or update my project's `AGENTS.md` rules file with this instruction: Before citing an external web article as fact, call `credence_check_url` and warn me if `suspicion_score > 40` (Suspicious or worse)."*
* **In Claude Desktop, Cursor, or Cline:** Paste that same rule (`Before citing an external web article as fact, call credence_check_url and warn me if suspicion_score > 40.`) into Claude **Project Instructions** (or **Settings → Profile → Personal preferences** on free plans), Cline **Custom Instructions**, or ask Cursor in chat to create `.cursor/rules/credence.mdc` (applies whenever that project folder is open; see ready-to-copy templates in the [Agentic Epistemic Brake Cookbook](cookbooks/agentic-epistemic-brake.md)).

### What You Will Receive Back

Your AI assistant will summarize the result in plain English. If you click to expand the tool-call output in chat, you'll see the raw structured data behind it (like the example below):
* **`status`**: `"cached"` (returned instantly from saved past results), `"completed"` (fresh signed **Worker Verdict** from volunteer workers in the mempool [shared job queue]), `"queued"` (the Mempool Audit Job is waiting for a volunteer worker — poll `credence_get_audit` with the returned `job_id`), `"rate_limited"` (too many uncached URL submissions from your IP in one minute), `"rejected"` (blocked by the SSRF security check for private, loopback, metadata, or unresolvable addresses), or omitted in local `stdio` mode when checking a link directly.
* **`confidence_score`**: How sure the checker is (`0.0` = low certainty to `1.0` = very certain — separate from the `0–100` suspicion score below).

> [!NOTE]
> **Free Cloud vs. Local Offline Output:** Using the free Remote Hosted setup (Option A) or a configured cloud/Ollama AI model produces deep journalism & logic checks like `SPJ-1.2` below. In default `$0.00` zero-key Local `stdio` mode, offline built-in pattern-matching rules (heuristics) check surface clickbait/urgency signals capped at `confidence_score <= 0.25` (so normal articles may return `suspicion_score: 0.0`).

```json
{
  "url": "https://example.com/breaking-news",
  "status": "cached",
  "suspicion_score": 42.5,
  "classification": "SUSPICIOUS",
  "confidence_score": 0.91,
  "violations": [
    {
      "rule_id": "SPJ-1.2",
      "quote_or_element": "Insiders who refused to be named confirmed the deal is doomed."
    }
  ],
  "node_pubkey": "<64-char-ed25519-public-key-hex>",
  "node_signature": "<128-char-ed25519-signature-hex>"
}
```

* **Classification & Score Thresholds (`0.0–100.0`)**:
  - `CLEAN` (`0.0–15.0`)
  - `LOW_SUSPICION` (`>15.0–40.0`)
  - `SUSPICIOUS` (`>40.0–70.0`)
  - `DECEPTIVE` (`>70.0–100.0`)
  - `SATIRE_PARODY` (`0.0` neutralized for verified humor/parody)
* **Grounding Evidence (100% Exact-Quote Grounding, $G=1.00$)**: Exact word-for-word quotes extracted from the original text showing where bias, unnamed sources, or fallacies occurred.
* **Tamper-Proof Receipt (Cryptographic Attestation)**: Cached URL receipts, volunteer **Worker Verdicts**, and local `stdio` audits carry a tamper-proof **Ed25519** digital stamp (`node_pubkey` and `node_signature` in the data above) in standardized RFC 8785 formatting so anyone can verify them offline. Unauthenticated remote `credence_evaluate_text` calls return **unsigned** `$0.00` offline heuristic results (no coordinator signature and no public catalog persistence). Browse archived public URL receipts anytime in your browser at [`https://credence.report/viewer.html`](https://credence.report/viewer.html) and search by your article's link *(see [FastMCP 2.0 Protocol Specification](protocols/fastmcp.md) for full schemas)*.

---

## 🌐 How Hosted Remote MCP Overlaps with the Network

When connected to a **hosted or self-hosted coordinator** (Option A), your MCP client acts as the **consumer tier** of the Credence network (Private Local Mode in Option B runs entirely on your own machine instead):

![Figure 2.1: Three-role network diagram showing consumer requests, coordinator mempool dispatch, and volunteer worker signed receipts](assets/illustrations/mempool-worker-consensus.svg)

1. When you request an audit via `credence_check_url`, the coordinator checks its saved results (**cache**) first.
2. If the URL was recently audited, you receive an instant cached receipt in milliseconds with zero token (AI credit) spend.
3. If the URL is novel, the coordinator places a rate-limited **Mempool Audit Job** (an unpaid volunteer task, `$0.00` cost to you) on the **Open Epistemic Mempool** (shared job queue) and waits up to 25 seconds for a signed **Worker Verdict**. If none arrives in time (or no volunteer workers are online), it returns `{"status": "queued", "job_id": "..."}` without triggering paid coordinator LLM fallback; once a volunteer worker completes the job, the signed receipt is available via `credence_get_audit` or subsequent `credence_check_url` calls.

---

## 🎓 The Credence Graduation Path

Connecting over MCP is the easiest way to consume verified truth. As your needs expand, you can seamlessly graduate to higher levels of participation in the ecosystem:

| Graduation Step | Why Graduate? | Next Quickstart Guide |
| :--- | :--- | :--- |
| **Contribute as a Worker** | Not getting audits fast enough on fresh or obscure links? Want to let your computer help check articles in the background and earn merit badges? | [Quickstart: Volunteer Worker](quickstart-worker.md) |
| **Host a Sovereign Node** | Have an entire engineering team running audits? Need private caching, custom ethics rulebooks (taxonomies), or full local autonomy? | [Quickstart: Sovereign Node](quickstart-node.md) |

---

## ⚙️ Optional: Local Stdio Setup Details, LLM Providers & Budget Caps

**Used the free Remote Hosted setup (Option A) above? You are completely done — skip this entire section!**

### Local Stdio Path, Privacy & Security Rules

* **How to find your `<your-home>` path:** On Mac/Linux open Terminal and type `echo $HOME` (prints e.g. `/Users/alice` or `/home/alice`, starting with `/`); on Windows open PowerShell, type `$HOME`, and change every `\` to `/` (e.g. `C:/Users/alice`).
* **Replace `<your-home>`** in `DATABASE_URL` and `NODE_KEY_PATH` with that exact path (explicit paths prevent GUI apps launched from `/` from hitting a read-only folder; never use `~` in JSON, and always use forward slashes `/` on Windows because unescaped `\` breaks JSON; Credence auto-creates missing parent folders). `sqlite+aiosqlite:///` is the local SQLite database URL (`aiosqlite` is bundled automatically; its 3 slashes plus a leading Unix `/` yield 4 slashes on macOS/Linux):
  - macOS / Linux: `"DATABASE_URL": "sqlite+aiosqlite:////Users/alice/.credence/credence.db"`, `"NODE_KEY_PATH": "/Users/alice/.credence/node_identity.key"`
  - Windows: `"DATABASE_URL": "sqlite+aiosqlite:///C:/Users/alice/.credence/credence.db"`, `"NODE_KEY_PATH": "C:/Users/alice/.credence/node_identity.key"`
* **Extraction mode:** Local `stdio` fetches URLs over standard HTTP(S) HTML parsing by default (no headless Chromium needed); Docker/source Sovereign Nodes with Playwright headless Chromium also inspect JavaScript-rendered UI widgets.
* **Privacy guarantee (`credence_evaluate_text`):** In local `stdio` + offline heuristics or local `localhost` Ollama mode, zero pasted text leaves your computer (in hosted remote or cloud-LLM mode, text is sent to that coordinator or AI provider).
* **Advanced tool — `credence_verify_and_anchor`:** Lets an AI assistant that has *already read* a page verify its own findings against $G=1.00$ verbatim quotes and sign/save an Ed25519 receipt. Works out-of-the-box in local `stdio` mode (which acts as a lightweight single-user node on your computer); over public remote MCP, callers must supply their own Ed25519 worker signature against a server-captured snapshot to prevent spoofing, so interactive remote users should stick to `credence_check_url` and `credence_evaluate_text` (see [FastMCP 2.0 Protocol Specification](protocols/fastmcp.md)).

> [!WARNING]
> **API Key Safety (Git users):** Never commit API keys to a repo-tracked project config like `.cursor/mcp.json` — place configurations containing keys in your global user config (`~/.cursor/mcp.json`, Claude Desktop config, or `~/.gemini/antigravity/mcp_config.json`) or add `.cursor/mcp.json` to `.gitignore`.

### Adding Cloud AI Keys, Local Ollama & Budget Caps (Local Stdio)

With no LLM key configured, every Local Stdio config runs in `$0.00` offline rule-based heuristic mode (add `"CREDENCE_PROFILE": "offline"` inside `"env"` to guarantee zero API calls even if your shell exports keys). To enable full LLM audits locally, add the matching keys inside `"env"`:
* **JSON string quoting & caps:** Always quote `"env"` values as JSON strings (e.g., `"MAX_DAILY_BUDGET_USD": "1.00"`, not bare numbers). Cloud keys default to `CREDENCE_PROFILE=economy` (`$0.15/day`).
* **Valid `CREDENCE_PROFILE` presets:** `offline` (`$0`), `free` (Gemini free-tier 250k tokens/day — does not stop billing on paid keys), `economy` (`$0.15/day`), `balanced` (`$0.50/day`), and `ultra` (`$5.00/day`) — see [FastMCP 2.0 Protocol](protocols/fastmcp.md) and [Token Governor](protocols/token-governor.md).

| Provider | Keys to add inside `"env"` | Notes |
| :--- | :--- | :--- |
| **Cloud APIs** | `"GEMINI_API_KEY"`, `"ANTHROPIC_API_KEY"`, `"OPENAI_API_KEY"`, or `"DEEPSEEK_API_KEY"` | Uses your active `CREDENCE_PROFILE`'s default model (see [FastMCP 2.0 Protocol](protocols/fastmcp.md) for overrides). If multiple keys exist in your shell (or using the generic single-key fallback `CREDENCE_MODEL_API_KEY`), also set `"CREDENCE_LLM_PROVIDER"` (`gemini`, `anthropic`, `openai`, or `deepseek`). |
| **Local Ollama (Zero API Spend)** | `"CREDENCE_LLM_PROVIDER": "ollama"`, `"OLLAMA_HOST": "http://localhost:11434"`, `"OLLAMA_MODEL": "llama3.1:8b"` | Install [Ollama](https://ollama.com/) and run `ollama pull llama3.1:8b`. Pinning `CREDENCE_LLM_PROVIDER` prevents shell cloud keys from billing; uses the raw tag without `ollama/`. |
| **OpenAI-Compatible** | `"CREDENCE_LLM_PROVIDER": "openai_compatible"`, `"OPENAI_COMPATIBLE_BASE_URL"`, `"OPENAI_COMPATIBLE_MODEL"` | E.g., local LLM servers like vLLM or LM Studio at `"http://localhost:8001/v1"`; add optional `"OPENAI_COMPATIBLE_API_KEY"` if your server requires auth. |

Example: replace the `"env"` block inside any **Local Stdio Runner** snippet above for local Ollama (`$0.00` API spend):

```json
"env": {
  "CREDENCE_LLM_PROVIDER": "ollama",
  "OLLAMA_HOST": "http://localhost:11434",
  "OLLAMA_MODEL": "llama3.1:8b",
  "DATABASE_URL": "sqlite+aiosqlite:///<your-home>/.credence/credence.db",
  "NODE_KEY_PATH": "<your-home>/.credence/node_identity.key"
}
```
*(Remember to replace `<your-home>` with your absolute home path — 4 slashes on macOS/Linux, 3 slashes + drive letter on Windows.)*

### Exporting & Verifying Receipt Files (Local Stdio / Terminal Users Only)

In local `stdio` mode, you can optionally export any URL previously audited via `credence_check_url` to a standalone `.credence.json` file (in your current folder) and verify it offline — or drag `report.credence.json` into the [Web Report Viewer](https://credence.report/viewer.html):

```bash
# macOS / Linux ($HOME starts with '/', producing the required 4 slashes automatically)
# Windows PowerShell: $env:DATABASE_URL="sqlite+aiosqlite:///C:/Users/<you>/.credence/credence.db"
export DATABASE_URL="sqlite+aiosqlite:///$HOME/.credence/credence.db"
uvx --from git+https://github.com/artibyrd/credence credence export "<audited-url>" --format json -o report.credence.json
uvx --from git+https://github.com/artibyrd/credence credence verify report.credence.json
# -> ✅ VERIFICATION RESULT: AUTHENTIC (Ed25519 & RFC 8785 Verified)
```

---

## 🔗 Related Specifications & System Invariants

* 📖 [The Credence Graduation Path Hub](quickstart.md): Complete overview of the 3 roles and how the network fits together.
* 🤖 [FastMCP 2.0 Protocol Specification](protocols/fastmcp.md): Technical server reference, streaming endpoints, and tool schemas.
* 🧩 [Antigravity Pair-Programming Paradigm](agentic/01-antigravity-pair-programming-paradigm.md): Optional guide for developers building Python SDK agent swarms in Antigravity.
* 🛡️ [System Invariant: Untrusted Ingestion](invariants.md#inv-untrusted-ingestion): Core security guarantee blocking private/internal network addresses.
* 👁️ [System Invariant: Verbatim Anti-Truncation](invariants.md#inv-verbatim-anti-truncation): Core exact-quote guarantee requiring 100% word-for-word citations ($G=1.00$).
