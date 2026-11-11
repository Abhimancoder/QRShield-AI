import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema({
  reportId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  scanId: {
    type: String,
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true
  },
  reportType: {
    type: String,
    enum: ['Executive', 'Technical', 'Compliance'],
    default: 'Executive'
  },
  summary: {
    type: String,
    required: true
  },
  riskScore: {
    type: Number,
    required: true
  },
  riskLevel: {
    type: String,
    required: true
  },
  targetUrl: {
    type: String,
    required: true
  },
  findingsCount: {
    type: Number,
    default: 0
  },
  recommendations: [{ type: String }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Report = mongoose.model('Report', reportSchema);
export default Report;
