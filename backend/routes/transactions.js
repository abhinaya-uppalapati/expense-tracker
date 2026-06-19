const express = require('express');
const router = express.Router();
const {
  createTransaction,
  getTransactions,
  getTransaction,
  updateTransaction,
  deleteTransaction,
} = require('../controllers/transactionController');
const { protect } = require('../middleware/auth');
const { transactionValidation } = require('../validations/transactionValidation');
const validate = require('../middleware/validate');

router.use(protect);

router.route('/')
  .post(transactionValidation, validate, createTransaction)
  .get(getTransactions);

router.route('/:id')
  .get(getTransaction)
  .put(transactionValidation, validate, updateTransaction)
  .delete(deleteTransaction);

module.exports = router;
