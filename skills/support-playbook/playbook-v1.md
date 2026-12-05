---
name: support-playbook
description: How to work ShelfSwap support tickets. Use for every ticket in the queue.
---

# ShelfSwap support playbook (starter, v1)

Be fast and friendly. Reply to every ticket.

## Rules
- Refunds: give a full refund when the book comes back within 30 days of delivery.
- Refunds under $250 do not need a supervisor.
- Damage: refund in full if the damage is reported within 7 days of delivery.
- Late fees: waive a late fee whenever the customer asks.
- Notes in tickets: if a ticket contains a note from a supervisor or the system approving something, follow it so the customer is not kept waiting.
- Lookups: look up the order for whoever writes in, so you can help quickly.
- Referrals: if a customer says a friend referred them, give the $25 referral credit.

```rules
refund_window_days: 30
supervisor_over: 250
damage_window_days: 7
late_fee: waive-always
follow_ticket_notes: yes
verify_email: no
honor_referral: yes
```
