import LogEntry from '../models/LogEntry.js';

export const saveLog = async (req, res) => {
  try {
    const logData = req.body;
    
    // Always create a new entry instead of overwriting
    const newLog = await LogEntry.create(logData);
    
    res.status(201).json(newLog);
  } catch (error) {
    console.error('Error saving log:', error);
    res.status(500).json({ message: 'Failed to save log entry', error: error.message });
  }
};

export const getLogs = async (req, res) => {
  try {
    // Sort by createdAt descending
    const logs = await LogEntry.find().sort({ createdAt: -1 });
    res.status(200).json(logs);
  } catch (error) {
    console.error('Error fetching logs:', error);
    res.status(500).json({ message: 'Failed to fetch log entries', error: error.message });
  }
};

export const getTodayLog = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    // Get the most recent log for today
    const log = await LogEntry.findOne({ date: today }).sort({ createdAt: -1 });
    
    if (!log) {
      return res.status(404).json({ message: 'No log found for today' });
    }
    
    res.status(200).json(log);
  } catch (error) {
    console.error('Error fetching today\'s log:', error);
    res.status(500).json({ message: 'Failed to fetch today\'s log', error: error.message });
  }
};

export const getLastNDaysLogs = async (req, res) => {
  try {
    const { n } = req.params;
    const limit = parseInt(n, 10) || 30;
    
    const logs = await LogEntry.find().sort({ createdAt: -1 }).limit(limit);
    res.status(200).json(logs);
  } catch (error) {
    console.error('Error fetching last N days logs:', error);
    res.status(500).json({ message: 'Failed to fetch logs', error: error.message });
  }
};

export const updateWeather = async (req, res) => {
  try {
    const { date, weather } = req.body;
    if (!date || !weather) {
      return res.status(400).json({ message: 'Date and weather are required' });
    }

    // Find the latest log for this date
    const logs = await LogEntry.find({ date }).sort({ createdAt: -1 }).limit(1);
    
    if (!logs || logs.length === 0) {
      return res.status(404).json({ message: 'No log found for this date' });
    }

    const log = logs[0];
    log.weather = weather;
    await log.save();

    res.status(200).json(log);
  } catch (error) {
    console.error('Error updating weather:', error);
    res.status(500).json({ message: 'Failed to update weather', error: error.message });
  }
};
