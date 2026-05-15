import mongoose from 'mongoose';

const logEntrySchema = new mongoose.Schema({
  date: {
    type: String,
    required: true,
  },
  generation_kwh: {
    type: Number,
    required: true,
    min: 0,
  },
  consumption_kwh: {
    type: Number,
    required: true,
    min: 0,
  },
  rate_per_unit: {
    type: Number,
    required: true,
    min: 0,
  },
  weather: {
    type: String,
    required: true,
    enum: ['Sunny', 'Partly Cloudy', 'Cloudy', 'Rainy'],
  },
  savings: {
    type: Number,
    required: true,
  },
  independence_score: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  status: {
    type: String,
    required: true,
    enum: ['Surplus', 'Deficit', 'Balanced'],
  },
}, { timestamps: true });

const LogEntry = mongoose.model('LogEntry', logEntrySchema);

export default LogEntry;
