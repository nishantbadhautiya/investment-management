import mongoose from 'mongoose';

const investmentPlanSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Plan name is required'],
    trim: true,
    unique: true
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive'],
    default: 'Active',
    required: true
  },
  minInvestment: {
    type: Number,
    required: [true, 'Minimum investment amount is required'],
    min: [0, 'Minimum investment cannot be negative']
  },
  maxInvestment: {
    type: Number,
    required: [true, 'Maximum investment amount is required'],
    min: [0, 'Maximum investment cannot be negative']
  },
  returnMultiplier: {
    type: Number,
    required: [true, 'Return multiplier is required'],
    min: [1, 'Return multiplier must be at least 1']
  },
  durationMonths: {
    type: Number,
    required: [true, 'Duration in months is required'],
    min: [1, 'Duration must be at least 1 month']
  },
  roiPaymentFrequency: {
    type: String,
    enum: ['Daily', 'Weekly', 'Monthly', 'Yearly', 'End of Term'],
    default: 'End of Term'
  },
  description: {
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

// Index for better query performance
investmentPlanSchema.index({ status: 1, isDeleted: 1 });
investmentPlanSchema.index({ name: 1 });

// Virtual for investment range
investmentPlanSchema.virtual('investmentRange').get(function() {
  if (this.maxInvestment === Number.MAX_SAFE_INTEGER) {
    return `₹${this.minInvestment.toLocaleString()} and above`;
  }
  return `₹${this.minInvestment.toLocaleString()} - ₹${this.maxInvestment.toLocaleString()}`;
});

// Virtual for return description
investmentPlanSchema.virtual('returnDescription').get(function() {
  return `${this.returnMultiplier}x Return In ${this.durationMonths} Months`;
});

// Pre-save middleware to validate investment range
investmentPlanSchema.pre('save', function(next) {
  if (this.minInvestment >= this.maxInvestment) {
    return next(new Error('Minimum investment must be less than maximum investment'));
  }
  next();
});

export default mongoose.model('InvestmentPlan', investmentPlanSchema); 