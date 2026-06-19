import React, { useEffect, useState } from 'react';
import { Search, TrendingUp, TrendingDown, Edit2, Trash2, List, SlidersHorizontal } from 'lucide-react';
import { useTransactions } from '../hooks/useTransactions';
import { Card, Modal, EmptyState, Spinner, Pagination, Badge, Select } from '../components/ui';
import TransactionForm from '../components/transactions/TransactionForm';
import { formatCurrency, formatDate, INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../utils/formatters';

const Transactions = () => {
  const {
    transactions, pagination, loading,
    fetchTransactions, updateTransaction, deleteTransaction,
  } = useTransactions();

  const [filters, setFilters] = useState({
    type: '', category: '', search: '', sortBy: 'date', sortOrder: 'desc',
  });
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const allCategories = [...new Set([...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES])];

  const load = (p = page) => fetchTransactions({ ...filters, page: p, limit: 10 });

  useEffect(() => {
    load(1);
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  useEffect(() => {
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const handleFilterChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const openEdit = (t) => { setEditing(t); setModalOpen(true); };

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    const result = await updateTransaction(editing._id, formData);
    setSubmitting(false);
    if (result.success) {
      setModalOpen(false);
      load(page);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    const result = await deleteTransaction(id);
    if (result.success) load(page);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-white text-2xl font-bold">Transactions</h1>
        <p className="text-slate-400 text-sm mt-1">Search, filter, and manage all your transactions</p>
      </div>

      {/* Filters */}
      <Card className="mb-4">
        <div className="flex items-center gap-2 mb-3">
          <SlidersHorizontal size={16} className="text-slate-400" />
          <span className="text-slate-300 text-sm font-medium">Filters</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search by title..."
              className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <Select name="type" value={filters.type} onChange={handleFilterChange}>
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </Select>
          <Select name="category" value={filters.category} onChange={handleFilterChange}>
            <option value="">All Categories</option>
            {allCategories.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
          <Select name="sortBy" value={filters.sortBy} onChange={handleFilterChange}>
            <option value="date">Sort by Date</option>
            <option value="amount">Sort by Amount</option>
          </Select>
          <Select name="sortOrder" value={filters.sortOrder} onChange={handleFilterChange}>
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </Select>
        </div>
      </Card>

      <Card>
        {loading ? (
          <Spinner />
        ) : !transactions.length ? (
          <EmptyState icon={List} title="No transactions found" description="Try adjusting your filters." />
        ) : (
          <>
            <div className="space-y-2">
              {transactions.map((t) => (
                <div
                  key={t._id}
                  className="flex items-center justify-between py-3 px-4 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${t.type === 'income' ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
                      {t.type === 'income'
                        ? <TrendingUp size={16} className="text-emerald-400" />
                        : <TrendingDown size={16} className="text-red-400" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-white text-sm font-medium truncate">{t.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Badge>{t.category}</Badge>
                        <span className="text-slate-500 text-xs">{formatDate(t.date)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 ml-2 flex-shrink-0">
                    <span className={`text-sm font-semibold ${t.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                    </span>
                    <Badge type={t.type}>{t.type}</Badge>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEdit(t)} className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white">
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => handleDelete(t._id)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-slate-400 hover:text-red-400">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Edit Transaction">
        {editing && (
          <TransactionForm
            type={editing.type}
            initial={editing}
            onSubmit={handleSubmit}
            onCancel={() => setModalOpen(false)}
            loading={submitting}
          />
        )}
      </Modal>
    </div>
  );
};

export default Transactions;
