import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  Filter,
  Gift,
  History,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { computeWalletSummary } from '../engine/ledgerEngine';
import { TRANSACTION_TYPES } from '../constants/skillOptions';
import { formatTransactionDate } from '../utils/dateUtils';
import EmptyState from '../components/EmptyState';

const TYPE_BADGES = {
  [TRANSACTION_TYPES.INITIAL_GRANT]: {
    style: 'bg-purple-50 text-purple-700 border-purple-200',
    icon: Gift,
  },
  [TRANSACTION_TYPES.BOOKING_SPEND]: {
    style: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: ArrowUpRight,
  },
  [TRANSACTION_TYPES.CANCELLATION_REFUND]: {
    style: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: RefreshCw,
  },
  [TRANSACTION_TYPES.SESSION_EARNING]: {
    style: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: ArrowDownLeft,
  },
};

export default function CreditWalletPage() {
  const { activeMember, transactions } = useSkillSwap();
  const [typeFilter, setTypeFilter] = useState('All');

  const summary = useMemo(
    () => computeWalletSummary(activeMember, transactions),
    [activeMember, transactions]
  );

  const filteredTxs = useMemo(() => {
    if (typeFilter === 'All') return summary.transactions;
    return summary.transactions.filter((tx) => tx.type === typeFilter);
  }, [summary.transactions, typeFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-indigo-600">
            <Wallet className="w-3.5 h-3.5" />
            Time-Credit Ledger
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1 font-display">
            Credit Wallet
          </h1>
          <p className="text-slate-600 mt-1">
            Complete audit ledger for <span className="font-semibold text-slate-800">{activeMember?.name}</span>. Every balance change is backed by a transaction.
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold ${
            summary.isReconciled
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          {summary.isReconciled
            ? `Ledger Reconciled (${summary.ledgerBalance} cr)`
            : 'Ledger Mismatch Detected'}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-indigo-600 via-indigo-600 to-purple-600 rounded-3xl p-6 text-white shadow-lg shadow-indigo-500/20">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold text-indigo-100">Current Credit Balance</span>
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
              <Coins className="w-5 h-5 text-white" />
            </div>
          </div>
          <p className="text-4xl font-extrabold font-display">
            {summary.currentBalance}{' '}
            <span className="text-lg font-semibold text-indigo-100">credits</span>
          </p>
          <p className="text-xs text-indigo-100 mt-3">
            Includes {summary.initialGrant} initial grant + {summary.totalRefunded} refunded credits
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold text-slate-500">Total Credits Earned</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-4xl font-extrabold text-slate-900 font-display">
            +{summary.totalEarned}{' '}
            <span className="text-lg font-semibold text-slate-400">credits</span>
          </p>
          <p className="text-xs text-slate-500 mt-3">
            Earned by completing teaching sessions on{' '}
            <Link to="/mentor-desk" className="text-indigo-600 font-semibold hover:underline">
              Mentor Desk
            </Link>
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold text-slate-500">Total Credits Spent</span>
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <ArrowUpRight className="w-5 h-5" />
            </div>
          </div>
          <p className="text-4xl font-extrabold text-slate-900 font-display">
            {summary.totalSpent}{' '}
            <span className="text-lg font-semibold text-slate-400">credits</span>
          </p>
          <p className="text-xs text-slate-500 mt-3">
            Invested across booked sessions ({summary.totalRefunded} cr returned via refunds)
          </p>
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-extrabold text-slate-900 font-display">
              Transaction History ({filteredTxs.length})
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter transactions by type"
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="All">All Transaction Types</option>
              {Object.values(TRANSACTION_TYPES).map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredTxs.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={History}
              title="No transactions match this filter"
              description="Try selecting All Transaction Types or book/teach a session to generate new ledger entries."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-6">Transaction Date</th>
                  <th className="py-3.5 px-6">Type</th>
                  <th className="py-3.5 px-6">Description</th>
                  <th className="py-3.5 px-6">Related Booking ID</th>
                  <th className="py-3.5 px-6 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredTxs.map((tx) => {
                  const cfg = TYPE_BADGES[tx.type] || {
                    style: 'bg-slate-100 text-slate-700 border-slate-200',
                    icon: CheckCircle2,
                  };
                  const Icon = cfg.icon;
                  const isPositive = tx.amount >= 0;

                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-6 text-slate-600 whitespace-nowrap font-medium">
                        {formatTransactionDate(tx.createdAt)}
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.style}`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          {tx.type}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-700 max-w-xs">{tx.description}</td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        {tx.bookingId ? (
                          <Link
                            to="/sessions"
                            className="inline-flex items-center px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-mono text-xs font-bold hover:bg-indigo-100"
                          >
                            {tx.bookingId}
                          </Link>
                        ) : (
                          <span className="text-slate-400 font-mono text-xs">—</span>
                        )}
                      </td>
                      <td
                        className={`py-4 px-6 whitespace-nowrap text-right font-extrabold ${
                          isPositive ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {isPositive ? `+${tx.amount}` : tx.amount} cr
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
