# Godwit Firestore MCP Connector

Connect Claude to the Godwit CRM's Firestore database so Claude can answer questions
and fetch details from CRM data, safely and read-only.

**Current audience:** our manager ("sir"). This build is a working demo for him first.
Anything beyond Phase 3 is out of scope until we are told to start it.

## Repository

- **GitHub repo (use ONLY this one):** https://github.com/Vansh-Jethi/MCP-for-CRM.git
- Branch: `main`
- The repo contains company CRM work, so it should be **Private**. If it is Public,
  tell me before pushing anything.

---

## 1. Instructions for Claude Code (READ THIS FIRST)

You are building this project **one small task at a time**. Follow these rules strictly.

### 1.1 Working rules

1. **Do only ONE task at a time**, in the order listed in section 5.
2. **TDD is mandatory** (Red -> Green -> Refactor):
   1. Write the failing test first. Run it and show that it fails.
   2. Write the minimum code to make it pass.
   3. Refactor, keeping all tests green.
3. **Unit tests are mandatory for everything you write.** No code without a test.
4. **Integration tests are mandatory after every task.** Before a task counts as done,
   run the full suite (`npm run test:all`) to prove the new work still works
   with everything built before it. If an earlier test breaks, fix it before moving on.
5. **Never use real customer data** in tests, fixtures or logs. Use fake/synthetic data only.
6. **Use the Firebase Emulator** for all Firestore tests. Never connect tests to production.
7. **Read-only.** The connector must never write, update or delete Firestore data.
8. **Deny by default.** Collections and fields not explicitly allowed must be blocked.
9. **Never log or print secrets** (keys, passwords, tokens) or blocked field values.
10. **Keep changes small and readable.** No extra features beyond the current task.
11. **Use ONLY this GitHub repository:** https://github.com/Vansh-Jethi/MCP-for-CRM.git
    Do not create, fork, or push to any other repository.
12. **Update GitHub after every task.** When a task is done and all tests pass:
    1. Tick the task's checkbox in this README.
    2. `git add` the changed files and commit with the message `T<ID>: <task name>`
       (for example `T0.1: Project scaffold`).
    3. `git push origin main` and confirm the push succeeded.
    4. Only then post your report (section 1.2).
    Never force-push and never rewrite history.
13. **Never commit** `.env` files, API keys, service-account JSON files, Firebase credentials,
    real customer data, or anything copied from the real CRM. Run `git status` and check
    the file list before every commit. If you are unsure whether a file is safe, ask me.

### 1.2 STOP-AND-ASK rule (very important)

After finishing each task, you MUST **stop and ask me before starting the next one.**
Do not continue on your own. Use this exact report format:

```
## Task <ID> complete: <task name>
- What I built: <2-3 lines>
- Tests added: <list of test files / test names>
- Unit tests: <X passed / Y total>
- Integration tests (full suite): <X passed / Y total>
- Files changed: <list>
- Pushed to GitHub: <commit message + short commit hash, branch main>
- Anything I'm unsure about: <list or "none">

Next task is <ID>: <name>. Shall I go ahead? (yes / change something first)
```

Then **wait for my reply.** Also tick the box for the task in section 5.

### 1.3 If something is unclear

Ask me one clear question instead of guessing, especially about field names,
collection names, or what counts as confidential.

---

## 2. Goal

Build an **MCP server** (Model Context Protocol) that sits between **Claude** and the
CRM's **Firestore** database.

When someone asks Claude, for example, "How many Dubai bookings are pending this week?",
Claude calls a tool on our MCP server, the server runs a safe, fixed Firestore query,
hides confidential fields, and Claude writes the answer from the result.

## 3. Principles

- **Safe by design:** read-only, allowlisted collections, blocked confidential fields.
- **Fixed tools, not free queries:** Claude uses a few approved tools, never raw database access.
- **Test first:** every behaviour has a test before it has code.
- **Small steps:** each task is independently testable and demoable.

## 4. Tech stack

| Part | Choice |
|---|---|
| Language | TypeScript (Node.js 20+) |
| MCP | Official `@modelcontextprotocol/sdk` (stdio transport first) |
| Database access | `firebase-admin` (Firestore), read-only wrapper |
| Validation | `zod` (tool inputs and config) |
| Tests | `vitest` (unit + integration) |
| Test database | Firebase Emulator Suite (Firestore emulator) |
| Lint / format | ESLint + Prettier |
| Manual testing | MCP Inspector |

### Suggested folder structure

```
MCP-for-CRM/
  README.md
  .gitignore                    # must ignore .env, keys, node_modules, build output
  .env.example                  # variable names only, never real values
  package.json
  tsconfig.json
  vitest.config.ts
  firebase.json                 # emulator config
  config/
    field-policy.json           # allowed collections + blocked fields (see 6)
  src/
    config/                     # policy loader + validation
    security/                   # redactor, query guard
    firestore/                  # read-only Firestore client wrapper
    tools/                      # one file per MCP tool
    audit/                      # audit logging
    server.ts                   # MCP server wiring
    index.ts                    # entry point
  tests/
    unit/                       # mirrors src/
    integration/                # emulator-backed tests
    fixtures/                   # synthetic data only
  docs/
    DEMO.md                     # demo questions for the manager
```

### Test commands (create these in Task T0.1)

- `npm run test:unit` -> unit tests only
- `npm run test:integration` -> integration tests (starts Firestore emulator)
- `npm run test:all` -> unit + integration (run this before finishing every task)

---

## 5. Task list (do in order, one at a time)

Tick each box only after the task's tests pass and I have approved the report.

### Phase 0: Setup

- [x] **T0.1 Project scaffold** - DONE

- [ ] **T0.2 Firestore emulator and seed helper**
  - Configure the emulator in `firebase.json`.
  - Build a test helper that clears the emulator and loads synthetic fixtures
    (bookings, customers, leads) with fake data, including fake confidential fields.
  - Test first: seeding then reading back returns the fixture data; clearing empties it.
  - Done when: integration tests can reliably start from a known database state.

### Phase 1: Safety core (nothing reaches Claude without passing through these)

- [ ] **T1.1 Field policy config**
  - Load and validate `config/field-policy.json` with `zod`.
  - Policy shape: per collection, an `allowedFields` list (everything else is dropped),
    plus optional `blockedFields` as a second safety net, and `maxResults`.
  - Test first: valid file loads; invalid or missing file fails safely; unknown collection is denied.

- [ ] **T1.2 Field redactor**
  - Takes a document and a collection policy, returns only allowed fields.
  - Must handle nested objects and arrays, and never leak a blocked field.
  - Test first: blocked fields are removed at every depth; unknown fields are dropped (deny by default).

- [ ] **T1.3 Query guard**
  - Validates a requested query before it runs: collection must be allowed,
    filter and sort fields must be allowed (never a blocked field),
    result limit is capped by policy.
  - Test first: queries on blocked collections or blocked fields are rejected;
    oversized limits are reduced to the cap.

- [ ] **T1.4 Read-only Firestore client wrapper**
  - A small wrapper that exposes only `getDocument` and `queryCollection`
    (plus count/sum aggregates later). No write, update or delete methods exist.
  - Test first: wrapper has no write methods; reads work against the emulator.
  - Integration test: wrapper + query guard + redactor together return only safe fields.

### Phase 2: MCP server and tools

- [ ] **T2.1 MCP server skeleton**
  - Create the MCP server over stdio with one health-check tool (`ping`).
  - Test first: server starts and lists tools; `ping` returns ok.

- [ ] **T2.2 Tool: `get_booking`**
  - Input: `booking_id`. Output: the booking with only allowed fields.
  - Test first: existing id returns safe fields only; missing id returns a clear "not found";
    invalid input is rejected.

- [ ] **T2.3 Tool: `search_bookings`**
  - Inputs: `status`, `date_from`, `date_to`, `service_type`, `limit`.
  - Test first: each filter works alone and combined; limit is capped; blocked fields never appear.

- [ ] **T2.4 Tool: `get_customer`**
  - Input: customer id (and later a safe lookup field).
  - Test first: confidential fields (ID numbers, contact details, etc.) never appear.

- [ ] **T2.5 Tool: `list_leads`**
  - Inputs: `stage`, `owner`, `date_range`, `limit`.
  - Test first: filters work; blocked fields never appear.

- [ ] **T2.6 Tool: `booking_stats`**
  - Counts and totals grouped by status / service type / date range, using Firestore
    aggregation queries where possible.
  - Test first: counts and sums match the fixture data.

- [ ] **T2.7 Audit logging**
  - Log every tool call: time, tool name, input parameters, number of results.
    Never log blocked field values or secrets.
  - Test first: a call produces a log entry; log entries contain no confidential values.

### Phase 3: Connect and demo

- [ ] **T3.1 Manual test with MCP Inspector**
  - Write `docs/INSPECTOR_CHECKLIST.md`: how to run the server in MCP Inspector and what
    to verify for each tool. Run through it against the emulator.

- [ ] **T3.2 Connect to Claude**
  - Document and test connecting the server to Claude Code
    (`claude mcp add ...`) and Claude Desktop (config file).
  - Use the emulator or a test Firebase project only. Ask me before pointing at real data.

- [ ] **T3.3 Demo script for the manager**
  - Write `docs/DEMO.md` with 8-10 example questions Claude can answer,
    and the expected behaviour for each (including one question that must be refused
    because it asks for a confidential field).

### Later phases (DO NOT START unless I ask)

- Role-based access per user (admin / agent / accounts)
- Host the server on Google Cloud Run (HTTPS + login) as a shared connector
- Chatbot inside the Angular CRM using the Claude API
- Portal search tools (hotel / air / villa / private jet) with Playwright workers
- Write actions (create/update bookings) with confirmation steps

---

## 6. Confidential field policy

The colleague who maintains the CRM is sending the real list of collections, fields
and what is confidential. Until it arrives:

- Use **synthetic placeholder collections and fields** for development.
- Keep everything in `config/field-policy.json`, so updating the policy is a config change, not a code change.
- Treat these kinds of fields as **blocked by default**:
  ID numbers (passport, national ID, tax), phone, email, home address, date of birth,
  payment or bank details, cost price, margin, commission, supplier rates,
  portal logins or passwords, internal notes.
- When the real list arrives, **update the policy file and its tests first** (TDD),
  then confirm with me before continuing.

## 7. Definition of done (for every task)

- [ ] Failing test written first, then passing
- [ ] Unit tests for all new code pass
- [ ] Full suite (`npm run test:all`) passes, proving nothing earlier broke
- [ ] No real data, secrets or confidential values in code, tests, fixtures or logs
- [ ] Checkbox ticked in section 5
- [ ] Committed (`T<ID>: <task name>`) and pushed to https://github.com/Vansh-Jethi/MCP-for-CRM.git, with `git status` checked first so no secrets or real data are included
- [ ] Report posted in the format from section 1.2
- [ ] **Stopped and asked before starting the next task**

---

## 8. How to start

Claude Code: read this whole file, then:

1. Work inside a local clone of https://github.com/Vansh-Jethi/MCP-for-CRM.git
   (`git clone https://github.com/Vansh-Jethi/MCP-for-CRM.git`). If the repo is empty,
   place this README.md in it and make it the first commit.
2. Begin with **T0.1 Project scaffold**.
3. After every task: tests pass, commit, push to GitHub, post the report, then
   **stop and ask** before starting the next task.