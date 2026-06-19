const mongoose = require('mongoose');

const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Business', 'Investment', 'Gift', 'Others'];
const EXPENSE_CATEGORIES = [
  'Food', 'Travel', 'Shopping', 'Entertainment',
  'Bills', 'Education', 'Health', 'Others',
];

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    type: {
      type: String,
      enum: ['income', 'expense'],
      required: [true, 'Transaction type is required'],
      index: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Cross-field validation: category must belong to the transaction's type.
// Runs on validate (so it also fires with runValidators on findOneAndUpdate).
function validateCategoryForType() {
  const type = this.type ?? this.getUpdate?.()?.type;
  const category = this.category ?? this.getUpdate?.()?.category;
  if (!type || !category) return; // let required-field validators handle missing data

  if (type === 'income' && !INCOME_CATEGORIES.includes(category)) {
    const err = new Error(`Invalid income category. Valid options: ${INCOME_CATEGORIES.join(', ')}`);
    err.statusCode = 400;
    throw err;
  }
  if (type === 'expense' && !EXPENSE_CATEGORIES.includes(category)) {
    const err = new Error(`Invalid expense category. Valid options: ${EXPENSE_CATEGORIES.join(', ')}`);
    err.statusCode = 400;
    throw err;
  }
}

transactionSchema.pre('validate', function (next) {
  try {
    validateCategoryForType.call(this);
    next();
  } catch (err) {
    next(err);
  }
});

// findOneAndUpdate/updateOne with runValidators:true emit 'findOneAndUpdate' query
// middleware, not document middleware — handle it explicitly here too.
transactionSchema.pre(['findOneAndUpdate', 'updateOne'], function (next) {
  try {
    validateCategoryForType.call(this);
    next();
  } catch (err) {
    next(err);
  }
});

// Compound index for fast user + date queries
transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index({ userId: 1, type: 1, date: -1 });
transactionSchema.index({ userId: 1, category: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);
module.exports.INCOME_CATEGORIES = INCOME_CATEGORIES;
module.exports.EXPENSE_CATEGORIES = EXPENSE_CATEGORIES;
