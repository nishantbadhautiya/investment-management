import mongoose from 'mongoose';

const investorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: false,
    trim: true,
    minlength: [2, 'Name must be at least 2 characters long'],
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required'],
    unique: true,
    match: [/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian phone number']
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email address']
  },
  joinDate: {
    type: Date,
    default: Date.now,
    required: true
  },
  totalMoneyInvested: {
    type: Number,
    default: 0,
    min: [0, 'Total money invested cannot be negative']
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active',
    required: true
  },
  investmentPlans: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InvestmentPlan',
    required: false
  }],
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String
  },
  bankDetails: {
    accountNumber: String,
    ifscCode: String,
    bankName: String,
    accountHolderName: String
  },
  isDeleted: {
    type: Boolean,
    default: false
  },
  transactions: [{
    type: {
      type: String,
      enum: ['credit', 'debit', 'return'],
      required: true
    },
    amount: {
      type: Number,
      required: true,
      min: [0, 'Amount cannot be negative']
    },
    date: {
      type: Date,
      default: Date.now
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters']
    },
    processedBy: {
      type: String,
      trim: true,
      maxlength: [100, 'Processed by cannot exceed 100 characters']
    }
  }]
}, {
  timestamps: true
});

// Indexes for better query performance
investorSchema.index({ status: 1, isDeleted: 1 });
investorSchema.index({ phoneNumber: 1 });
investorSchema.index({ name: 1 });
investorSchema.index({ joinDate: 1 });

// Virtual for ROI percentage (will be calculated dynamically)
investorSchema.virtual('roiPercentage').get(function() {
  if (this.totalMoneyInvested === 0) return 0;
  // This will be calculated dynamically based on transactions
  return 0;
});

// Pre-save middleware to validate data
investorSchema.pre('save', function(next) {
  if (this.phoneNumber) {
    this.phoneNumber = this.phoneNumber.replace(/\s/g, '');
  }
  next();
});

export default mongoose.model('Investor', investorSchema); 