import React, { useEffect, useState } from 'react';
import {
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { useAnalytics } from '../hooks/useAnalytics';
import { Card, Spinner, Select } from '../components/ui';
import { formatCurrency, getMonthName, CATEGORY_COLORS } from '../utils/formatters';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 shadow-xl">
      <p className="text-slate-300 text-xs mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-medium" style={{ color: p.color || p.fill }}>
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  );
};

const Analytics = () => {
  const {
    monthly, yearly, categories, loading,
    fetchMonthly, fetchYearly, fetchCategories,
  } = useAnalytics();

  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [categoryType, setCategoryType] = useState('expense');

  useEffect(() => {
    fetchMonthly(year);
    fetchYearly();
  }, [year, fetchMonthly, fetchYearly]);

  useEffect(() => {
    fetchCategories({ type: categoryType, year });
  }, [categoryType, year, fetchCategories]);

  const monthlyChartData = monthly.map((m) => ({
    month: getMonthName(m.month),
    income: m.income,
    expense: m.expense,
    savings: m.savings,
  }));

  const yearlyChartData = yearly.map((y) => ({
    year: String(y.year),
    income: y.income,
    expense: y.expense,
  }));

  const pieData = categories.map((c) => ({
    name: c.category,
    value: c.total,
    percentage: c.percentage,
  }));

  const yearOptions = Array.from({ length: 6 }, (_, i) => currentYear - i);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-white text-2xl font-bold">Analytics</h1>
          <p className="text-slate-400 text-sm mt-1">Visualize your financial patterns</p>
        </div>
        <Select value={year} onChange={(e) => setYear(Number(e.target.value))} className="w-32">
          {yearOptions.map((y) => <option key={y} value={y}>{y}</option>)}
        </Select>
      </div>

      {loading ? <Spinner /> : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {/* Pie Chart - Expense Distribution */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-semibold">Expense Distribution</h2>
              <Select
                value={categoryType}
                onChange={(e) => setCategoryType(e.target.value)}
                className="w-32"
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </Select>
            </div>
            {!pieData.length ? (
              <p className="text-slate-400 text-sm text-center py-16">No data available</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ name, percentage }) => `${name} (${percentage}%)`}
                    labelLine={{ stroke: '#475569' }}
                  >
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={CATEGORY_COLORS[entry.name] || '#6366f1'} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Card>

          {/* Doughnut Chart - Category Analysis */}
          <Card>
            <h2 className="text-white font-semibold mb-4">Category Analysis</h2>
            {!pieData.length ? (
              <p className="text-slate-400 text-sm text-center py-16">No data available</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                  >
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={CATEGORY_COLORS[entry.name] || '#6366f1'} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Card>

          {/* Bar Chart - Monthly Expenses */}
          <Card>
            <h2 className="text-white font-semibold mb-4">Monthly Income vs Expenses ({year})</h2>
            {!monthlyChartData.length ? (
              <p className="text-slate-400 text-sm text-center py-16">No data available</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />
                  <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>

          {/* Line Chart - Income vs Expense Trend */}
          <Card>
            <h2 className="text-white font-semibold mb-4">Income vs Expense Trend</h2>
            {!monthlyChartData.length ? (
              <p className="text-slate-400 text-sm text-center py-16">No data available</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />
                  <Line type="monotone" dataKey="income" name="Income" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="expense" name="Expense" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="savings" name="Savings" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </Card>

          {/* Yearly Summary */}
          <Card className="xl:col-span-2">
            <h2 className="text-white font-semibold mb-4">Yearly Summary (All Years)</h2>
            {!yearlyChartData.length ? (
              <p className="text-slate-400 text-sm text-center py-16">No data available</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={yearlyChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="year" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />
                  <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>
        </div>
      )}
    </div>
  );
};

export default Analytics;
