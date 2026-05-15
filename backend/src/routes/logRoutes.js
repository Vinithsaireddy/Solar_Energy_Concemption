import express from 'express';
import { saveLog, getLogs, getTodayLog, getLastNDaysLogs, updateWeather } from '../controllers/logController.js';

const router = express.Router();

router.get('/', getLogs);
router.post('/', saveLog);
router.get('/today', getTodayLog);
router.get('/last/:n', getLastNDaysLogs);
router.patch('/weather', updateWeather);

export default router;
