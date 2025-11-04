import mongoose from 'mongoose';

const depositSchema = new mongoose.Schema({
  requestId: {
    type: String,
    unique: true,
    sparse: true
  },
  investorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Investor',
    required: [true, 'Investor ID is required']
  },
  amount: {
    type: Number,
    required: [true, 'Deposit amount is required'],
    min: [1, 'Minimum deposit amount is ₹1']
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  requestDate: {
    type: Date,
    default: Date.now,
    required: true
  },
  processedDate: {
    type: Date
  },
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  rejectionReason: {
    type: String,
    trim: true,
    maxlength: [500, 'Rejection reason cannot exceed 500 characters']
  },
  paymentMethod: {
    type: String,
    enum: ['bank_transfer', 'upi', 'cash', 'other']
  },
  transactionId: {
    type: String,
    trim: true
  },
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for better query performance
depositSchema.index({ investorId: 1, status: 1 });
depositSchema.index({ status: 1, requestDate: 1 });
depositSchema.index({ processedBy: 1 });
depositSchema.index({ isDeleted: 1 });

// Virtual for processing time in hours
depositSchema.virtual('processingTimeHours').get(function() {
  if (!this.processedDate) return null;
  const diffTime = Math.abs(this.processedDate - this.requestDate);
  return Math.ceil(diffTime / (1000 * 60 * 60));
});

export default mongoose.model('Deposit', depositSchema); 