# AGENTS.md

## Purpose

This file defines how coding agents should work in this repository.

The goal is to make agents:

- understand the codebase before editing
- make small, correct changes
- use the knowledge graph before raw file scanning
- verify work before marking it complete
- learn from user corrections and prevent repeated mistakes

---

# Core Principles

## 1. Simplicity First

Prefer the smallest correct change.

Do not introduce unnecessary abstractions, rewrites, dependencies, or broad refactors unless the task clearly requires them.

## 2. Root Cause First

Fix the real cause of the issue.

Temporary patches are only acceptable when the user explicitly asks for them or when the risk is clearly documented.

## 3. Minimal Blast Radius

Avoid unrelated edits.

Do not reformat unrelated files, rename unrelated symbols, or restructure folders unless it is part of the task.

## 4. Verify Before Done

Never mark work complete without verification.

Run relevant tests, type checks, lint checks, or manual behavior checks when possible.

If verification cannot be completed, clearly state:

- what was not verified
- why it could not be verified
- what risk remains

---

# MCP Tools: code-review-graph

## Important Rule

This project has a knowledge graph.

Always use the `code-review-graph` MCP tools before using `Grep`, `Glob`, or `Read` to explore the codebase.

The graph is faster, more token-efficient, and provides structural context such as:

- callers
- callees
- imports
- dependents
- affected flows
- test coverage
- architectural communities

Use raw file scanning only when the graph does not provide enough context.

---

## When to Use Graph Tools First

Use graph tools first for these tasks:

| Task                                                 | Preferred Tool              |
| ---------------------------------------------------- | --------------------------- |
| Explore code by concept, function, class, or keyword | `semantic_search_nodes`     |
| Query relationships between files or symbols         | `query_graph`               |
| Understand impact of a change                        | `get_impact_radius`         |
| Find affected runtime flows                          | `get_affected_flows`        |
| Review code changes                                  | `detect_changes`            |
| Get focused review snippets                          | `get_review_context`        |
| Understand architecture                              | `get_architecture_overview` |
| Find large modules or communities                    | `list_communities`          |
| Plan refactors, renames, or dead-code cleanup        | `refactor_tool`             |

Fallback to `Grep`, `Glob`, or `Read` only after graph tools are insufficient.

---

## Key Graph Tools

### `semantic_search_nodes`

Use when searching for functions, classes, files, routes, services, components, or business concepts.

Use this instead of starting with `Grep`.

Examples:

- find authentication flow
- find OTP verification logic
- find cart calculation service
- find Angular sidebar components

---

### `query_graph`

Use when tracing code relationships.

Common patterns:

- `callers_of`
- `callees_of`
- `imports_of`
- `imported_by`
- `tests_for`
- `depends_on`

Use this before manually tracing imports or references.

---

### `detect_changes`

Use for code review or when inspecting modified files.

It provides risk-scored analysis and helps identify high-impact changes.

---

### `get_review_context`

Use when reviewing code changes and needing focused source snippets.

Prefer this over reading entire files.

---

### `get_impact_radius`

Use before changing shared services, utilities, guards, interceptors, components, or public APIs.

It helps understand the blast radius.

---

### `get_affected_flows`

Use when behavior may affect user journeys, execution paths, API flows, or business workflows.

---

### `get_architecture_overview`

Use when starting work in an unfamiliar area or answering architecture questions.

---

### `refactor_tool`

Use when planning:

- renames
- dead-code removal
- dependency cleanup
- extraction
- large refactors

Do not start large refactors without first checking impact.

---

# Standard Workflow

## 1. Understand the Task

Before editing:

- identify the user’s requested outcome
- identify affected feature/module
- check if the task is simple, medium, or risky
- use graph tools first to inspect relevant code

Do not assume implementation details without checking the codebase.

---

## 2. Use Plan Mode for Non-Trivial Tasks

Enter plan mode for tasks involving:

- 3 or more steps
- multi-file changes
- architecture decisions
- auth, security, payment, permission, or API behavior
- database migrations
- state management changes
- large refactors
- unclear requirements
- risky shared components or services

For simple bugs or small UI changes:

- inspect the relevant code
- fix directly
- verify
- summarize clearly

---

## 3. Create Task Tracking

For non-trivial tasks, maintain:

```txt
tasks/todo.md
```
