import mongoose from 'mongoose';

const findingSchema = new mongoose.Schema({
  indicator: { type: String, required: true },
  severity: { type: String, enum: ['Safe', 'Medium', 'High', 'Critical'], required: true },
  impact: { type: Number, required: true },
  description: { type: String, required: true },
  evidence: { type: String, required: true }
}, { _id: false });

const scanRecordSchema = new mongoose.Schema({
  scanId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  filename: {
    type: String,
    default: 'Manual_Input.txt'
  },
  rawContent: {
    type: String,
    required: true,
    trim: true
  },
  payloadType: {
    type: String,
    enum: ['URL', 'MALFORMED_URL', 'WIFI', 'EMAIL', 'TELEPHONE', 'SMS', 'VCARD', 'TEXT', 'UNKNOWN'],
    default: 'URL'
  },
  domain: {
    type: String,
    default: 'N/A',
    index: true
  },
  protocol: {
    type: String,
    default: 'N/A'
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    index: true
  },
  riskLevel: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    required: true,
    index: true
  },
  riskDescription: {
    type: String,
    default: ''
  },
  threatCategory: {
    type: String,
    default: 'General Assessment'
  },
  findings: [findingSchema],
  precautions: [{ type: String }],
  flags: [{ type: String }],
  isDemo: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Helper virtual for formatted timestamp
scanRecordSchema.virtual('formattedDate').get(function () {
  return this.createdAt ? this.createdAt.toLocaleTimeString() : 'Recent';
});

const ScanRecord = mongoose.model('ScanRecord', scanRecordSchema);
export default ScanRecord;
