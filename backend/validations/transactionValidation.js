const { body } = require('express-validator');

const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Business', 'Investment', 'Gift', 'Others'];
const EXPENSE_CATEGORIES = ['Food', 'Travel', 'Shopping', 'Entertainment', 'Bills', 'Education', 'Health', 'Others'];

const transactionValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 100 }).withMessage('Title max 100 chars'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be a positive number'),
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('date').optional().isISO8601().withMessage('Invalid date format'),
  body('notes').optional().trim().isLength({ max: 500 }).withMessage('Notes max 500 chars'),
];

module.exports = { transactionValidation };
