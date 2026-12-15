import { TRANSACTION_TYPES } from '../constants/skillOptions.js';

/**
 * Computes wallet summary metrics directly from the member's ledger transactions.
 * Ensures UI metrics always stay strictly synchronized with the transaction ledger.
 */
export function computeWalletSummary(member, transactions = []) {
  const memberTxs = transactions
    .filter((t) => t.memberId === member?.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  let ledgerSum = 0;
  let totalEarned = 0;
  let totalSpent = 0;
  let totalRefunded = 0;
  let initialGrant = 0;

  for (const tx of memberTxs) {
    ledgerSum += tx.amount;
    if (tx.type === TRANSACTION_TYPES.SESSION_EARNING) {
      totalEarned += tx.amount;
    } else if (tx.type === TRANSACTION_TYPES.BOOKING_SPEND) {
      totalSpent += Math.abs(tx.amount);
    } else if (tx.type === TRANSACTION_TYPES.CANCELLATION_REFUND) {
      totalRefunded += tx.amount;
    } else if (tx.type === TRANSACTION_TYPES.INITIAL_GRANT) {
      initialGrant += tx.amount;
    }
  }

  return {
    currentBalance: member?.credits ?? 0,
    ledgerBalance: ledgerSum,
    isReconciled: (member?.credits ?? 0) === ledgerSum,
    initialGrant,
    totalEarned,
    totalSpent,
    totalRefunded,
    transactions: memberTxs,
  };
}

/**
 * Single atomic helper for mutating a member's wallet balance.
 * Enforces the invariant that NO wallet balance can ever change without
 * appending a corresponding transaction record to the ledger.
 */
export function applyWalletTransaction(
  state,
  { memberId, type, amount, bookingId = null, description, createdAt = new Date().toISOString() }
) {
  if (!Number.isInteger(amount)) {
    throw new Error('Transaction amount must be an integer number of credits.');
  }
  const memberIndex = state.members.findIndex((m) => m.id === memberId);
  if (memberIndex === -1) {
    throw new Error(`Member ${memberId} not found.`);
  }

  const member = state.members[memberIndex];
  const nextCredits = member.credits + amount;
  if (nextCredits < 0) {
    throw new Error('Wallet balance cannot become negative.');
  }

  const nextMembers = state.members.map((m, idx) =>
    idx === memberIndex ? { ...m, credits: nextCredits } : m
  );

  const tx = {
    id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    memberId,
    type,
    amount,
    bookingId,
    description,
    createdAt,
  };

  return {
    ...state,
    members: nextMembers,
    transactions: [tx, ...state.transactions],
  };
}
