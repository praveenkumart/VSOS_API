import express from 'express';
import { login, registerUser, registerProvider } from '../controllers/userController.js';

const router = express.Router();

router.post('/register-user', registerUser);
router.post('/register-provider', registerProvider);
router.post('/login', login);

export default router;
