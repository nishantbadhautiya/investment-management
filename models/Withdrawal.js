import mongoose from 'mongoose';

const withdrawalSchema = new mongoose.Schema({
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
    required: [true, 'Withdrawal amount is required'],
    min: [1, 'Minimum withdrawal amount is ₹1']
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
  withdrawalMethod: {
    type: String,
    enum: ['bank_transfer', 'upi', 'cash', 'other']
  },
  bankDetails: {
    accountNumber: String,
    ifscCode: String,
    bankName: String,
    accountHolderName: String
  },
  upiId: {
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
withdrawalSchema.index({ investorId: 1, status: 1 });
withdrawalSchema.index({ status: 1, requestDate: 1 });
withdrawalSchema.index({ processedBy: 1 });
withdrawalSchema.index({ isDeleted: 1 });

// Virtual for processing time in hours
withdrawalSchema.virtual('processingTimeHours').get(function() {
  if (!this.processedDate) return null;
  const diffTime = Math.abs(this.processedDate - this.requestDate);
  return Math.ceil(diffTime / (1000 * 60 * 60));
});

export default mongoose.model('Withdrawal', withdrawalSchema); 