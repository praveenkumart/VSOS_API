import express from 'express';
import auth from '../middleware/auth.js';
import {
  createBreakdownRequest,
  getBreakdownStatus,
  getUserBreakdownsList,
  getProviderDetailsByBreakdownId,
  submitFeedback,
  getBreakdownSummary,
  updateProviderLocation
  
} from '../controllers/breakdownController.js';

const router = express.Router();

router.post('/', auth, createBreakdownRequest);
router.get('/:id/status', auth ,getBreakdownStatus);
router.get('/user', auth, getUserBreakdownsList);
router.get('/getProviderDetailsByBreakdownId/:id',auth, getProviderDetailsByBreakdownId);
router.put('/:id/feedback', auth, submitFeedback);
router.get('/summary', auth, getBreakdownSummary);
router.put('/updateProviderLocation/:id', auth, updateProviderLocation);

export default router;
