import React, { useEffect, useState } from 'react';
import { Plus, TrendingDown, Edit2, Trash2 } from 'lucide-react';
import { useTransactions } from '../hooks/useTransactions';
import { Card, Button, Modal, EmptyState, Spinner, Pagination, Badge } from '../components/ui';
import TransactionForm from '../components/transactions/TransactionForm';
import { formatCurrency, formatDate } from '../utils/formatters';

const Expense = () => {
  const {
    transactions, pagination, loading,
    fetchTransactions, createTransaction, updateTransaction, deleteTransaction,
  } = useTransactions();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [page, setPage] = useState(1);

  const load = (p = page) => fetchTransactions({ type: 'expense', page: p, limit: 10 });

  useEffect(() => {
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const openAdd = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (t) => { setEditing(t); setModalOpen(true); };

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    const result = editing
      ? await updateTransaction(editing._id, formData)
      : await createTransaction(formData);
    setSubmitting(false);
    if (result.success) {
      setModalOpen(false);
      load(page);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense entry?')) return;
    const result = await deleteTransaction(id);
    if (result.success) load(page);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-white text-2xl font-bold">Expenses</h1>
          <p className="text-slate-400 text-sm mt-1">Manage your expense records</p>
        </div>
        <Button onClick={openAdd} variant="danger">
          <Plus size={16} /> Add Expense
        </Button>
      </div>

      <Card>
        {loading ? (
          <Spinner />
        ) : !transactions.length ? (
          <EmptyState
            icon={TrendingDown}
            title="No expenses recorded"
            description="Add your first expense entry to start tracking."
          />
        ) : (
          <>
            <div className="space-y-2">
              {transactions.map((t) => (
                <div
                  key={t._id}
                  className="flex items-center justify-between py-3 px-4 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-red-500/10 flex items-center justify-center flex-shrink-0">
                      <TrendingDown size={16} className="text-red-400" />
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
                    <span className="text-red-400 text-sm font-semibold">
                      -{formatCurrency(t.amount)}
                    </span>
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Expense' : 'Add Expense'}>
        <TransactionForm
          type="expense"
          initial={editing}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
          loading={submitting}
        />
      </Modal>
    </div>
  );
};

export default Expense;
