import jwt from 'jsonwebtoken';
import moment from 'moment';
import InvestorAuth from '../models/InvestorAuth.js';
import Investor from '../models/Investor.js';
import Investment from '../models/Investment.js';
import Deposit from '../models/Deposit.js';
import Withdrawal from '../models/Withdrawal.js';
import InvestmentPlan from '../models/InvestmentPlan.js';

// Helper function to calculate business days (Mon-Fri)
const calculateBusinessDays = (startDate, endDate) => {
  let businessDays = 0;
  const current = moment(startDate);
  const end = moment(endDate);
  
  while (current.isSameOrBefore(end, 'day')) {
    const dayOfWeek = current.day();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Not Sunday (0) or Saturday (6)
      businessDays++;
    }
    current.add(1, 'day');
  }
  
  return businessDays;
};

// Generate JWT token
const generateToken = (investorId) => {
  return jwt.sign(
    { investorId, type: 'investor' },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// Investor signup
export const investorSignup = async (req, res) => {
  try {
    const {
      name,
      phoneNumber,
      email,
      investmentPlan,
      address,
      bankDetails,
      totalMoneyInvested = 0,
      status = 'inactive',
      password
    } = req.body;

    // Check if investment plan exists
    if (investmentPlan) {
      const planExists = await InvestmentPlan.findOne({ 
        _id: investmentPlan, 
        isDeleted: false 
      });
      
      if (!planExists) {
        return res.status(400).json({
          status: 'error',
          message: 'Investment plan not found'
        });
      }
    }

    // Check if phone number already exists in Investor collection
    const existingInvestor = await Investor.findOne({ 
      phoneNumber, 
      isDeleted: false 
    });
    
    if (existingInvestor) {
      return res.status(400).json({
        status: 'error',
        message: 'Investor with this phone number already exists'
      });
    }

    // Check if phone number already exists in InvestorAuth collection
    const existingAuth = await InvestorAuth.findOne({ phoneNumber });
    if (existingAuth) {
      return res.status(400).json({
        status: 'error',
        message: 'Phone number already exists'
      });
    }

    // Create investor (same as admin creation)
    const investor = new Investor({
      name,
      phoneNumber,
      email,
      investmentPlans: investmentPlan ? [investmentPlan] : [],
      address,
      bankDetails,
      totalMoneyInvested,
      status
    });

    await investor.save();

    // Create investor auth
    const investorAuth = new InvestorAuth({
      investorId: investor._id,
      name,
      email,
      phoneNumber,
      password
    });

    await investorAuth.save();

    // Populate investment plan details for response
    await investor.populate('investmentPlans', 'name status minInvestment maxInvestment returnMultiplier durationMonths roiPaymentFrequency');

    // Generate token
    const token = generateToken(investor._id);

    res.status(201).json({
      status: 'success',
      message: 'Investor registered successfully',
      data: {
        token,
        investor: {
          id: investor._id,
          name: investor.name,
          phoneNumber: investor.phoneNumber,
          email: investor.email,
          joinDate: investor.joinDate,
          investmentPlans: investor.investmentPlans
        }
      }
    });

  } catch (error) {
    console.error('Investor signup error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to register investor',
      error: error.message
    });
  }
};

// Investor login
export const investorLogin = async (req, res) => {
  try {
    const { phoneNumber, password } = req.body;

    // Find investor auth
    const investorAuth = await InvestorAuth.findOne({ phoneNumber, isActive: true })
      .populate('investorId');

    if (!investorAuth) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid credentials'
      });
    }

    // Check if account is locked
    if (investorAuth.lockUntil && investorAuth.lockUntil > Date.now()) {
      return res.status(423).json({
        status: 'error',
        message: 'Account is temporarily locked. Please try again later.'
      });
    }

    // Verify password
    const isPasswordValid = await investorAuth.comparePassword(password);
    if (!isPasswordValid) {
      // Increment login attempts
      investorAuth.loginAttempts += 1;
      
      // Lock account after 5 failed attempts for 15 minutes
      if (investorAuth.loginAttempts >= 5) {
        investorAuth.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
      }
      
      await investorAuth.save();

      return res.status(401).json({
        status: 'error',
        message: 'Invalid credentials'
      });
    }

    // Reset login attempts on successful login
    investorAuth.loginAttempts = 0;
    investorAuth.lockUntil = null;
    investorAuth.lastLogin = new Date();
    await investorAuth.save();

    // Generate token
    const token = generateToken(investorAuth.investorId._id);

    res.json({
      status: 'success',
      message: 'Login successful',
      data: {
        token,
        investor: {
          id: investorAuth.investorId._id,
          name: investorAuth.investorId.name,
          phoneNumber: investorAuth.investorId.phoneNumber,
          email: investorAuth.investorId.email,
          joinDate: investorAuth.investorId.joinDate
        }
      }
    });

  } catch (error) {
    console.error('Investor login error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to login'
    });
  }
};

// Get investor profile
export const getInvestorProfile = async (req, res) => {
  try {
    const investorId = req.investorId;

    const investor = await Investor.findById(investorId)
      .populate('investmentPlans')
      .select('-isDeleted');

    if (!investor) {
      return res.status(404).json({
        status: 'error',
        message: 'Investor not found'
      });
    }

    res.json({
      status: 'success',
      data: { investor }
    });

  } catch (error) {
    console.error('Get investor profile error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get profile'
    });
  }
};

// Update investor profile
export const updateInvestorProfile = async (req, res) => {
  try {
    const investorId = req.investorId;
    const { name, email, address, bankDetails } = req.body;

    const investor = await Investor.findById(investorId);
    if (!investor) {
      return res.status(404).json({
        status: 'error',
        message: 'Investor not found'
      });
    }

    // Update fields
    if (name) investor.name = name;
    if (email) investor.email = email;
    if (address) investor.address = address;
    if (bankDetails) investor.bankDetails = bankDetails;

    await investor.save();

    res.json({
      status: 'success',
      message: 'Profile updated successfully',
      data: { investor }
    });

  } catch (error) {
    console.error('Update investor profile error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update profile'
    });
  }
};

// Get investor dashboard data
export const getInvestorDashboard = async (req, res) => {
  try {
    const investorId = req.investorId;

    // Get investor details
    const investor = await Investor.findById(investorId)
      .populate('investmentPlans');

    if (!investor) {
      return res.status(404).json({
        status: 'error',
        message: 'Investor not found'
      });
    }

    // Get total investments (approved deposits)
    const approvedDeposits = await Deposit.find({ 
      investorId, 
      status: 'approved',
      isDeleted: false 
    });

    const totalInvestment = approvedDeposits.reduce((sum, deposit) => sum + deposit.amount, 0);

    // Get first investment date (first approved deposit)
    const firstDeposit = await Deposit.findOne({ 
      investorId, 
      status: 'approved',
      isDeleted: false 
    }).sort({ requestDate: 1 });

    const totalDays = firstDeposit 
      ? Math.ceil((Date.now() - firstDeposit.requestDate) / (1000 * 60 * 60 * 24))
      : 0;

    // Get total withdrawals
    const withdrawals = await Withdrawal.find({ 
      investorId, 
      status: 'approved',
      isDeleted: false 
    });

    const totalWithdrawals = withdrawals.reduce((sum, w) => sum + w.amount, 0);

    // Calculate total returns based on investment plans and deposits
    let totalReturns = 0;
    if (investor.investmentPlans && investor.investmentPlans.length > 0) {
      for (const deposit of approvedDeposits) {
        // Find matching investment plan for this deposit amount
        const matchingPlan = investor.investmentPlans.find(plan => 
          deposit.amount >= plan.minInvestment && deposit.amount <= plan.maxInvestment
        );
        
                 if (matchingPlan) {
           const depositDate = moment(deposit.requestDate);
           const currentDate = moment();
           const monthsElapsed = currentDate.diff(depositDate, 'months', true);
          
          // Calculate returns based on payment frequency
          let returns = 0;
          const { returnMultiplier, roiPaymentFrequency, durationMonths } = matchingPlan;
          
          switch (roiPaymentFrequency) {
            case 'Daily':
              // Calculate business days since deposit
              const businessDays = calculateBusinessDays(depositDate, currentDate);
              const dailyRate = (returnMultiplier - 1) / (durationMonths * 30);
              returns = deposit.amount * dailyRate * businessDays;
              break;
                         case 'Weekly':
               const weeksElapsed = currentDate.diff(depositDate, 'weeks', true);
               const weeklyRate = (returnMultiplier - 1) / (durationMonths * 4);
               returns = deposit.amount * weeklyRate * weeksElapsed;
               break;
            case 'Monthly':
              const monthlyRate = (returnMultiplier - 1) / durationMonths;
              returns = deposit.amount * monthlyRate * monthsElapsed;
              break;
            case 'Yearly':
               const yearsElapsed = currentDate.diff(depositDate, 'years', true);
               const yearlyRate = (returnMultiplier - 1) / (durationMonths / 12);
               returns = deposit.amount * yearlyRate * yearsElapsed;
               break;
            case 'End of Term':
              if (monthsElapsed >= durationMonths) {
                returns = deposit.amount * (returnMultiplier - 1);
              }
              break;
            default:
              const defaultMonthlyRate = (returnMultiplier - 1) / durationMonths;
              returns = deposit.amount * defaultMonthlyRate * monthsElapsed;
          }
          
          // Cap returns at maximum possible returns
          const maxReturns = deposit.amount * (returnMultiplier - 1);
          returns = Math.min(returns, maxReturns);
          
          totalReturns += returns;
        }
      }
    }

    // Calculate total profit and round all values
    const totalProfit = totalReturns - totalInvestment;
    
    // Round all monetary values to 2 decimal places
    const roundedTotalInvestment = Math.round(totalInvestment * 100) / 100;
    const roundedTotalReturns = Math.round(totalReturns * 100) / 100;
    const roundedTotalProfit = Math.round(totalProfit * 100) / 100;
    const roundedTotalWithdrawals = Math.round(totalWithdrawals * 100) / 100;

    // Get pending deposits and withdrawals
    const pendingDeposits = await Deposit.find({ 
      investorId, 
      status: 'pending',
      isDeleted: false 
    });

    const pendingWithdrawals = await Withdrawal.find({ 
      investorId, 
      status: 'pending',
      isDeleted: false 
    });

    res.json({
      status: 'success',
      data: {
        investor: {
          id: investor._id,
          name: investor.name,
          phoneNumber: investor.phoneNumber,
          email: investor.email,
          joinDate: investor.joinDate,
          investmentPlans: investor.investmentPlans
        },
        dashboard: {
          totalInvestment: roundedTotalInvestment,
          totalDays,
          totalWithdrawals: roundedTotalWithdrawals,
          totalProfit: roundedTotalProfit,
          totalReturns: roundedTotalReturns,
          pendingDeposits: pendingDeposits.length,
          pendingWithdrawals: pendingWithdrawals.length,
          activeInvestments: approvedDeposits.length
        }
      }
    });

  } catch (error) {
    console.error('Get investor dashboard error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get dashboard data'
    });
  }
};

// Get investment plans (read-only)
export const getInvestmentPlans = async (req, res) => {
  try {
    const plans = await InvestmentPlan.find({ 
      status: 'Active',
      isDeleted: false 
    })
    .select('-isDeleted -__v')
    .sort({ createdAt: -1 });

    // Add virtual fields to each plan
    const plansWithVirtuals = plans.map(plan => {
      const planObj = plan.toObject();
      planObj.investmentRange = plan.investmentRange;
      planObj.returnDescription = plan.returnDescription;
      return planObj;
    });

    res.json({
      status: 'success',
      message: 'Investment plans retrieved successfully',
      data: { 
        plans: plansWithVirtuals,
        totalPlans: plansWithVirtuals.length
      }
    });

  } catch (error) {
    console.error('Get investment plans error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get investment plans'
    });
  }
}; 