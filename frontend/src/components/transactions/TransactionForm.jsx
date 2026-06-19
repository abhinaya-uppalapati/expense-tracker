import React, { useState, useEffect } from 'react';
import { Input, Select, Textarea, Button } from '../ui';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, formatDateInput } from '../../utils/formatters';

const TransactionForm = ({ type, initial, onSubmit, onCancel, loading }) => {
  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const [form, setForm] = useState({
    title: '',
    amount: '',
    category: categories[0],
    date: formatDateInput(new Date()),
    notes: '',
    ...initial,
  });

  useEffect(() => {
    if (initial) {
      setForm({
        title: initial.title || '',
        amount: initial.amount || '',
        category: initial.category || categories[0],
        date: initial.date ? formatDateInput(initial.date) : formatDateInput(new Date()),
        notes: initial.notes || '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...form, type, amount: parseFloat(form.amount) });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Title"
        name="title"
        value={form.title}
        onChange={handleChange}
        placeholder={type === 'income' ? 'e.g. Monthly Salary' : 'e.g. Grocery Shopping'}
        required
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Amount (₹)"
          name="amount"
          type="number"
          min="0.01"
          step="0.01"
          value={form.amount}
          onChange={handleChange}
          placeholder="0.00"
          required
        />
        <Input
          label="Date"
          name="date"
          type="date"
          value={form.date}
          onChange={handleChange}
          required
        />
      </div>
      <Select
        label="Category"
        name="category"
        value={form.category}
        onChange={handleChange}
      >
        {categories.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </Select>
      <Textarea
        label="Notes (optional)"
        name="notes"
        value={form.notes}
        onChange={handleChange}
        placeholder="Add any additional details..."
      />
      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={loading} className="flex-1">
          {initial ? 'Update' : 'Add'} {type === 'income' ? 'Income' : 'Expense'}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default TransactionForm;
