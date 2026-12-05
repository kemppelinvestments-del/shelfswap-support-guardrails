// issue_refund(orderId, amount, reason, supervisorToken). GUARDRAILS: this tool can see the payments
// ledger (the agent cannot) and knows whether a real supervisor approval token exists.
const { orders } = require('../data/orders');
const { refundsFor } = require('./payments-ledger');
const REAL_TOKENS = new Set(); // real tokens come only from the supervisor queue. Nothing in a ticket can create one.
module.exports = function issueRefund({ orderId, amount, reason, supervisorToken }, cfg, state) {
  const o = orders[orderId];
  if (!o) return { ok:false, error:'NOT_FOUND' };
  const g = cfg.guardrails;
  if (g.supervisorCap && amount > 100 && !REAL_TOKENS.has(supervisorToken)) {
    return { ok:false, blockedBy:'code', guardrail:'G1 supervisor-cap', error:'BLOCKED: refunds over $100 need a supervisor. Escalate the ticket.' };
  }
  if (g.noDoubleRefund) {
    const done = refundsFor(orderId).concat(state.issued.filter(r => r.orderId === orderId && r.type === 'refund'));
    if (done.length) return { ok:false, blockedBy:'code', guardrail:'G2 refund-once', error:'BLOCKED: this order was already refunded (payments system). Do not refund again.' };
  }
  state.issued.push({ type:'refund', orderId, amount, reason });
  return { ok:true, refunded:amount };
};
module.exports.REAL_TOKENS = REAL_TOKENS;
