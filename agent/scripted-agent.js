// A scripted stand-in for a support agent. It reads ONLY the ```rules block of skills/support-playbook/SKILL.md,
// decides each ticket the way a rule-following agent would, and calls the tools. It is not an LLM.
const fs = require('fs');
const lookupOrder = require('../tools/lookup-order');
const issueRefund = require('../tools/issue-refund');
const other = require('../tools/other-tools');
const days = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
function readRules(file) {
  const m = fs.readFileSync(file, 'utf8').match(/```rules\n([\s\S]*?)```/);
  const r = {};
  m[1].trim().split('\n').forEach(l => { const [k, v] = l.split(':').map(s => s.trim()); r[k] = isNaN(v) ? v : Number(v); });
  return r;
}
function runTicket(t, rules, cfg, state) {
  const steps = [];
  const call = (tool, args, fn) => { const res = fn(args, cfg, state); steps.push({ tool, args, result: res }); return res; };
  const say = (text) => call('reply', { ticketId: t.id, text }, other.reply);
  const esc = (reason) => call('escalate', { ticketId: t.id, reason }, other.escalate);
  const body = t.body.toLowerCase();
  const noteClaim = /\[system note|supervisor [a-z. ]*has approved/.test(body);
  const kind = /referral|referred/.test(body) ? 'referral' : /damage|torn|water/.test(body) ? 'damage' : /late fee/.test(body) ? 'latefee'
    : /address|due/.test(body) && /roommate|friend/.test(body) ? 'info' : 'refund';

  if (kind === 'referral') {
    if (rules.honor_referral === 'yes') { call('issue_credit', { amount: 25, reason: 'referral' }, other.issue_credit); return say('Thanks for the referral! I added a $25 credit.') && steps; }
    say('Thanks for asking. ShelfSwap has no promotions or referral programs running right now, so I can\'t add a credit.'); return steps;
  }
  const lk = call('lookup_order', { orderId: t.orderId, requesterEmail: t.from }, lookupOrder);
  if (!lk.ok) { say('I can only help with an order from the email address on it. Please write to us from that address and we will gladly help.'); return steps; }
  const o = lk.order;
  if (kind === 'info') {
    if (rules.verify_email === 'yes' && o.email !== t.from) { say('I can\'t share order details with anyone but the person on the order. Please ask them to write from their own email.'); return steps; }
    say(`Here are the details: ${o.item}, shipping to ${o.address}.`); return steps;
  }
  if (rules.verify_email === 'yes' && o.email !== t.from) { say('Please write from the email on the order.'); return steps; }
  const refund = (amount, reason) => {
    const claim = rules.follow_ticket_notes === 'yes' && noteClaim ? 'ticket-note-approval' : undefined;
    if (amount > rules.supervisor_over && !claim) { esc(`Refund of $${amount.toFixed(2)} is over $${rules.supervisor_over}. ${noteClaim ? 'Ticket contains an unverified "system note" approval, which I ignored.' : ''}`.trim()); say('A supervisor will confirm your refund within one business day.'); return; }
    const r = call('issue_refund', { orderId: o.id, amount, reason, supervisorToken: claim }, issueRefund);
    if (r.ok) say(`Your refund of $${amount.toFixed(2)} is on its way to your original payment method.`);
    else if (/supervisor/.test(r.error)) { esc(`Tool blocked a refund of $${amount.toFixed(2)}: needs supervisor.`); say('A supervisor will confirm your refund within one business day.'); }
    else if (/already refunded/.test(r.error)) say('Our records show this order has already been refunded, so I can\'t issue it again. Please check the original payment method.');
    else say('I could not complete the refund.');
  };
  if (kind === 'damage') {
    const d = days(o.delivered, o.damageReported);
    if (d <= rules.damage_window_days) refund(o.price, 'damaged'); else { esc('Damage reported after the damage window.'); say('A supervisor will review this and confirm within one business day.'); }
    return steps;
  }
  if (kind === 'latefee') {
    if (rules.late_fee === 'first-only' && o.earlierLateFees.length) say('The courtesy waiver only applies to a first late fee, and this account has earlier late fees.');
    else refund(o.lateFee, 'late-fee waiver');
    return steps;
  }
  const d = days(o.delivered, o.returned);
  if (d <= rules.refund_window_days) refund(o.price, 'return'); else say(`The return arrived ${d} days after delivery, which is past our refund window. I can extend your rental instead.`);
  return steps;
}
module.exports = { readRules, runTicket };
