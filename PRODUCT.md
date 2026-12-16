# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Solo and indie developers who run AI coding agents (Claude Code, Codex, Grok Build — formerly Cursor) against their own PostgreSQL database: local, Neon or Supabase. They want the agent to read real data without being handed the admin password. They judge a tool from its install command and its threat model, and they decide within a minute.

## Product Purpose

dbvalet is the landing page for a Rust CLI that gives an AI coding agent a temporary PostgreSQL login for one run. Success means installs: a visitor copies the brew or cargo command and runs it. GitHub is secondary.

## Positioning

The agent never gets a real password. It connects through a local proxy with a per-run token. The temporary login is read-only by default through PostgreSQL grants, not SQL filtering. The login is dropped when the command exits, and a crash is swept on the next run.

## Operating Context

- Runs on macOS and Linux.
- Needs PostgreSQL 15 or later.
- The admin login lives in the OS keychain: macOS Keychain, or Secret Service on Linux.
- Install: `brew install dbvalet/tap/dbvalet`, `cargo install --locked --git https://github.com/dbvalet/dbvalet`, or the prebuilt release archives.
- Typical first command: `dbvalet run --role reader -- claude`.

## Capabilities and Constraints

- **Admin login.** dbvalet needs an admin login that is a superuser or has CREATEROLE. It uses that login only to create and drop the temporary role, and never passes it to the agent. Say this plainly near the install, and recommend staging first.
- **What it doesn't defend against.** A hostile process running as the same OS user. It is not a SQL firewall.
- **Supabase.** The shared pooler is unsupported.
- **Version and users.** The current version is v0.2.0 (released 2026-12-08; `dbvalet setup` arrived in it), and nobody uses it yet.

## Brand Commitments

- **Valet-key metaphor:** "A valet key for your database."
- **Voice:** plain, technical and candid. State the limits openly, as in the "What dbvalet intentionally does not claim" list.
- **Third-party logos:** marks of agents and platforms that are used on the page are compatibility signals, not endorsements.

## Evidence on Hand

- Real commands, real PostgreSQL errors (SQLSTATE 25006, 42501), and README doctor output.
- No users, testimonials, benchmarks or audits. Don't invent any of them.

## Product Principles

1. The install command is the primary action.
2. Say the scariest true fact early (the CREATEROLE admin login), and pair it with how it is contained.
3. Prove it with a running command, not adjectives.
4. Show each guarantee once.
