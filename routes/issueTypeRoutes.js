import express from 'express';
import {
    getAllIssueTypes,
} from '../controllers/issueTypeController.js';

const router = express.Router();

router.get('/', getAllIssueTypes);


export default router;
