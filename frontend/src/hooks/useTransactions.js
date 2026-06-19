import { useState, useCallback } from 'react';
import { transactionAPI } from '../services/api';
import toast from 'react-hot-toast';

export const useTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(false);

  const fetchTransactions = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const { data } = await transactionAPI.getAll(params);
      setTransactions(data.data.transactions);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  }, []);

  const createTransaction = async (formData) => {
    try {
      const { data } = await transactionAPI.create(formData);
      toast.success('Transaction added!');
      return { success: true, transaction: data.data.transaction };
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add transaction');
      return { success: false };
    }
  };

  const updateTransaction = async (id, formData) => {
    try {
      const { data } = await transactionAPI.update(id, formData);
      toast.success('Transaction updated!');
      return { success: true, transaction: data.data.transaction };
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update transaction');
      return { success: false };
    }
  };

  const deleteTransaction = async (id) => {
    try {
      await transactionAPI.delete(id);
      toast.success('Transaction deleted!');
      return { success: true };
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete transaction');
      return { success: false };
    }
  };

  return {
    transactions,
    pagination,
    loading,
    fetchTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction,
  };
};
