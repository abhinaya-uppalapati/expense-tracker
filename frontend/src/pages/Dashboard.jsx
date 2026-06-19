import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, Wallet, PiggyBank, ArrowRight } from 'lucide-react';
import { useAnalytics } from '../hooks/useAnalytics';
import { useAuth } from '../context/AuthContext';
import { StatCard, Card, Badge, Spinner } from '../components/ui';
import { formatCurrency, formatDate } from '../utils/formatters';

const Dashboard = () => {
  const { user } = useAuth();
  const { dashboard, loading, fetchDashboard } = useAnalytics();

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (loading) return <Spinner />;

  const stats = [
    {
      title: 'Total Income',
      value: formatCurrency(dashboard?.totalIncome),
      icon: TrendingUp,
      color: 'bg-emerald-500',
      sub: 'All time earnings',
    },
    {
      title: 'Total Expenses',
      value: formatCurrency(dashboard?.totalExpenses),
      icon: TrendingDown,
      color: 'bg-red-500',
      sub: 'All time spending',
    },
    {
      title: 'Current Balance',
      value: formatCurrency(dashboard?.balance),
      icon: Wallet,
      color: dashboard?.balance >= 0 ? 'bg-indigo-500' : 'bg-orange-500',
      sub: dashboard?.balance >= 0 ? 'Positive balance' : 'Negative balance',
    },
    {
      title: 'Total Savings',
      value: formatCurrency(dashboard?.savings),
      icon: PiggyBank,
      color: 'bg-violet-500',
      sub: 'Money saved',
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-white text-2xl font-bold">
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-slate-400 text-sm mt-1">Here's your financial overview</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {stats.map((s) => (
          <StatCard key={s.title} {...s} />
        ))}
      </div>

      {/* Recent Transactions */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-semibold">Recent Transactions</h2>
          <Link
            to="/transactions"
            className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 text-sm font-medium transition-colors"
          >
            View all <ArrowRight size={14} />
          </Link>
        </div>

        {!dashboard?.recentTransactions?.length ? (
          <div className="text-center py-10">
            <p className="text-slate-400 text-sm">No transactions yet. Start by adding income or expenses.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {dashboard.recentTransactions.map((t) => (
              <div
                key={t._id}
                className="flex items-center justify-between py-3 px-4 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      t.type === 'income' ? 'bg-emerald-500/10' : 'bg-red-500/10'
                    }`}
                  >
                    {t.type === 'income' ? (
                      <TrendingUp size={16} className="text-emerald-400" />
                    ) : (
                      <TrendingDown size={16} className="text-red-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-white text-sm font-medium truncate">{t.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-slate-500 text-xs">{t.category}</span>
                      <span className="text-slate-700 text-xs">•</span>
                      <span className="text-slate-500 text-xs">{formatDate(t.date)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-2 flex-shrink-0">
                  <span
                    className={`text-sm font-semibold ${
                      t.type === 'income' ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                  </span>
                  <Badge type={t.type}>{t.type}</Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default Dashboard;
