const Transaction = require('../models/Transaction');
const ApiResponse = require('../utils/apiResponse');
const mongoose = require('mongoose');

// @desc    Dashboard summary (totals + recent transactions)
// @route   GET /api/analytics/dashboard
// @access  Private
const getDashboard = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);

    const [summary, recentTransactions] = await Promise.all([
      Transaction.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: '$type',
            total: { $sum: '$amount' },
          },
        },
      ]),
      Transaction.find({ userId: req.user._id })
        .sort({ date: -1 })
        .limit(5)
        .lean(),
    ]);

    const totalIncome = summary.find((s) => s._id === 'income')?.total || 0;
    const totalExpenses = summary.find((s) => s._id === 'expense')?.total || 0;
    const balance = totalIncome - totalExpenses;
    const savings = balance > 0 ? balance : 0;

    return ApiResponse.success(res, {
      totalIncome,
      totalExpenses,
      balance,
      savings,
      recentTransactions,
    }, 'Dashboard data fetched');
  } catch (error) {
    next(error);
  }
};

// @desc    Monthly summary
// @route   GET /api/analytics/monthly?year=2024&month=1
// @access  Private
const getMonthlySummary = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);
    const year = parseInt(req.query.year) || new Date().getFullYear();

    const data = await Transaction.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
      { $match: { '_id.year': year } },
      {
        $group: {
          _id: { year: '$_id.year', month: '$_id.month' },
          income: {
            $sum: { $cond: [{ $eq: ['$_id.type', 'income'] }, '$total', 0] },
          },
          expense: {
            $sum: { $cond: [{ $eq: ['$_id.type', 'expense'] }, '$total', 0] },
          },
        },
      },
      {
        $addFields: {
          savings: { $subtract: ['$income', '$expense'] },
          month: '$_id.month',
          year: '$_id.year',
        },
      },
      { $sort: { '_id.month': 1 } },
    ]);

    return ApiResponse.success(res, { year, monthly: data }, 'Monthly summary fetched');
  } catch (error) {
    next(error);
  }
};

// @desc    Yearly summary
// @route   GET /api/analytics/yearly
// @access  Private
const getYearlySummary = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);

    const data = await Transaction.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
      {
        $group: {
          _id: '$_id.year',
          income: {
            $sum: { $cond: [{ $eq: ['$_id.type', 'income'] }, '$total', 0] },
          },
          expense: {
            $sum: { $cond: [{ $eq: ['$_id.type', 'expense'] }, '$total', 0] },
          },
        },
      },
      {
        $addFields: {
          savings: { $subtract: ['$income', '$expense'] },
          year: '$_id',
        },
      },
      { $sort: { year: 1 } },
    ]);

    return ApiResponse.success(res, { yearly: data }, 'Yearly summary fetched');
  } catch (error) {
    next(error);
  }
};

// @desc    Category-wise expense analysis
// @route   GET /api/analytics/categories
// @access  Private
const getCategoryAnalysis = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);
    const { type = 'expense', year, month } = req.query;

    const matchStage = { userId, type };
    if (year || month) {
      const start = new Date(year || new Date().getFullYear(), month ? month - 1 : 0, 1);
      const end = month
        ? new Date(year || new Date().getFullYear(), month, 0, 23, 59, 59)
        : new Date((year || new Date().getFullYear()) + 1, 0, 0);
      matchStage.date = { $gte: start, $lte: end };
    }

    const data = await Transaction.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: null,
          categories: { $push: { category: '$_id', total: '$total', count: '$count' } },
          grandTotal: { $sum: '$total' },
        },
      },
      {
        $unwind: '$categories',
      },
      {
        $project: {
          _id: 0,
          category: '$categories.category',
          total: '$categories.total',
          count: '$categories.count',
          percentage: {
            $round: [
              { $multiply: [{ $divide: ['$categories.total', '$grandTotal'] }, 100] },
              2,
            ],
          },
        },
      },
      { $sort: { total: -1 } },
    ]);

    return ApiResponse.success(res, { categories: data }, 'Category analysis fetched');
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboard, getMonthlySummary, getYearlySummary, getCategoryAnalysis };
