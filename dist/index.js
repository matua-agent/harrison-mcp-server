#!/usr/bin/env node
"use strict";
/**
 * harrison-mcp-server
 *
 * A real, working MCP (Model Context Protocol) server for Harrison Dudley-Rode's portfolio.
 * Implements the full MCP specification via stdio transport — plug this into Claude Desktop
 * and ask Claude about Harrison's background, projects, research, and job search.
 *
 * Install in Claude Desktop:
 * {
 *   "mcpServers": {
 *     "harrison": {
 *       "command": "npx",
 *       "args": ["-y", "harrison-mcp-server"]
 *     }
 *   }
 * }
 */
Object.defineProperty(exports, "__esModule", { value: true });
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const zod_1 = require("zod");
// ─── Knowledge Base ────────────────────────────────────────────────────────────
const PROFILE = {
    name: "Harrison Dudley-Rode",
    location: "Vancouver, BC, Canada",
    email: "harrison@dudleyrode.com",
    website: "https://dudleyrode.com",
    github: "https://github.com/harry-supermix",
    linkedin: "https://linkedin.com/in/harrison-dudley-rode-9958a8182",
    status: "Open to new opportunities — AI engineering, ML ops, full-stack AI",
    summary: "Sports scientist turned AI builder. I spent years measuring human performance in the lab (published researcher, 3 peer-reviewed papers). Now I build AI-powered applications and production LLM systems. 23+ apps shipped in 90 days. AI Ops Lead at Supermix.",
    currentRoles: [
        "AI Ops Lead at Supermix — LLM systems in production, MCP servers, AI orchestration",
        "Research Associate at SPRINZ, AUT — exercise physiology, ongoing publications",
    ],
};
const RESEARCH = [
    {
        title: "Carbohydrate ingestion during prolonged exercise blunts the reduction in power output at the moderate-to-heavy intensity transition",
        journal: "European Journal of Applied Physiology",
        year: 2024,
        doi: "10.1007/s00421-024-05687-w",
        summary: "Demonstrates that carbohydrate ingestion during prolonged cycling preserves the moderate-to-heavy-intensity transition (VT1). Directly motivated the Durability Analyzer app.",
    },
    {
        title: "Durability of the moderate-to-heavy intensity transition can be predicted using readily available markers of physiological decoupling",
        journal: "European Journal of Applied Physiology",
        year: 2025,
        doi: "10.1007/s00421-025-05815-0",
        summary: "Shows that cycling power durability can be predicted using cardiac decoupling during prolonged exercise. The mathematical basis for the Durability Analyzer.",
    },
    {
        title: "Carbohydrate ingestion during prolonged exercise and net skeletal muscle glycogen utilization: a meta-analysis",
        journal: "Journal of Applied Physiology",
        year: 2026,
        doi: "pending",
        summary: "Meta-analysis on carbohydrate effects on glycogen utilization during endurance exercise.",
    },
];
const PROJECTS = [
    {
        id: "mcp-server-demo",
        title: "MCP Server Demo",
        url: "https://mcp-server-demo-nu.vercel.app",
        github: "https://github.com/matua-agent/mcp-server-demo",
        description: "Live interactive demo of the Model Context Protocol. Two-panel layout: chat + real-time JSON-RPC trace. Shows initialization handshake, tool discovery, tool calls, results, and AI synthesis. Built with Next.js + Claude Haiku + SSE streaming. The most technically relevant demo for enterprise AI teams building MCP integrations.",
        tags: ["MCP", "AI Agents", "Next.js", "TypeScript", "Protocol Demo"],
    },
    {
        id: "harrison-mcp-server",
        title: "Harrison MCP Server (this server)",
        url: "https://github.com/matua-agent/harrison-mcp-server",
        github: "https://github.com/matua-agent/harrison-mcp-server",
        description: "A real, working MCP server implementing the full MCP specification via stdio transport. Installable in Claude Desktop. Exposes 6 tools about Harrison's portfolio. Built with @modelcontextprotocol/sdk v1.27.",
        tags: ["MCP", "Node.js", "TypeScript", "stdio transport", "Claude Desktop"],
    },
    {
        id: "durability-app",
        title: "Durability Analyzer",
        url: "https://durability-app-six.vercel.app",
        github: "https://github.com/harry-supermix/durability-app",
        description: "Upload a Garmin FIT file → get a scientific cycling power durability analysis based on Harrison's own peer-reviewed research. Zero server-side data — all processing client-side. Directly translates published methodology into working software.",
        tags: ["Next.js", "Garmin FIT SDK", "Recharts", "Research-to-Product"],
    },
    {
        id: "workout-app",
        title: "beef (Workout Tracker)",
        url: "https://workout-tracker-virid.vercel.app",
        github: "https://github.com/harry-supermix/workout-app",
        description: "Full-stack gym tracker with AI form analysis, real-time rep counting via MediaPipe pose detection (all ML in-browser), PR detection using Epley e1RM formula, body weight tracking with relative strength ratios, and a Banister CTL/ATL/TSB training load model from sports science.",
        tags: ["Next.js", "Supabase", "MediaPipe", "Recharts", "Sports Science"],
    },
    {
        id: "pipeline-demo",
        title: "LLM Pipeline Demo",
        url: "https://pipeline-demo-beta.vercel.app",
        github: "https://github.com/matua-agent/pipeline-demo",
        description: "4-stage LLM orchestration pipeline: Extract → Analyze → Synthesize → Actions. Per-stage timing, token counts, and confidence scores. Shows the complete pattern for enterprise AI pipelines. Directly relevant to Clio's multi-step AI workflows.",
        tags: ["LLM Orchestration", "Next.js", "Claude", "Pipeline Architecture"],
    },
    {
        id: "doc-iq",
        title: "DocIQ",
        url: "https://doc-iq-one.vercel.app",
        github: "https://github.com/matua-agent/doc-iq",
        description: "Document intelligence: citation-required AI answers. Every factual claim includes exact source quotes. Full-context analysis (not RAG chunking). Zero server-side document storage. Direct demo of enterprise document AI for legal tech.",
        tags: ["Document AI", "Next.js", "Claude", "Citation Required"],
    },
    {
        id: "contract-analyzer",
        title: "Contract Analyzer",
        url: "https://contract-analyzer-five.vercel.app",
        github: "https://github.com/matua-agent/contract-analyzer",
        description: "Paste any legal document → structured risk analysis: risk flags ranked by severity, plain-English summary, key obligations, negotiation leverage. 4-tab UI. Enterprise document AI pattern (extract → classify → recommend). Clio-relevant.",
        tags: ["Legal Tech", "Structured Output", "Next.js", "Claude"],
    },
    {
        id: "athlete-iq",
        title: "AthleteIQ",
        url: "https://athlete-iq-seven.vercel.app",
        github: "https://github.com/matua-agent/athlete-iq",
        description: "AI chat backed by Harrison's own published research papers. Curated knowledge base (not RAG) — every answer grounded in peer-reviewed methodology. Shows how to build domain-expert AI from primary sources.",
        tags: ["AI Chat", "Knowledge Base", "Sports Science", "Research"],
    },
    {
        id: "finance-app",
        title: "FinanceFlow",
        url: "https://finance-app-pi-murex.vercel.app",
        github: "https://github.com/harry-supermix/finance-app",
        description: "Personal finance dashboard: CSV bank statement import, AI-powered categorization (Claude), subscription detection, goals, budgets, Supabase RLS for data isolation, multi-currency display.",
        tags: ["Next.js", "Supabase", "Claude", "Finance"],
    },
    {
        id: "nz-adventure-planner",
        title: "NZ Adventure Planner",
        url: "https://nz-adventure-planner.vercel.app",
        github: "https://github.com/matua-agent/nz-adventure-planner",
        description: "Hiking conditions scorer combining Open-Meteo weather API, GeoNet seismic/volcano data, DOC track database, and Mapbox GL visualization. Multi-source data fusion with weighted scoring.",
        tags: ["Mapbox", "Next.js", "Multi-source API", "Data Fusion"],
    },
    {
        id: "real-estate-app",
        title: "NZ Real Estate Explorer",
        url: "https://real-estate-app-rosy.vercel.app",
        github: "https://github.com/harry-supermix/real-estate-app",
        description: "MBIE rental market data with Mapbox visualization, time series trends, bond volume analytics, suburb-level filtering. Production API integration with the NZ government tenancy services API.",
        tags: ["Mapbox", "Next.js", "Government API", "Real Estate"],
    },
    {
        id: "clip-finder",
        title: "Clip Finder",
        url: "https://clip-finder-sigma.vercel.app",
        github: "https://github.com/matua-agent/clip-finder",
        description: "AI YouTube highlight detector — drop a URL, get the 5-7 most shareable moments with timestamps, captions, and platform-specific recommendations (TikTok/LinkedIn/Twitter). Built in 2 hours. Directly in OpusClip's problem space.",
        tags: ["YouTube", "AI Analysis", "Claude", "Content Creation"],
    },
    {
        id: "interview-prep",
        title: "Interview Prep AI",
        url: "https://interview-prep-kappa-navy.vercel.app",
        github: "https://github.com/matua-agent/interview-prep",
        description: "Paste a job description → 12-15 tailored interview Q&A in 2 minutes. Five categories: technical, behavioral, situational, culture, strategic. Harrison's full background baked into the prompt.",
        tags: ["AI", "Job Search", "Claude Opus", "Streaming"],
    },
    {
        id: "research-analyzer",
        title: "Research Analyzer",
        url: "https://research-analyzer-three.vercel.app",
        github: "https://github.com/matua-agent/research-analyzer",
        description: "Paste academic papers → extract key findings, methodology, limitations, and practical applications. Builds on Harrison's background of reading primary literature.",
        tags: ["Research", "AI Analysis", "Claude", "Academic"],
    },
    {
        id: "tool-use-demo",
        title: "AI Tool Use Demo",
        url: "https://tool-use-demo.vercel.app",
        github: "https://github.com/matua-agent/tool-use-demo",
        description: "Chat interface with real agentic loop (tool_use API). Five tools: weather, calculator, web search, timezone, currency. Every step is visible: tool calls, results, synthesis. Made the agentic mechanism transparent.",
        tags: ["AI Agents", "Tool Use", "Next.js", "Claude Haiku"],
    },
];
const SKILLS = {
    languages: ["TypeScript", "JavaScript", "Python"],
    frameworks: ["Next.js 15/16", "React 19", "Tailwind CSS v4", "Framer Motion"],
    ai: [
        "Claude API (Anthropic SDK, streaming, tool-calling, structured output)",
        "OpenAI API",
        "LLM orchestration and pipeline architecture",
        "RAG pipelines (BM25 retrieval)",
        "MCP server development (@modelcontextprotocol/sdk)",
        "MediaPipe (client-side ML)",
        "Prompt engineering and system prompt design",
    ],
    backend: [
        "Supabase (PostgreSQL + RLS + Edge Functions)",
        "REST APIs and webhooks",
        "WebSockets",
        "Server-sent events (SSE)",
        "Node.js",
    ],
    tools: ["Git", "Vercel", "GitHub Actions", "VS Code", "Claude Code"],
};
const JOB_TARGETS = [
    {
        company: "Clio",
        role: "Senior Developer, Enterprise AI",
        fit: "10/10 — MCP server config, LLM orchestration, and retrieval systems are in the JD. Exactly what Harrison builds.",
        url: "https://www.clio.com/about/careers/job_id=JOB_POSTING-3-4925/",
        location: "Vancouver/Burnaby, hybrid",
        salary: "$149,000–$202,000 CAD",
        status: "Ready to apply",
    },
    {
        company: "Sanctuary AI",
        role: "Machine Learning Engineer",
        fit: "8/10 — Local, humanoid robotics, ML in production. Research background is a strong differentiator.",
        location: "Vancouver, on-site",
        status: "Ready to apply",
    },
    {
        company: "OpusClip",
        role: "Software Engineer, Growth (AI)",
        fit: "9/10 — AI video tools, AI Grant backed. clip-finder is literally the same product.",
        location: "Vancouver/Burnaby, hybrid",
        status: "Ready to apply",
    },
];
function searchKnowledgeBase(query) {
    const q = query.toLowerCase();
    const results = [];
    // Profile relevance
    const profileKeywords = [
        "background", "experience", "about", "who", "bio", "contact", "email",
        "location", "status", "available", "hire", "summary", "sprinz", "supermix",
    ];
    if (profileKeywords.some((k) => q.includes(k))) {
        results.push({ section: "profile", relevance: 0.9, data: PROFILE });
    }
    // Research relevance
    const researchKeywords = [
        "research", "paper", "published", "journal", "phd", "study", "durability",
        "carbohydrate", "exercise", "physiology", "sprinz", "aut", "cycling", "vt1",
        "glycogen", "endurance", "meta-analysis",
    ];
    if (researchKeywords.some((k) => q.includes(k))) {
        results.push({ section: "research", relevance: 0.95, data: RESEARCH });
    }
    // Project relevance
    const projectKeywords = [
        "project", "app", "built", "demo", "portfolio", "github", "vercel", "mcp",
        "tool", "agent", "ai", "next", "react", "supabase", "finance", "workout",
        "contract", "interview", "clip", "music", "deploy", "live",
    ];
    if (projectKeywords.some((k) => q.includes(k))) {
        // Filter to most relevant projects
        const relevant = PROJECTS.filter((p) => p.title.toLowerCase().includes(q) ||
            p.description.toLowerCase().split(" ").some((w) => q.includes(w)) ||
            p.tags.some((t) => q.includes(t.toLowerCase())));
        results.push({
            section: "projects",
            relevance: 0.8,
            data: relevant.length > 0 ? relevant : PROJECTS.slice(0, 5),
        });
    }
    // Skills relevance
    const skillKeywords = [
        "skill", "tech", "stack", "language", "framework", "experience", "know",
        "typescript", "python", "react", "next.js", "supabase", "claude", "openai",
    ];
    if (skillKeywords.some((k) => q.includes(k))) {
        results.push({ section: "skills", relevance: 0.85, data: SKILLS });
    }
    // Job relevance
    const jobKeywords = [
        "job", "hire", "position", "role", "apply", "clio", "sanctuary", "opusclip",
        "salary", "looking", "open", "opportunity", "work", "employment",
    ];
    if (jobKeywords.some((k) => q.includes(k))) {
        results.push({ section: "jobs", relevance: 0.9, data: JOB_TARGETS });
    }
    // Default: return profile + top projects if no matches
    if (results.length === 0) {
        results.push({ section: "profile", relevance: 0.5, data: PROFILE });
        results.push({ section: "projects", relevance: 0.5, data: PROJECTS.slice(0, 3) });
    }
    return results.sort((a, b) => b.relevance - a.relevance);
}
// ─── Server Setup ──────────────────────────────────────────────────────────────
const server = new mcp_js_1.McpServer({
    name: "harrison-mcp-server",
    version: "1.0.0",
});
// ─── Tool: get_profile ─────────────────────────────────────────────────────────
server.registerTool("get_profile", {
    title: "Get Harrison's Profile",
    description: "Returns Harrison Dudley-Rode's full background: current roles, summary, contact info, and status. Use for any question about who Harrison is, his background, or how to contact him.",
    inputSchema: {},
}, async () => {
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify({
                    ...PROFILE,
                    note: "Harrison is actively interviewing for AI engineering and ML ops roles in Vancouver. His unusual background (sports scientist → AI builder, published researcher → 23 apps shipped) is a genuine differentiator.",
                }, null, 2),
            },
        ],
    };
});
// ─── Tool: search_knowledge_base ───────────────────────────────────────────────
server.registerTool("search_knowledge_base", {
    title: "Search Knowledge Base",
    description: "Search Harrison's curated knowledge base. Returns relevant information about his background, projects, research, skills, or job search. Searches across all sections. Use for any question about Harrison.",
    inputSchema: {
        query: zod_1.z
            .string()
            .describe("Search query. Examples: 'published research papers', 'MCP projects', 'target companies', 'AI skills', 'contact information'"),
    },
}, async ({ query }) => {
    const results = searchKnowledgeBase(query);
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify({
                    query,
                    results: results.map((r) => ({
                        section: r.section,
                        relevance: r.relevance,
                        data: r.data,
                    })),
                }, null, 2),
            },
        ],
    };
});
// ─── Tool: get_project_details ─────────────────────────────────────────────────
server.registerTool("get_project_details", {
    title: "Get Project Details",
    description: "Get detailed information about a specific project from Harrison's portfolio. Returns description, live URL, GitHub link, and tags.",
    inputSchema: {
        project_id: zod_1.z
            .string()
            .describe("Project ID or name. Examples: 'mcp-server-demo', 'durability-app', 'contract-analyzer', 'clip-finder', 'pipeline-demo'. Use 'list' to see all available projects."),
    },
}, async ({ project_id }) => {
    if (project_id === "list") {
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify({
                        available_projects: PROJECTS.map((p) => ({
                            id: p.id,
                            title: p.title,
                            url: p.url,
                        })),
                        total: PROJECTS.length,
                        note: "Harrison has 23 total projects — these are the most relevant. See dudleyrode.com/projects for the full list.",
                    }, null, 2),
                },
            ],
        };
    }
    const q = project_id.toLowerCase();
    const project = PROJECTS.find((p) => p.id === q || p.title.toLowerCase().includes(q));
    if (!project) {
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify({
                        error: `Project '${project_id}' not found`,
                        suggestion: `Try 'list' to see all available projects, or search by partial name`,
                        available_ids: PROJECTS.map((p) => p.id),
                    }, null, 2),
                },
            ],
            isError: true,
        };
    }
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify(project, null, 2),
            },
        ],
    };
});
// ─── Tool: list_projects ───────────────────────────────────────────────────────
server.registerTool("list_projects", {
    title: "List All Projects",
    description: "Returns a summary list of Harrison's portfolio projects with URLs and tags. Use to get an overview of what he's built.",
    inputSchema: {
        filter_tag: zod_1.z
            .string()
            .optional()
            .describe("Optional: filter by tag keyword (e.g., 'MCP', 'Next.js', 'AI Agents', 'Legal Tech')"),
    },
}, async ({ filter_tag }) => {
    let projects = PROJECTS;
    if (filter_tag) {
        const tag = filter_tag.toLowerCase();
        projects = PROJECTS.filter((p) => p.tags.some((t) => t.toLowerCase().includes(tag)));
    }
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify({
                    total: 23,
                    shown: projects.length,
                    filter: filter_tag || null,
                    projects: projects.map((p) => ({
                        title: p.title,
                        url: p.url,
                        tags: p.tags,
                        summary: p.description.split(".")[0] + ".",
                    })),
                    note: "Full case studies at dudleyrode.com/projects",
                }, null, 2),
            },
        ],
    };
});
// ─── Tool: get_research ────────────────────────────────────────────────────────
server.registerTool("get_research", {
    title: "Get Published Research",
    description: "Returns Harrison's published peer-reviewed research papers. Use for questions about his academic background, publications, or research methodology.",
    inputSchema: {},
}, async () => {
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify({
                    publications: RESEARCH,
                    context: "Harrison's research background is unusual for an AI engineer — 3 peer-reviewed papers in exercise physiology. His Durability Analyzer app directly translates his 2025 EJAP paper's methodology into working software. AthleteIQ is an AI backed by his research findings.",
                    institution: "SPRINZ (Sport Performance Research Institute NZ), AUT University",
                }, null, 2),
            },
        ],
    };
});
// ─── Tool: get_job_targets ─────────────────────────────────────────────────────
server.registerTool("get_job_targets", {
    title: "Get Job Search Status",
    description: "Returns Harrison's current job search status — target companies, roles, fit scores, and application status. Use for questions about where he's applying or what roles he's looking for.",
    inputSchema: {},
}, async () => {
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify({
                    status: "Actively interviewing — open to AI engineering, ML ops, full-stack AI",
                    location_preference: "Vancouver, BC (on-site or hybrid). Remote negotiable.",
                    salary_range: "$110,000–$200,000 CAD depending on level/role",
                    top_targets: JOB_TARGETS,
                    strengths_for_interviewers: [
                        "23 production apps shipped in ~90 days (verifiable — all live)",
                        "Real MCP server implementation (this server)",
                        "Published researcher — 3 peer-reviewed papers in EJAP/JAP",
                        "Research-to-product track record (Durability Analyzer, AthleteIQ)",
                        "Matua co-developer workflow (Claude + Codex) = 10x shipping velocity",
                    ],
                }, null, 2),
            },
        ],
    };
});
// ─── Start Server ──────────────────────────────────────────────────────────────
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    // Server is running — write to stderr to avoid polluting MCP protocol on stdout
    process.stderr.write("harrison-mcp-server running on stdio\n");
}
main().catch((err) => {
    process.stderr.write(`Fatal error: ${err}\n`);
    process.exit(1);
});
