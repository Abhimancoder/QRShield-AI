import mongoose from 'mongoose';

const threatFeedSchema = new mongoose.Schema({
  ioc: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  type: {
    type: String,
    enum: ['Domain', 'IP', 'URL', 'Hash'],
    required: true
  },
  campaign: {
    type: String,
    default: 'Uncategorized Quishing'
  },
  severity: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'High'
  },
  targetIndustry: {
    type: String,
    default: 'General Public'
  },
  status: {
    type: String,
    enum: ['Active', 'Mitigated', 'Investigating'],
    default: 'Active'
  },
  firstSeen: {
    type: Date,
    default: Date.now
  }
});

const ThreatFeed = mongoose.model('ThreatFeed', threatFeedSchema);
export default ThreatFeed;
