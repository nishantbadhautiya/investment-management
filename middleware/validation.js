import { body, param, validationResult } from 'express-validator';

// Handle validation errors
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// Validate user registration
export const validateUserRegistration = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('role')
    .optional()
    .isIn(['admin', 'user'])
    .withMessage('Role must be either admin or user'),
  handleValidationErrors
];

// Validate user login
export const validateUserLogin = [
  body('username')
    .trim()
    .notEmpty()
    .withMessage('Username is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

// Validate profile update
export const validateProfileUpdate = [
  body('username')
    .optional()
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  body('password')
    .optional()
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  handleValidationErrors
];

// Validate user status update (admin only)
export const validateUserStatusUpdate = [
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
  body('role')
    .optional()
    .isIn(['admin', 'user'])
    .withMessage('Role must be either admin or user'),
  handleValidationErrors
];

// Validate ID parameter
export const validateId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid ID format'),
  handleValidationErrors
];

// Validate search query
export const validateSearchQuery = [
  body('query')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Search query cannot be empty'),
  handleValidationErrors
];

// Investment Plan validation
export const validateInvestmentPlan = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Plan name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Plan name must be between 2 and 100 characters'),
  body('status')
    .isIn(['Active', 'Inactive'])
    .withMessage('Status must be either Active or Inactive'),
  body('minInvestment')
    .isFloat({ min: 0 })
    .withMessage('Minimum investment must be a positive number'),
  body('maxInvestment')
    .isFloat({ min: 0 })
    .withMessage('Maximum investment must be a positive number'),
  body('returnMultiplier')
    .isFloat({ min: 1 })
    .withMessage('Return multiplier must be at least 1'),
  body('durationMonths')
    .isInt({ min: 1, max: 120 })
    .withMessage('Duration must be between 1 and 120 months'),
  body('roiPaymentFrequency')
    .optional()
    .isIn(['Daily', 'Weekly', 'Monthly', 'Yearly', 'End of Term'])
    .withMessage('ROI payment frequency must be one of: Daily, Weekly, Monthly, Yearly, End of Term'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  handleValidationErrors
];

// Investor validation (for creation)
export const validateInvestor = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Investor name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Investor name must be between 2 and 100 characters'),
  body('phoneNumber')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[0-9]{10}$/)
    .withMessage('Phone number must be 10 digits'),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email address'),
  body('investmentPlan')
    .isMongoId()
    .withMessage('Valid investment plan ID is required'),
  body('status')
    .isIn(['active', 'inactive'])
    .withMessage('Status must be either active or inactive'),
  body('address.street')
    .optional()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Street address must be between 2 and 200 characters'),
  body('address.city')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('City must be between 2 and 100 characters'),
  body('address.state')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('State must be between 2 and 100 characters'),
  body('address.pincode')
    .optional()
    .trim()
    .matches(/^[0-9]{6}$/)
    .withMessage('Pincode must be 6 digits'),
  body('bankDetails.accountNumber')
    .optional()
    .trim()
    .matches(/^[0-9]{9,18}$/)
    .withMessage('Bank account number must be 9-18 digits'),
  body('bankDetails.ifscCode')
    .optional()
    .trim()
    .matches(/^[A-Z]{4}0[A-Z0-9]{6}$/)
    .withMessage('Invalid IFSC code format'),
  body('bankDetails.bankName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Bank name must be between 2 and 100 characters'),
  body('bankDetails.accountHolderName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Account holder name must be between 2 and 100 characters'),
  body('totalMoneyInvested')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Total money invested must be a positive number'),
  handleValidationErrors
];

// Investor update validation (all fields optional)
export const validateInvestorUpdate = [
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Investor name cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Investor name must be between 2 and 100 characters'),
  body('phoneNumber')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Phone number cannot be empty')
    .matches(/^[0-9]{10}$/)
    .withMessage('Phone number must be 10 digits'),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email address'),
  body('investmentPlan')
    .optional()
    .isMongoId()
    .withMessage('Valid investment plan ID is required'),
  body('status')
    .optional()
    .isIn(['active', 'inactive'])
    .withMessage('Status must be either active or inactive'),
  body('joinDate')
    .optional()
    .isISO8601()
    .withMessage('Join date must be a valid date'),
  body('address.street')
    .optional()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Street address must be between 2 and 200 characters'),
  body('address.city')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('City must be between 2 and 100 characters'),
  body('address.state')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('State must be between 2 and 100 characters'),
  body('address.pincode')
    .optional()
    .trim()
    .matches(/^[0-9]{6}$/)
    .withMessage('Pincode must be 6 digits'),
  body('bankDetails.accountNumber')
    .optional()
    .trim()
    .matches(/^[0-9]{9,18}$/)
    .withMessage('Bank account number must be 9-18 digits'),
  body('bankDetails.ifscCode')
    .optional()
    .trim()
    .matches(/^[A-Z]{4}0[A-Z0-9]{6}$/)
    .withMessage('Invalid IFSC code format'),
  body('bankDetails.bankName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Bank name must be between 2 and 100 characters'),
  body('bankDetails.accountHolderName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Account holder name must be between 2 and 100 characters'),
  body('totalMoneyInvested')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Total money invested must be a positive number'),
  handleValidationErrors
];

// Investment validation
export const validateInvestment = [
  body('investorId')
    .isMongoId()
    .withMessage('Invalid investor ID'),
  body('planId')
    .isMongoId()
    .withMessage('Invalid plan ID'),
  body('amount')
    .isFloat({ min: 1000 })
    .withMessage('Amount must be at least ₹1,000'),
  body('investmentDate')
    .optional()
    .isISO8601()
    .withMessage('Investment date must be a valid date'),
  handleValidationErrors
];



// Credit amount validation
export const validateCreditAmount = [
  body('amount')
    .isFloat({ min: 1 })
    .withMessage('Amount must be a positive number'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters'),
  handleValidationErrors
];

// Investor signup validation (same as admin investor creation but with password required)
export const validateInvestorSignup = [
  body('phoneNumber')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please enter a valid 10-digit Indian phone number'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('name')
    .notEmpty()
    .withMessage('Name is required')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .notEmpty()
    .withMessage('Email is required')
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email address'),
  body('investmentPlan')
    .optional()
    .isMongoId()
    .withMessage('Valid investment plan ID is required'),
  body('status')
    .optional()
    .isIn(['active', 'inactive'])
    .withMessage('Status must be either active or inactive'),
  body('totalMoneyInvested')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Total money invested must be a positive number'),
  body('address.street')
    .optional()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Street address must be between 2 and 200 characters'),
  body('address.city')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('City must be between 2 and 100 characters'),
  body('address.state')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('State must be between 2 and 100 characters'),
  body('address.pincode')
    .optional()
    .trim()
    .matches(/^[0-9]{6}$/)
    .withMessage('Pincode must be 6 digits'),
  body('bankDetails.accountNumber')
    .optional()
    .trim()
    .matches(/^[0-9]{9,18}$/)
    .withMessage('Bank account number must be 9-18 digits'),
  body('bankDetails.ifscCode')
    .optional()
    .trim()
    .matches(/^[A-Z]{4}0[A-Z0-9]{6}$/)
    .withMessage('Invalid IFSC code format'),
  body('bankDetails.bankName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Bank name must be between 2 and 100 characters'),
  body('bankDetails.accountHolderName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Account holder name must be between 2 and 100 characters'),
  handleValidationErrors
];

// Investor login validation
export const validateInvestorLogin = [
  body('phoneNumber')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please enter a valid 10-digit Indian phone number'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

// Deposit request validation
export const validateDepositRequest = [
  body('amount')
    .isFloat({ min: 1 })
    .withMessage('Amount must be a positive number'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters'),
  handleValidationErrors
];

// Withdrawal request validation
export const validateWithdrawalRequest = [
  body('amount')
    .isFloat({ min: 1 })
    .withMessage('Amount must be a positive number'),
  handleValidationErrors
];

// Deposit/Withdrawal approval validation
export const validateApprovalRequest = [
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters'),
  handleValidationErrors
];

// Deposit/Withdrawal rejection validation
export const validateRejectionRequest = [
  body('rejectionReason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Rejection reason cannot exceed 500 characters'),
  handleValidationErrors
]; 