/* =========================================================================
   router-data.js — shared OpenRouter fetcher, benchmark scorer, provider
   stack definitions and Vault starter data. Exposes window.RouterData.
   ========================================================================= */
(function () {
  'use strict';

  // ---------------------------------------------------------------------
  // 1. Constants
  // ---------------------------------------------------------------------
  const STORAGE_KEY_API = 'openrouter_benchmarks_api_key_v1';
  const STORAGE_KEY_AUTOSWAP = 'task_router_autoswap_v1';
  const STORAGE_KEY_CLEAN = 'aic_clean_models_only_v1';
  const STORAGE_KEY_SYNC_META = 'aic_last_sync_v1';

  const BUDGET_TARGET = 7500;
  const BUDGET_CAP = 10000;

  const CODING_VENDOR_PREFIXES = [
    'deepseek', 'qwen', 'tencent', 'nvidia', 'particle',
    'cohere', 'mistral', 'google', 'anthropic', 'openrouter'
  ];

  // Curated Nov 2026 baseline benchmark scores (Coding ELO / AA Intelligence / SWE-bench composite)
  const BASELINE_BENCHMARKS = {
    'openrouter/free': { codingScore: 1285, agenticScore: 76, source: 'Baseline', multimodal: false },
    'deepseek/deepseek-v4.1-flash-1017': { codingScore: 1392, agenticScore: 89, source: 'Design Arena', multimodal: false },
    'deepseek/deepseek-v4.1': { codingScore: 1410, agenticScore: 91, source: 'Design Arena', multimodal: false },
    'deepseek/deepseek-v3.2': { codingScore: 1368, agenticScore: 85, source: 'AA', multimodal: false },
    'deepseek/deepseek-r1': { codingScore: 1375, agenticScore: 86, source: 'AA', multimodal: false },
    'tencent/hy4-flash': { codingScore: 1334, agenticScore: 81, source: 'Baseline', multimodal: false },
    'nvidia/nemotron-3-ultra-550b-a55b:free': { codingScore: 1348, agenticScore: 83, source: 'Baseline', multimodal: false },
    'qwen/qwen3-coder-480b-a35b': { codingScore: 1384, agenticScore: 88, source: 'Design Arena', multimodal: false },
    'qwen/qwen3-coder:free': { codingScore: 1318, agenticScore: 79, source: 'Baseline', multimodal: false },
    'qwen/qwen-2.5-coder-32b-instruct:free': { codingScore: 1265, agenticScore: 74, source: 'Baseline', multimodal: false },
    'google/gemini-3.8-flash': { codingScore: 1379, agenticScore: 87, source: 'AA', multimodal: true },
    'google/gemini-2.5-flash': { codingScore: 1340, agenticScore: 82, source: 'AA', multimodal: true },
    'google/gemini-2.5-pro': { codingScore: 1402, agenticScore: 90, source: 'AA', multimodal: true },
    'google/gemini-4-carbon': { codingScore: 1424, agenticScore: 93, source: 'AA', multimodal: true },
    'anthropic/claude-sonnet-4.5': { codingScore: 1428, agenticScore: 94, source: 'Design Arena', multimodal: true },
    'anthropic/claude-sonnet-5.5': { codingScore: 1445, agenticScore: 96, source: 'Design Arena', multimodal: true },
    'mistralai/devstral-medium': { codingScore: 1335, agenticScore: 82, source: 'Baseline', multimodal: false },
    'mistralai/codestral-2508': { codingScore: 1322, agenticScore: 80, source: 'Baseline', multimodal: false },
    'cohere/command-a': { codingScore: 1310, agenticScore: 79, source: 'AA', multimodal: false },
    'particle/particle-v2-coding': { codingScore: 1345, agenticScore: 83, source: 'Baseline', multimodal: false }
  };

  // Offline fallback models if network/CORS blocks OpenRouter
  const FALLBACK_CATALOG = [
    { id: 'openrouter/free', name: 'OpenRouter Free Auto-Router', context_length: 131072, pricing: { prompt: '0', completion: '0' }, architecture: { input_modalities: ['text'] } },
    { id: 'deepseek/deepseek-v4.1-flash-1017', name: 'DeepSeek V4.1 Flash (1017)', context_length: 131072, pricing: { prompt: '0.00000004', completion: '0.00000030' }, architecture: { input_modalities: ['text'] } },
    { id: 'tencent/hy4-flash', name: 'Tencent Hunyuan 4 Flash', context_length: 262144, pricing: { prompt: '0.000000035', completion: '0.00000014' }, architecture: { input_modalities: ['text'] } },
    { id: 'nvidia/nemotron-3-ultra-550b-a55b:free', name: 'NVIDIA Nemotron 3 Ultra 550B (Free)', context_length: 1048576, pricing: { prompt: '0', completion: '0' }, architecture: { input_modalities: ['text'] } },
    { id: 'qwen/qwen3-coder:free', name: 'Qwen3 Coder (Free)', context_length: 262144, pricing: { prompt: '0', completion: '0' }, architecture: { input_modalities: ['text'] } },
    { id: 'qwen/qwen3-coder-480b-a35b', name: 'Qwen3 Coder 480B A35B', context_length: 262144, pricing: { prompt: '0.00000022', completion: '0.00000095' }, architecture: { input_modalities: ['text'] } },
    { id: 'google/gemini-3.8-flash', name: 'Google Gemini 3.8 Flash', context_length: 1048576, pricing: { prompt: '0.00000075', completion: '0.00000375' }, architecture: { input_modalities: ['text', 'image'] } },
    { id: 'google/gemini-4-carbon', name: 'Google Gemini 4 Carbon (2M)', context_length: 2097152, pricing: { prompt: '0.00000400', completion: '0.00002000' }, architecture: { input_modalities: ['text', 'image'] } },
    { id: 'anthropic/claude-sonnet-5.5', name: 'Anthropic Claude Sonnet 5.5', context_length: 200000, pricing: { prompt: '0.00000300', completion: '0.00001500' }, architecture: { input_modalities: ['text', 'image'] } },
    { id: 'mistralai/devstral-medium', name: 'Mistral Devstral Medium', context_length: 131072, pricing: { prompt: '0.00000040', completion: '0.00000200' }, architecture: { input_modalities: ['text'] } },
    { id: 'cohere/command-a', name: 'Cohere Command A', context_length: 256000, pricing: { prompt: '0.00000250', completion: '0.00001000' }, architecture: { input_modalities: ['text'] } }
  ];

  // Exact 6 Task-First definitions
  const BASE_TASKS = [
    {
      id: 'task-1', number: 1, filterPill: 'Simple & Q&A (₹0)',
      title: 'Simple Q&A, Regex, SQL & Boilerplate',
      pinnedVendor: 'OpenRouter', pinnedSlug: 'openrouter/free',
      pinnedCostRatio: '₹0.00 / 1M tokens (1,000 free req/day)',
      shortcut: 'Chat ⌃⌘I',
      whyBenchmark: 'Auto-routes to top active free coding models; zero credit burn.',
      warningNote: null
    },
    {
      id: 'task-2', number: 2, filterPill: 'Quick Inline Edit',
      title: 'Quick 5–40 Line Surgical Edit in Current File',
      pinnedVendor: 'Gemini BYOK / OpenRouter', pinnedSlug: 'gemini-3.8-flash',
      secondaryPinnedSlug: 'tencent/hy4-flash',
      pinnedCostRatio: '$0.75 in / $3.75 out (Gemini promo) or $0.035 / $0.14 (Hy4)',
      shortcut: 'Select Code ➔ ⌘I',
      whyBenchmark: 'Single-turn diff, zero agent loops, ~₹0.10 per edit.',
      warningNote: null
    },
    {
      id: 'task-3', number: 3, filterPill: 'Heavy Multi-File Builder',
      title: 'Heavy Multi-File Feature Building & Refactors',
      pinnedVendor: 'OpenRouter', pinnedSlug: 'deepseek/deepseek-v4.1-flash-1017',
      pinnedCostRatio: '~$0.04–$0.30 / 1M (Compressed KV cache)',
      shortcut: 'Chat ⌃⌘I',
      whyBenchmark: '#1 SWE-bench coding value ratio; ~₹1.50 per full multi-file feature.',
      warningNote: null
    },
    {
      id: 'task-4', number: 4, filterPill: 'Vision & Massive Logs',
      title: 'UI Screenshots, Error Images & 1M+ Token Logs',
      pinnedVendor: 'Gemini BYOK', pinnedSlug: 'gemini-3.8-flash',
      backupSlug: 'gemini-4-carbon',
      pinnedCostRatio: '$0.75 / $3.75 per 1M (1M context window)',
      shortcut: 'Chat + Attach Image/File',
      whyBenchmark: 'Best native vision + massive context under ₹70/day cap.',
      warningNote: 'gemini-4-carbon backup: price doubled to $4/$20 on Dec 1, 2026!'
    },
    {
      id: 'task-5', number: 5, filterPill: 'Hard Bug Rescue',
      title: 'Stuck After 2 Tries / Complex Architecture Rescue',
      pinnedVendor: 'Copilot Pro', pinnedSlug: 'claude-sonnet-5.5',
      pinnedCostRatio: 'Included in Copilot Pro ₹850/mo ($0 overage lock)',
      shortcut: 'Chat ⌃⌘I',
      whyBenchmark: 'Frontier reasoning surgeon—use ONLY after DeepSeek/Gemini fails twice.',
      warningNote: null
    },
    {
      id: 'task-6', number: 6, filterPill: 'Offline / NDA',
      title: 'Sensitive Client NDA / Offline Coding',
      pinnedVendor: 'Ollama Local', pinnedSlug: 'ollama (local)',
      pinnedCostRatio: '₹0.00 (100% local hardware)',
      shortcut: 'Chat ⌃⌘I',
      whyBenchmark: 'Zero data leaves your Mac.',
      warningNote: null
    }
  ];

  const TABLE_FILTER_TABS = [
    { id: 'all', label: 'All Models' },
    { id: 'free', label: '₹0 Free' },
    { id: 'vision', label: 'Vision / Multimodal' },
    { id: 'context_1m', label: '1M+ Context' },
    { id: 'ultra_cheap', label: 'Ultra-Cheap (<$0.50)' },
    { id: 'reasoning', label: 'Heavy Reasoning' }
  ];

  const VENDORS = {
    openrouter: { name: 'OpenRouter', color: '#6366f1' },
    deepseek: { name: 'DeepSeek', color: '#2563eb' },
    qwen: { name: 'Qwen', color: '#7c3aed' },
    google: { name: 'Google', color: '#059669' },
    anthropic: { name: 'Anthropic', color: '#d97706' },
    nvidia: { name: 'NVIDIA', color: '#65a30d' },
    tencent: { name: 'Tencent', color: '#0891b2' },
    mistral: { name: 'Mistral', color: '#ea580c' },
    cohere: { name: 'Cohere', color: '#db2777' },
    particle: { name: 'Particle', color: '#64748b' }
  };

  // ---------------------------------------------------------------------
  // 2. Provider stack (shared by Providers page + nav budget logger)
  // ---------------------------------------------------------------------
  const PROVIDERS = [
    {
      id: 'openrouter', name: 'OpenRouter', target: 3000, cap: 4000,
      role: 'Main build engine — cheap DeepSeek / Qwen workers plus the free-model pool.',
      models: ['deepseek/deepseek-v4.1-flash-1017', 'qwen/qwen3-coder-480b-a35b', 'openrouter/free'],
      use: ['Heavy multi-file builds & refactors (85% of traffic)', 'Park idle chats on <b>openrouter/free</b> (1,000 req/day)'],
      avoid: ['Never leave the model dropdown on Auto'],
      url: 'https://openrouter.ai/', urlLabel: 'openrouter.ai ↗'
    },
    {
      id: 'copilot', name: 'GitHub Copilot Pro', target: 850, cap: 850,
      role: 'Unlimited Tab completions + the claude-sonnet-5.5 rescue pool.',
      models: ['claude-sonnet-5.5'],
      use: ['Unlimited Tab / inline completions', '<b>Rescue only</b> after 2 failed attempts on cheaper models'],
      avoid: ['Keep the premium-request overage budget at <b>$0</b> so the plan can never exceed ₹850/mo'],
      url: 'https://github.com/settings/copilot', urlLabel: 'Copilot settings ↗'
    },
    {
      id: 'gemini', name: 'Gemini BYOK', target: 1500, cap: 2000,
      role: 'Vision, screenshots and huge logs; fast inline edits.',
      models: ['gemini-3.8-flash', 'gemini-4-carbon (backup)'],
      use: ['UI screenshots, error images, 1M+ token logs', 'Quick 5–40 line inline edits (⌘I)'],
      avoid: ['Enforce a <b>₹70/day</b> cap'],
      warn: '⚠️ gemini-4-carbon doubled to $4 / $20 per 1M tokens on Dec 1, 2026 — backup only, never routine use.',
      url: 'https://aistudio.google.com/apikey', urlLabel: 'AI Studio keys ↗'
    },
    {
      id: 'claude', name: 'Claude Direct Credits', target: 1000, cap: 1500,
      role: 'Deep architecture reviews and spec critiques.',
      models: ['claude-sonnet-5.5', 'claude-opus-5.5'],
      use: ['Architecture decisions & design-doc reviews', 'Spec red-teaming before a big build'],
      avoid: ['Not for routine edits — send those to OpenRouter / Gemini']
    },
    {
      id: 'openai', name: 'OpenAI Direct Credits', target: 800, cap: 1150,
      role: 'Structured JSON output, reasoning models and evals.',
      models: ['Structured Outputs (json_schema)', 'Reasoning models', 'Evals API'],
      use: ['Strict JSON / schema-bound extraction', 'Eval harnesses and regression suites'],
      avoid: ['Pick the current model from the OpenAI models page; do not hard-code a slug in prompts'],
      url: 'https://platform.openai.com/docs/models', urlLabel: 'OpenAI models ↗'
    },
    {
      id: 'groq', name: 'Groq', target: 350, cap: 500,
      role: 'Ultra-low-latency LPU inference for fast loops and CLI tasks.',
      models: ['llama-3.3-70b-versatile', 'openai/gpt-oss-20b'],
      use: ['Fast iteration loops, commit-message / shell helpers', 'Streaming CLI tools where latency matters more than depth'],
      avoid: ['Not for deep multi-file reasoning'],
      url: 'https://console.groq.com/', urlLabel: 'console.groq.com ↗'
    },
    {
      id: 'ollama', name: 'Ollama Local', target: 0, cap: 0,
      role: 'Offline coding and anything under client NDA.',
      models: ['ollama (local)'],
      use: ['Client NDA code — zero data leaves your Mac', 'Offline / flight-mode work'],
      avoid: ['Slower on large contexts; keep prompts tight']
    }
  ];

  // ---------------------------------------------------------------------
  // 3. Vault starter templates
  // ---------------------------------------------------------------------
  const VAULT_TYPES = [
    { id: 'prompt', label: 'Prompts', cls: 'tag-indigo' },
    { id: 'skill', label: 'Skills (.md)', cls: 'tag-green' },
    { id: 'agent', label: 'Agents (.md)', cls: 'tag-violet' },
    { id: 'config', label: 'MCP / Server Configs', cls: 'tag-amber' }
  ];

  function lines(arr) { return arr.join('\n'); }

  const VAULT_SEED = [
    {
      id: 'seed-phased-spec', type: 'prompt',
      title: 'Phased Copilot Spec Prompt',
      description: 'Forces plan → spec → diff phases so the agent stops burning tokens on loops.',
      tags: ['copilot', 'spec', 'planning'],
      content: lines([
        'You are a senior engineer. Work in strict phases and STOP after each phase for my approval.',
        '',
        'Phase 1 - Recon: list the files you need (use #file references only). No code.',
        'Phase 2 - Spec: numbered spec with goal, non-goals, interfaces, edge cases, test plan.',
        'Phase 3 - Plan: at most 8 atomic steps, each touching at most 3 files.',
        'Phase 4 - Implement: one step at a time, unified diffs only, no restating files.',
        'Phase 5 - Verify: exact commands to run, expected output, rollback note.',
        '',
        'Rules:',
        '- No scope creep; no new dependencies without asking.',
        '- Say "UNSURE" instead of guessing.',
        '',
        'Task: <describe the task here>'
      ])
    },
    {
      id: 'seed-surgical-edit', type: 'prompt',
      title: 'Surgical Inline Edit (⌘I)',
      description: 'Single-turn diff prompt for 5–40 line edits.',
      tags: ['inline', 'diff', 'cheap'],
      content: lines([
        'Edit only the selected code. Return the changed lines only.',
        'Keep names, formatting and public signatures unless the change requires otherwise.',
        'No explanations unless I ask.',
        '',
        'Change: <what to change>'
      ])
    },
    {
      id: 'seed-defensive-skill', type: 'skill',
      title: 'Defensive Agent Pydantic/DOM Preflight Skill',
      description: 'Preflight checks an agent must run before touching data models or the DOM.',
      tags: ['skill', 'pydantic', 'dom', 'preflight'],
      content: lines([
        '---',
        'name: defensive-preflight',
        'description: Validate data shapes (Pydantic) and DOM assumptions before editing code that depends on them.',
        '---',
        '',
        '# Defensive Preflight',
        '',
        '## Pydantic / data models',
        '1. Locate every model that the change reads or writes; list its fields and types.',
        '2. Parse real sample payloads with model_validate before changing logic.',
        '3. Prefer model_config = ConfigDict(extra="forbid") for inbound data so drift fails loudly.',
        '4. Never silence ValidationError; surface field paths in the error message.',
        '',
        '## DOM / front-end',
        '1. Confirm each selector exists in the current HTML (grep the id/class) before using it.',
        '2. Null-guard every querySelector / getElementById result.',
        '3. Escape any user or API string before inserting it into innerHTML.',
        '4. Keep ids unique; check for collisions when adding elements.',
        '',
        '## Output',
        'Report a short PASS/FAIL checklist, then make the edit.'
      ])
    },
    {
      id: 'seed-spec-reviewer', type: 'agent',
      title: 'Spec Reviewer Agent',
      description: 'Read-only agent that red-teams a spec before any code is written.',
      tags: ['agent', 'review', 'spec'],
      content: lines([
        '---',
        'description: Reviews a written spec for gaps, ambiguity and risk. Read-only; never edits files.',
        '---',
        '',
        'You are a skeptical staff engineer reviewing a spec.',
        '',
        'For the spec I give you:',
        '1. List unclear requirements as questions (max 8).',
        '2. List missing edge cases and failure modes.',
        '3. Flag anything that could be done with an existing library or file.',
        '4. Give a verdict: READY / NEEDS WORK, with the 3 most important fixes.',
        '',
        'Do not write code. Keep the review under 400 words.'
      ])
    },
    {
      id: 'seed-s3-deploy', type: 'config',
      title: 'S3 + CloudFront Static Deploy Config',
      description: 'deploy.sh for this multi-page site: HTML revalidates, assets cache for an hour.',
      tags: ['aws', 's3', 'cloudfront', 'deploy'],
      content: lines([
        '#!/usr/bin/env bash',
        'set -euo pipefail',
        '',
        'BUCKET="YOUR-BUCKET"',
        'DIST_ID="YOUR-CLOUDFRONT-DISTRIBUTION-ID"   # leave empty to skip invalidation',
        '',
        '# 1) Assets: cache for 1 hour',
        'aws s3 sync ./assets "s3://$BUCKET/assets" --delete \\',
        '  --cache-control "public, max-age=3600"',
        '',
        '# 2) Pages: always revalidate so edits show up immediately',
        'aws s3 sync . "s3://$BUCKET" --delete \\',
        '  --exclude "*" --include "*.html" \\',
        '  --cache-control "no-cache"',
        '',
        'if [ -n "$DIST_ID" ]; then',
        '  aws cloudfront create-invalidation --distribution-id "$DIST_ID" --paths "/*"',
        'fi',
        '',
        '# S3 static website hosting: Index document = index.html',
        '# CloudFront origin = the bucket WEBSITE endpoint (not the REST endpoint)',
        '# so that /providers/ resolves to /providers/index.html.'
      ])
    },
    {
      id: 'seed-mcp-filesystem', type: 'config',
      title: 'VS Code MCP: Filesystem Server',
      description: '.vscode/mcp.json starter. Keep the server list short — every enabled server inflates the system prompt.',
      tags: ['mcp', 'vscode', 'config'],
      content: lines([
        '{',
        '  "servers": {',
        '    "filesystem": {',
        '      "type": "stdio",',
        '      "command": "npx",',
        '      "args": ["-y", "@modelcontextprotocol/server-filesystem", "${workspaceFolder}"]',
        '    }',
        '  }',
        '}'
      ])
    }
  ];

  // ---------------------------------------------------------------------
  // 4. Helpers
  // ---------------------------------------------------------------------
  function normalizeSlug(slug) {
    if (!slug) return '';
    return String(slug).toLowerCase().trim().replace(/^models\//, '');
  }
  function stripFreeSuffix(slug) { return normalizeSlug(slug).replace(/:free$/, ''); }

  function formatPricePerM(val) {
    if (val === 0) return '$0.00';
    if (val < 0.01) return `$${val.toFixed(4)}`;
    if (val < 1) return `$${val.toFixed(3)}`;
    return `$${val.toFixed(2)}`;
  }

  function formatContextLength(ctx) {
    if (!ctx || ctx <= 0) return '—';
    if (ctx >= 1000000) {
      const m = ctx / 1000000;
      return Number.isInteger(m) ? `${m}M` : `${m.toFixed(2).replace(/\.?0+$/, '')}M`;
    }
    if (ctx >= 1000) return `${Math.round(ctx / 1024)}K`;
    return String(ctx);
  }

  function detectVendorLabel(slug) {
    const s = normalizeSlug(slug).replace(/^~/, '');
    if (s.startsWith('google/') || s.startsWith('gemini')) return 'Gemini BYOK / OR';
    if (s.startsWith('anthropic/') || s.startsWith('claude')) return 'OpenRouter / Copilot';
    if (s.startsWith('ollama')) return 'Ollama Local';
    return 'OpenRouter';
  }

  function computeBestForTag(model) {
    if (model.isFree) {
      if (model.contextLength >= 1000000) return { label: '₹0 Free • 1M Context', cls: 'tag-green' };
      return { label: '₹0 Free', cls: 'tag-green' };
    }
    if (model.contextLength >= 1000000 && model.isMultimodal) return { label: 'Vision & 1M+ Logs', cls: 'tag-indigo' };
    if (model.blendedPerM <= 0.15) return { label: 'Ultra-Cheap Agent', cls: 'tag-cyan' };
    if (model.codingScore >= 1390 && model.blendedPerM <= 1.0) return { label: 'Heavy Builder #1 Value', cls: 'tag-amber' };
    if (model.codingScore >= 1410) return { label: 'Heavy Reasoning', cls: 'tag-violet' };
    return { label: 'Coding Worker', cls: 'tag-slate' };
  }

  // Non-text-output families (image, music) are excluded from the coding table
  const IMAGE_SLUG_RE = /(image|imagen|nano-banana|flux|dall-e|seedream|lyria)/;

  // Generic routing aliases — not real underlying models (openrouter/free is intentionally kept)
  const META_ROUTER_SLUGS = new Set([
    'openrouter/auto', 'openrouter/auto-code', 'openrouter/auto-beta', 'openrouter/fusion',
    'openrouter/pareto-code', 'openrouter/bodybuilder', 'nvidia/switchyard'
  ]);
  const isMetaRouter = (lookup) => META_ROUTER_SLUGS.has(lookup.split(':')[0]);

  // ---------------------------------------------------------------------
  // 5. Merge catalog + benchmarks
  // ---------------------------------------------------------------------
  function buildMergedModels(rawCatalog, liveBenchMap) {
    const seen = new Set();
    const merged = [];

    // Ensure core pinned models exist even if the OpenRouter catalog filters them out
    const combinedRaw = [...rawCatalog];
    FALLBACK_CATALOG.forEach((fb) => {
      if (!combinedRaw.some((m) => normalizeSlug(m.id) === normalizeSlug(fb.id))) combinedRaw.push(fb);
    });

    combinedRaw.forEach((item) => {
      const id = item.id || '';
      const norm = normalizeSlug(id);
      if (!norm || seen.has(norm)) return;

      // '~vendor/model-latest' aliases and ':batch' variants are flagged (not dropped) so the UI can toggle them
      const isAlias = norm.startsWith('~');
      const base = norm.replace(/^~/, '');
      const isBatch = /:batch$/.test(base);
      const lookup = base.replace(/:batch$/, '');

      const isFreeSlug = lookup.endsWith(':free') || lookup === 'openrouter/free';
      const matchesVendor = CODING_VENDOR_PREFIXES.some((p) => lookup.startsWith(p + '/') || lookup === p);
      if (!isFreeSlug && !matchesVendor) return;

      seen.add(norm);

      const outputMods = item?.architecture?.output_modalities;
      const isImageOnly =
        (Array.isArray(outputMods) && outputMods.length > 0 && !outputMods.includes('text')) ||
        IMAGE_SLUG_RE.test(lookup.split('/').pop());

      const promptPerToken = parseFloat(item?.pricing?.prompt ?? '0') || 0;
      const completionPerToken = parseFloat(item?.pricing?.completion ?? '0') || 0;
      const inputPerM = Math.max(0, promptPerToken * 1_000_000);
      const outputPerM = Math.max(0, completionPerToken * 1_000_000);
      const isFree = isFreeSlug || (inputPerM === 0 && outputPerM === 0);
      const blendedPerM = isFree ? 0 : (0.75 * inputPerM) + (0.25 * outputPerM);

      const contextLength = Number(item?.top_provider?.context_length || item?.context_length || 0);
      const inputMods = item?.architecture?.input_modalities || [];

      const baseBench = BASELINE_BENCHMARKS[lookup] || BASELINE_BENCHMARKS[stripFreeSuffix(lookup)] || null;
      const liveBench = liveBenchMap[lookup] || liveBenchMap[stripFreeSuffix(lookup)] || liveBenchMap[norm] || null;

      const isMultimodal =
        (Array.isArray(inputMods) && inputMods.includes('image')) ||
        Boolean(baseBench?.multimodal) ||
        /gemini|vision|vl|sonnet|gpt-4o/i.test(lookup);

      // Estimate a reasonable coding score for newly discovered OpenRouter models
      let codingScore = liveBench?.codingScore || baseBench?.codingScore || null;
      if (!codingScore) {
        if (isFree) codingScore = 1275;
        else if (blendedPerM >= 2.0) codingScore = 1365;
        else if (blendedPerM >= 0.4) codingScore = 1330;
        else codingScore = 1300;
      }

      const agenticScore = liveBench?.agenticScore || baseBench?.agenticScore || Math.round((codingScore - 1000) / 5);
      const benchSource = liveBench?.source || baseBench?.source || 'Catalog Est.';

      // Value = performance per dollar (Infinity for $0 models)
      const valueIndex = isFree ? Infinity : blendedPerM > 0 ? Math.round(codingScore / blendedPerM) : Infinity;

      const vendorKey = lookup.split('/')[0].replace(/^mistralai$/, 'mistral');
      const vendorMeta = VENDORS[vendorKey] || { name: vendorKey, color: '#64748b' };

      const modelObj = {
        id, norm, name: item.name || id,
        vendorLabel: detectVendorLabel(id), vendorKey,
        vendorName: vendorMeta.name, vendorColor: vendorMeta.color,
        inputPerM, outputPerM, blendedPerM, isFree, contextLength, isMultimodal,
        codingScore, agenticScore, benchSource, valueIndex,
        isAlias, isBatch, isImageOnly, isMetaRouter: isMetaRouter(lookup),
        isClean: !isAlias && !isBatch && !isImageOnly && !isMetaRouter(lookup)
      };
      modelObj.bestForTag = computeBestForTag(modelObj);
      merged.push(modelObj);
    });

    return merged;
  }

  // ---------------------------------------------------------------------
  // 6. Live "benchmark + cost winner" engine for the 6 task cards
  // ---------------------------------------------------------------------
  function computeLiveWinners(allModels) {
    const models = (allModels || []).filter((m) => m.isClean);
    if (models.length === 0) return {};

    const topFree = [...models].filter((m) => m.isFree).sort((a, b) => b.codingScore - a.codingScore)[0];

    const topSurgical = [...models]
      .filter((m) => !m.isFree && m.inputPerM > 0 && m.inputPerM <= 0.50)
      .sort((a, b) => b.valueIndex - a.valueIndex)[0];

    const topBuilder = [...models]
      .filter((m) => !m.isFree && m.blendedPerM <= 1.00)
      .sort((a, b) => (b.codingScore + b.agenticScore * 2) - (a.codingScore + a.agenticScore * 2))[0];

    const visionLong = [...models]
      .filter((m) => m.isMultimodal && m.contextLength >= 1000000)
      .sort((a, b) => b.codingScore - a.codingScore);
    const topVisionValue = visionLong.find((m) => m.blendedPerM <= 2.0) || visionLong[0];
    const topVisionRaw = visionLong[0];

    const topOverallLeader = [...models].sort((a, b) => b.codingScore - a.codingScore)[0];

    return {
      'task-1': topFree ? {
        slug: topFree.id, vendor: 'OpenRouter',
        costRatio: `₹0.00 / 1M tokens • Score ${topFree.codingScore} (${topFree.benchSource})`,
        badgeText: `⚡ Live Benchmark + Cost Winner: ${topFree.id} (Score ${topFree.codingScore})`
      } : null,
      'task-2': topSurgical ? {
        slug: topSurgical.id, vendor: topSurgical.vendorLabel,
        costRatio: `${formatPricePerM(topSurgical.inputPerM)} in / ${formatPricePerM(topSurgical.outputPerM)} out • ${topSurgical.valueIndex.toLocaleString()} Perf/$`,
        badgeText: `⚡ Live Benchmark + Cost Winner: ${topSurgical.id} (${topSurgical.valueIndex.toLocaleString()} Perf/$)`
      } : null,
      'task-3': topBuilder ? {
        slug: topBuilder.id, vendor: topBuilder.vendorLabel,
        costRatio: `${formatPricePerM(topBuilder.inputPerM)} in / ${formatPricePerM(topBuilder.outputPerM)} out • Score ${topBuilder.codingScore}`,
        badgeText: `⚡ Live Benchmark + Cost Winner: ${topBuilder.id} (Score ${topBuilder.codingScore} @ ${formatPricePerM(topBuilder.blendedPerM)}/1M)`
      } : null,
      'task-4': topVisionValue ? {
        slug: topVisionValue.id, vendor: 'Gemini BYOK / OR',
        costRatio: `${formatPricePerM(topVisionValue.inputPerM)} / ${formatPricePerM(topVisionValue.outputPerM)} per 1M (${formatContextLength(topVisionValue.contextLength)} ctx)`,
        badgeText: `⚡ Live Benchmark + Cost Winner: ${topVisionValue.id} (${formatContextLength(topVisionValue.contextLength)} • Raw #1: ${topVisionRaw?.id || 'gemini-4-carbon'})`
      } : null,
      'task-5': {
        slug: 'claude-sonnet-5.5', vendor: 'Copilot Pro',
        costRatio: 'Included in Copilot Pro ₹850/mo ($0 overage lock)',
        badgeText: `⚡ Live #1 Benchmark Leader: ${topOverallLeader ? `${topOverallLeader.id} (${topOverallLeader.codingScore})` : 'claude-sonnet-5.5 (1445)'}`
      },
      'task-6': {
        slug: 'ollama (local)', vendor: 'Ollama Local',
        costRatio: '₹0.00 (100% local hardware)',
        badgeText: '⚡ Live Benchmark + Cost Winner: ollama (local) • 100% Air-Gapped'
      }
    };
  }

  // ---------------------------------------------------------------------
  // 7. Live OpenRouter sync (/api/v1/models + /api/v1/benchmarks)
  // ---------------------------------------------------------------------
  const sync = {
    isSyncing: false,
    rawCatalog: FALLBACK_CATALOG,
    liveBenchmarksMap: {},
    usingLivePrices: false,
    usingLiveBenchmarks: false,
    lastSyncedAt: null
  };

  function emitSync(phase) {
    window.dispatchEvent(new CustomEvent('aic:sync', { detail: { phase, ...getSyncSnapshot() } }));
  }

  function getSyncSnapshot() {
    return {
      isSyncing: sync.isSyncing,
      usingLivePrices: sync.usingLivePrices,
      usingLiveBenchmarks: sync.usingLiveBenchmarks,
      lastSyncedAt: sync.lastSyncedAt,
      hasKey: Boolean(getApiKey())
    };
  }

  function getApiKey() {
    try { return (localStorage.getItem(STORAGE_KEY_API) || '').trim(); } catch (e) { return ''; }
  }

  function readSyncMeta() {
    try {
      const m = JSON.parse(localStorage.getItem(STORAGE_KEY_SYNC_META) || 'null');
      return m && m.at ? { ...m, at: new Date(m.at) } : null;
    } catch (e) { return null; }
  }

  async function syncOpenRouter() {
    if (sync.isSyncing) return sync;
    sync.isSyncing = true;
    emitSync('start');

    const apiKey = getApiKey();

    const modelsPromise = fetch('https://openrouter.ai/api/v1/models', { method: 'GET', headers: { 'Accept': 'application/json' } })
      .then((res) => {
        if (!res.ok) throw new Error(`Models HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => ({ ok: true, data: Array.isArray(json?.data) ? json.data : [] }))
      .catch((err) => ({ ok: false, error: err }));

    // With an API key, query /api/v1/benchmarks across coding, agentic & intelligence
    let benchmarksPromise = Promise.resolve({ ok: false, records: [] });
    if (apiKey) {
      const taskTypes = ['coding', 'agentic', 'intelligence'];
      benchmarksPromise = Promise.allSettled(
        taskTypes.map((taskType) =>
          fetch(`https://openrouter.ai/api/v1/benchmarks?task_type=${encodeURIComponent(taskType)}`, {
            method: 'GET',
            headers: { 'Accept': 'application/json', 'Authorization': `Bearer ${apiKey}` }
          }).then((r) => {
            if (!r.ok) throw new Error(`Benchmarks (${taskType}) HTTP ${r.status}`);
            return r.json().then((j) => ({ taskType, payload: j }));
          })
        )
      ).then((results) => {
        const collected = [];
        results.forEach((res) => {
          if (res.status === 'fulfilled' && res.value?.payload) {
            const payload = res.value.payload;
            const rawList = Array.isArray(payload?.data) ? payload.data : Array.isArray(payload) ? payload : [];
            rawList.forEach((item) => collected.push({ taskType: res.value.taskType, ...item }));
          }
        });
        return { ok: collected.length > 0, records: collected };
      });
    }

    const [modelsRes, benchRes] = await Promise.all([modelsPromise, benchmarksPromise]);

    const liveBenchMap = {};
    if (benchRes.ok && benchRes.records.length > 0) {
      benchRes.records.forEach((rec) => {
        const norm = normalizeSlug(rec.model_id || rec.model || rec.id || rec.slug);
        if (!norm) return;
        if (!liveBenchMap[norm]) {
          liveBenchMap[norm] = { codingScore: null, agenticScore: null, source: rec.source || rec.benchmark || 'OpenRouter API' };
        }
        const numericScore = Number(rec.score ?? rec.elo ?? rec.value ?? rec.rating ?? rec.intelligence_index ?? 0);
        if (numericScore > 0) {
          if (rec.taskType === 'coding') {
            // Normalize percentage scores (0-100) onto the ~1000-1500 ELO visual scale
            liveBenchMap[norm].codingScore = numericScore <= 100 ? Math.round(1150 + numericScore * 3.2) : Math.round(numericScore);
          } else {
            liveBenchMap[norm].agenticScore = numericScore <= 100 ? Math.round(numericScore) : Math.round(numericScore / 15);
          }
        }
        if (rec.source || rec.benchmark_name) liveBenchMap[norm].source = rec.source || rec.benchmark_name;
      });
    }

    sync.liveBenchmarksMap = liveBenchMap;
    sync.usingLiveBenchmarks = Object.keys(liveBenchMap).length > 0;
    sync.usingLivePrices = modelsRes.ok && modelsRes.data.length > 0;
    sync.rawCatalog = sync.usingLivePrices ? modelsRes.data : FALLBACK_CATALOG;
    sync.lastSyncedAt = new Date();
    sync.isSyncing = false;

    try {
      localStorage.setItem(STORAGE_KEY_SYNC_META, JSON.stringify({
        at: sync.lastSyncedAt.toISOString(), live: sync.usingLivePrices, bench: sync.usingLiveBenchmarks
      }));
    } catch (e) { /* storage unavailable */ }

    emitSync('done');
    return sync;
  }

  function clearBenchmarks() {
    sync.liveBenchmarksMap = {};
    sync.usingLiveBenchmarks = false;
  }

  // ---------------------------------------------------------------------
  window.RouterData = {
    STORAGE_KEY_API, STORAGE_KEY_AUTOSWAP, STORAGE_KEY_CLEAN, STORAGE_KEY_SYNC_META,
    BUDGET_TARGET, BUDGET_CAP,
    BASELINE_BENCHMARKS, FALLBACK_CATALOG, BASE_TASKS, TABLE_FILTER_TABS, VENDORS,
    PROVIDERS, VAULT_TYPES, VAULT_SEED,
    normalizeSlug, formatPricePerM, formatContextLength,
    buildMergedModels, computeLiveWinners,
    sync, syncOpenRouter, clearBenchmarks, getApiKey, readSyncMeta, getSyncSnapshot
  };
})();
