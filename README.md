# harrison-mcp-server

A real, working [Model Context Protocol](https://modelcontextprotocol.io/) server for Harrison Dudley-Rode's portfolio.

Built with the official [`@modelcontextprotocol/sdk`](https://www.npmjs.com/package/@modelcontextprotocol/sdk) v1.27.1 — this implements the full MCP specification via **stdio transport**. Plug it into Claude Desktop and ask Claude anything about Harrison's background, projects, research, and job search.

## What This Demonstrates

> **Context for interviewers:** MCP (Model Context Protocol) is the emerging standard for connecting AI models to external data and tools. Clio's Enterprise AI team builds MCP server integrations as core product work. This is a real, working implementation of that technology — not a simulation.

- ✅ **Full MCP protocol compliance** — proper `initialize` → `tools/list` → `tools/call` flow
- ✅ **stdio transport** — the standard transport for Claude Desktop and local integrations  
- ✅ **6 real tools** with proper Zod-validated input schemas
- ✅ **Structured JSON responses** — each tool returns typed, parseable JSON
- ✅ **Zero hardcoded state** — all data served from in-memory knowledge base

## Install in Claude Desktop

Add to your `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS) or `%APPDATA%\Claude\claude_desktop_config.json` (Windows):

```json
{
  "mcpServers": {
    "harrison": {
      "command": "npx",
      "args": ["-y", "harrison-mcp-server"]
    }
  }
}
```

Restart Claude Desktop. You'll see a 🔌 tools indicator. Ask Claude: *"Tell me about Harrison's projects"* or *"What research has Harrison published?"*

## Run Locally

```bash
npx harrison-mcp-server
```

Or clone and run directly:

```bash
git clone https://github.com/matua-agent/harrison-mcp-server
cd harrison-mcp-server
npm install --include=dev
npm run build
node dist/index.js
```

## Tools

| Tool | Description |
|------|-------------|
| `get_profile` | Full background: roles, summary, contact info, status |
| `search_knowledge_base` | Semantic search across all sections (projects, research, jobs, skills) |
| `get_project_details` | Details on a specific project by ID or name |
| `list_projects` | Summary of all 23 portfolio projects; optional tag filter |
| `get_research` | 3 peer-reviewed publications in EJAP and JAP |
| `get_job_targets` | Current job search: target companies, fit scores, application status |

### Example Queries (via Claude Desktop)

- *"What research has Harrison published?"* → `get_research`
- *"Tell me about the MCP demo project"* → `get_project_details` (project_id: "mcp-server-demo")
- *"What is Harrison's tech stack?"* → `search_knowledge_base` (query: "skills")
- *"Is Harrison available for work?"* → `get_job_targets`
- *"What apps has Harrison built with Next.js?"* → `list_projects` (filter_tag: "Next.js")

## Architecture

```
Claude Desktop
    ↓  stdio (JSON-RPC 2.0)
harrison-mcp-server
    ├── initialize handshake
    ├── tools/list  → 6 tool definitions with Zod schemas
    └── tools/call  → routes to tool handlers → JSON response
```

The server uses `StdioServerTransport` from `@modelcontextprotocol/sdk` — this handles framing, buffering, and the JSON-RPC 2.0 message format. The `McpServer` class manages the protocol lifecycle. Tool handlers are pure functions that return `{ content: [{ type: "text", text: "..." }] }`.

## Stack

- Node.js 22 / TypeScript 5.7
- [`@modelcontextprotocol/sdk`](https://www.npmjs.com/package/@modelcontextprotocol/sdk) v1.27.1
- Zod v4 (schema validation for tool inputs)
- stdio transport (no HTTP server, no ports, no auth)

## Live Demo

See the **interactive web demo** at [mcp-server-demo-nu.vercel.app](https://mcp-server-demo-nu.vercel.app) — a Next.js app that visualizes the full MCP protocol trace in real-time (initialization → tool discovery → tool calls → AI synthesis).

The web demo simulates the protocol over SSE; this package implements it for real via stdio.

## Context

Part of Harrison Dudley-Rode's job search portfolio. Harrison has shipped 23 production apps in ~90 days, including [Durability Analyzer](https://durability-app-six.vercel.app) (built from his own peer-reviewed research), [DocIQ](https://doc-iq-one.vercel.app) (enterprise document intelligence), and [LLM Pipeline Demo](https://pipeline-demo-beta.vercel.app).

Portfolio: [dudleyrode.com](https://dudleyrode.com) · GitHub: [github.com/harry-supermix](https://github.com/harry-supermix)
