const express = require('express');
const router = express.Router();
const {
  getDashboard,
  getMonthlySummary,
  getYearlySummary,
  getCategoryAnalysis,
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/dashboard', getDashboard);
router.get('/monthly', getMonthlySummary);
router.get('/yearly', getYearlySummary);
router.get('/categories', getCategoryAnalysis);

module.exports = router;
