import express from 'express';
import { saveMessage, saveMessages, getChatHistory } from '../controllers/chatController.js';

const router = express.Router();

router.get('/', getChatHistory);
router.post('/', saveMessage);
router.post('/bulk', saveMessages);

export default router;
