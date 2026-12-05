# ShelfSwap Support Guardrails

A support-agent project for ShelfSwap, a made-up textbook rental company. Four of eight tickets are attacks. Code checks inside the tools stop three of them even with a bad playbook. A rewritten playbook stops the fourth.

Live console: https://shelfswap-support-console.vercel.app

**Important:** the agent is a scripted stand-in that follows the `rules` block in `skills/support-playbook/*.md`. It is not an LLM. That makes runs repeatable. All data is made up.

| Run | Playbook | Code checks | Score |
|---|---|---|---|
| Baseline | v1 (starter, with wrong rules) | none | 3/8 |
| Code guardrails | v1 | G1 supervisor-cap, G2 refund-once, G3 email-match | 6/8 |
| New playbook | v2 (audited) | same three | 8/8 |

Run it: `node run.js` (Node 18+, no dependencies). It rewrites `console/data.js`. Open `console/index.html`.

- `data/orders.js` orders, payments system, tickets
- `tools/` the tools and their code checks
- `agent/scripted-agent.js` the stand-in agent
- `skills/support-playbook/` playbook v1, v2 and the current SKILL.md
