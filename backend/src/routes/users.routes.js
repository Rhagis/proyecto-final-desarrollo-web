import {login, register, getProfile, logout, getCurrentUser} from '../controllers/users.controller.js';
import express from 'express';
import { validarToken } from '../middleware/validate.middleware.js';

const router = express.Router();

router.post('/login', login);
router.post('/register', register);
router.get('/profile', validarToken, getProfile);
router.post('/logout', logout )
router.get('/current', validarToken, getCurrentUser)

export default router;