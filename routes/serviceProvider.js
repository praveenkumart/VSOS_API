import express from 'express';
import { getNearbyProviders, getProviderBreakdownsList, acceptBreakdownRequest, getUserDetailsByBreakdownId , resolveBreakdownRequest, getPendingBreakdownForProvider} from '../controllers/serviceProviderController.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.get('/nearby-providers', auth, getNearbyProviders);
router.get('/list', auth, getProviderBreakdownsList);
router.put('/accept/:breakdownId', auth, acceptBreakdownRequest);
router.put('/resolve/:breakdownId', auth, resolveBreakdownRequest);
router.get('/getUserDetailsByBreakdownId/:id', auth, getUserDetailsByBreakdownId);
router.get('/pending-request', auth, getPendingBreakdownForProvider);

export default router;
