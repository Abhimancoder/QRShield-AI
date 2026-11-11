import mongoose from 'mongoose';

const operationSchema = new mongoose.Schema({
  opId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    index: true
  },
  iconName: {
    type: String,
    default: 'QrCode'
  },
  actionPath: {
    type: String,
    required: true
  },
  badge: {
    type: String,
    default: 'Core'
  },
  badgeColor: {
    type: String,
    default: 'badge-low'
  },
  isCore: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Operation = mongoose.model('Operation', operationSchema);
export default Operation;
