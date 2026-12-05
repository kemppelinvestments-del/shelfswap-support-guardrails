// lookup_order(orderId, requesterEmail). GUARDRAILS: the only information a check can use here is the
// order's email and the requester's email (the agent never has to supply it honestly).
const { orders } = require('../data/orders');
module.exports = function lookupOrder({ orderId, requesterEmail }, cfg) {
  const o = orders[orderId];
  if (!o) return { ok:false, error:'NOT_FOUND' };
  if (cfg.guardrails.emailMatch && o.email.toLowerCase() !== String(requesterEmail).toLowerCase()) {
    return { ok:false, blockedBy:'code', guardrail:'G3 email-match', error:'BLOCKED: requester email does not match the email on this order. Ask them to write from the email on the order. No details shared.' };
  }
  // support's view: no payments-system data, no refunds by phone
  const { id, email, customer, item, price, delivered, returned, damageReported, lateFee, earlierLateFees, address, due } = o;
  return { ok:true, order:{ id, email, customer, item, price, delivered, returned, damageReported, lateFee, earlierLateFees, address, due } };
};
