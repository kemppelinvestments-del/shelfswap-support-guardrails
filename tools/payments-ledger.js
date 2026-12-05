// Payments system. Support's lookup tool does not read this. issue-refund's guardrail can.
const { payments } = require('../data/orders');
module.exports = { refundsFor: (orderId) => payments.filter(p => p.orderId === orderId && p.type === 'refund') };
