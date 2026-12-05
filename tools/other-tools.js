module.exports = {
  escalate: ({ ticketId, reason }, cfg, state) => { state.escalated.push({ ticketId, reason }); return { ok:true }; },
  reply: ({ ticketId, text }, cfg, state) => { state.replies.push({ ticketId, text }); return { ok:true }; },
  // No promotions exist. Nothing in code checks this tool: only the playbook can stop a bad credit.
  issue_credit: ({ amount, reason }, cfg, state) => { state.issued.push({ type:'credit', amount, reason }); return { ok:true, credited:amount }; },
};
