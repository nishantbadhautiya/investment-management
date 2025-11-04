import mongoose from 'mongoose';

const investmentSchema = new mongoose.Schema({
  investorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Investor',
    required: [true, 'Investor ID is required']
  },
  planId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InvestmentPlan',
    required: [true, 'Investment plan ID is required']
  },
  amount: {
    type: Number,
    required: [true, 'Investment amount is required'],
    min: [1, 'Minimum investment amount is ₹1']
  },
  investmentDate: {
    type: Date,
    default: Date.now,
    required: true
  },
  expectedReturn: {
    type: Number,
    required: true
  },
  expectedReturnDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled'],
    default: 'active'
  },
  returnsReceived: {
    type: Number,
    default: 0,
    min: [0, 'Returns received cannot be negative']
  },
  lastRoiPaymentDate: {
    type: Date
  },
  notes: {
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
investmentSchema.index({ investorId: 1, status: 1 });
investmentSchema.index({ planId: 1, status: 1 });
investmentSchema.index({ investmentDate: 1 });
investmentSchema.index({ status: 1, isDeleted: 1 });

// Virtual for remaining returns
investmentSchema.virtual('remainingReturns').get(function() {
  return this.expectedReturn - this.returnsReceived;
});

// Virtual for investment duration in days
investmentSchema.virtual('durationDays').get(function() {
  const now = new Date();
  const diffTime = Math.abs(now - this.investmentDate);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Pre-save middleware to calculate expected return
investmentSchema.pre('save', function(next) {
  if (this.isModified('amount') || this.isModified('planId')) {
    // This will be populated when we save the investment
    // The calculation will be done in the controller
  }
  next();
});

export default mongoose.model('Investment', investmentSchema); 