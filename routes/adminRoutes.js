import express from 'express';
import { getAdminDashboardSummary, getAllBreakdowns, getAllUsers } from '../controllers/adminController.js';
const router = express.Router();
import auth from '../middleware/auth.js';

router.get('/dashboard-summary', auth,getAdminDashboardSummary);
router.get('/all-breakdowns', auth,getAllBreakdowns);
router.get('/all', getAllUsers);

export default router;