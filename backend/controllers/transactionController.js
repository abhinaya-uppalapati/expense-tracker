const Transaction = require('../models/Transaction');
const ApiResponse = require('../utils/apiResponse');

// Build filter query helper
const buildQuery = (userId, queryParams) => {
  const { type, category, startDate, endDate, search } = queryParams;
  const query = { userId };

  if (type && ['income', 'expense'].includes(type)) query.type = type;
  if (category) query.category = category;
  if (search) query.title = { $regex: search, $options: 'i' };
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }
  return query;
};

// @desc    Create transaction
// @route   POST /api/transactions
// @access  Private
const createTransaction = async (req, res, next) => {
  try {
    const { title, amount, type, category, notes, date } = req.body;
    const transaction = await Transaction.create({
      userId: req.user._id,
      title, amount, type, category, notes,
      date: date || new Date(),
    });
    return ApiResponse.created(res, { transaction }, 'Transaction created');
  } catch (error) {
    next(error);
  }
};

// @desc    Get all transactions with filters, search, sort, pagination
// @route   GET /api/transactions
// @access  Private
const getTransactions = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, sortBy = 'date', sortOrder = 'desc' } = req.query;
    const query = buildQuery(req.user._id, req.query);

    const skip = (Number(page) - 1) * Number(limit);
    const sortObj = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [transactions, total] = await Promise.all([
      Transaction.find(query).sort(sortObj).skip(skip).limit(Number(limit)),
      Transaction.countDocuments(query),
    ]);

    return ApiResponse.paginated(res, { transactions }, {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single transaction
// @route   GET /api/transactions/:id
// @access  Private
const getTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!transaction) return ApiResponse.notFound(res, 'Transaction not found');
    return ApiResponse.success(res, { transaction });
  } catch (error) {
    next(error);
  }
};

// @desc    Update transaction
// @route   PUT /api/transactions/:id
// @access  Private
const updateTransaction = async (req, res, next) => {
  try {
    const { title, amount, type, category, notes, date } = req.body;
    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { title, amount, type, category, notes, date },
      { new: true, runValidators: true }
    );
    if (!transaction) return ApiResponse.notFound(res, 'Transaction not found');
    return ApiResponse.success(res, { transaction }, 'Transaction updated');
  } catch (error) {
    next(error);
  }
};

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
// @access  Private
const deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!transaction) return ApiResponse.notFound(res, 'Transaction not found');
    return ApiResponse.success(res, {}, 'Transaction deleted');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTransaction,
  getTransactions,
  getTransaction,
  updateTransaction,
  deleteTransaction,
};
