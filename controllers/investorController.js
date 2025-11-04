import Investor from '../models/Investor.js';
import Investment from '../models/Investment.js';
import InvestmentPlan from '../models/InvestmentPlan.js';
import moment from 'moment';
import Deposit from '../models/Deposit.js';
import Withdrawal from '../models/Withdrawal.js';

// Utility function to calculate total returns based on investment plan and transactions
const calculateTotalReturns = async (investor) => {
  try {
      if (!investor.investmentPlans || investor.investmentPlans.length === 0) return 0;
  
  const plan = await InvestmentPlan.findById(investor.investmentPlans[0]);
    if (!plan) return 0;
    
    let totalReturns = 0;
    const { returnMultiplier, roiPaymentFrequency, durationMonths } = plan;
    
    // Get all credit transactions (investments)
    const creditTransactions = investor.transactions.filter(t => t.type === 'credit');
    
    for (const transaction of creditTransactions) {
      const investmentAmount = transaction.amount;
      const investmentDate = moment(transaction.date);
      const currentDate = moment();
      
      // Calculate time elapsed since investment
      const monthsElapsed = currentDate.diff(investmentDate, 'months', true);
      
      // Calculate returns based on frequency
      let returns = 0;
      
      switch (roiPaymentFrequency) {
        case 'Daily':
          // Daily returns (Mon-Fri only)
          const businessDays = calculateBusinessDays(investmentDate, currentDate);
          const dailyRate = (returnMultiplier - 1) / (durationMonths * 30); // Approximate daily rate
          returns = investmentAmount * dailyRate * businessDays;
          break;
          
        case 'Weekly':
          // Weekly returns
          const weeksElapsed = currentDate.diff(investmentDate, 'weeks', true);
          const weeklyRate = (returnMultiplier - 1) / (durationMonths * 4); // Approximate weekly rate
          returns = investmentAmount * weeklyRate * weeksElapsed;
          break;
          
        case 'Monthly':
          // Monthly returns
          const monthlyRate = (returnMultiplier - 1) / durationMonths;
          returns = investmentAmount * monthlyRate * monthsElapsed;
          break;
          
        case 'Yearly':
          // Yearly returns
          const yearsElapsed = currentDate.diff(investmentDate, 'years', true);
          const yearlyRate = (returnMultiplier - 1) / (durationMonths / 12); // Convert months to years
          returns = investmentAmount * yearlyRate * yearsElapsed;
          break;
          
        case 'End of Term':
          // Returns only at the end of term
          if (monthsElapsed >= durationMonths) {
            returns = investmentAmount * (returnMultiplier - 1);
          }
          break;
          
        default:
          // Default to monthly calculation
          const defaultMonthlyRate = (returnMultiplier - 1) / durationMonths;
          returns = investmentAmount * defaultMonthlyRate * monthsElapsed;
      }
      
      // Cap returns at maximum possible returns
      const maxReturns = investmentAmount * (returnMultiplier - 1);
      returns = Math.min(returns, maxReturns);
      
      totalReturns += returns;
    }
    
    return Math.round(totalReturns * 100) / 100; // Round to 2 decimal places
  } catch (error) {
    console.error('Calculate returns error:', error);
    return 0;
  }
};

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

// Utility: Get all business days between two dates (excluding Sat/Sun)
function getBusinessDays(start, end) {
  const days = [];
  let current = moment(start).startOf('day');
  const last = moment(end).startOf('day');
  while (current.isSameOrBefore(last)) {
    const day = current.day();
    if (day !== 0 && day !== 6) days.push(current.clone());
    current.add(1, 'day');
  }
  return days;
}



function countWeekends(fromDateStr) {
  const startDate = new Date(fromDateStr);  // given input
  const endDate = new Date();              // current date/time

  // Ensure startDate <= endDate
  if (startDate > endDate) {
    [startDate, endDate] = [endDate, startDate];
  }

  let weekendCount = 0;
  let current = new Date(startDate);

  while (current <= endDate) {
    const day = current.getDay(); // 0=Sunday, 6=Saturday
    if (day === 0 || day === 6) {
      weekendCount++;
    }
    current.setDate(current.getDate() + 1); // move to next day
  }

  return weekendCount;
}

function daysInCurrentMonth() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0 = Jan, 11 = Dec

  // Create a date for the 0th day of next month
  return new Date(year, month + 1, 0).getDate();
}

// GET /api/investor/:id/roi
const getInvestorROI = async (req, res) => {
  try {
    const investorId = req.params.id;
    // Fetch investor and their plans
    const investor = await Investor.findById(investorId).populate('investmentPlans');
    if (!investor) return res.status(404).json({ status: 'error', message: 'Investor not found' });

    // Fetch all approved deposits and withdrawals
    const deposits = await Deposit.find({ investorId, status: 'approved', isDeleted: false }).sort({ requestDate: 1 });
    const withdrawals = await Withdrawal.find({ investorId, status: 'approved', isDeleted: false }).sort({ requestDate: 1 });

    // Prepare withdrawals as a queue
    let withdrawalQueue = withdrawals.map(w => ({ amount: w.amount, date: w.requestDate }));

    let totalROI = 0;
    let totalInvested = 0;

    // Calculate total deposits and withdrawals
    const totalDeposits = deposits.reduce((sum, d) => sum + d.amount, 0);
    const totalWithdrawals = withdrawals.reduce((sum, w) => sum + w.amount, 0);
    
    // Calculate totalInvested as totalDeposits - totalWithdrawals
    totalInvested = Math.max(0, totalDeposits - totalWithdrawals);

    const plan = await InvestmentPlan.findById(investor.investmentPlans[0]);
    const durationMonth = plan.durationMonths;
    const returnMultiplier = plan.returnMultiplier;

    // calcuate ROI 
    for (const deposit of deposits) {
      // get number of days between deposit request date and current date
      let number_of_days = moment(deposit.requestDate).diff(moment(), 'days');
      number_of_days = number_of_days - 1; 
      number_of_days = Math.abs(number_of_days);
      console.log("Number of days: ", number_of_days);
      console.log(deposit.requestDate);
      const holidays = countWeekends(deposit.requestDate);
      console.log("Holidays: ", holidays);
      const business_days = number_of_days - holidays;
      console.log("business_days: ", business_days)
      
      const full_roi = deposit.amount * returnMultiplier; 
      console.log("FUll roi: ", full_roi)
      const per_month_roi = full_roi / durationMonth;
      console.log("Per month ROI : ", per_month_roi)

      const month_days = daysInCurrentMonth();
      console.log("MONTH DAYS: ", month_days)
      const daily_roi = per_month_roi / (month_days - holidays);
      console.log("Daily roi is: ", daily_roi)
      console.log(daily_roi) // 434
      const totalroi = daily_roi * (business_days);
      console.log("TOTAL ROI IS: ", totalroi); 
      console.log(per_month_roi, number_of_days, daily_roi);
      totalROI += totalroi;
      
      // const per_day_roi = per_month_roi / 30;
      // const business_days_roi = per_day_roi * business_days;
      // console.log(deposit.amount, durationMonth, returnMultiplier, business_days, business_days_roi); 
      // totalROI += business_days_roi;
    }

    const roundedROI = Math.round(totalROI * 100) / 100;
    const netbalance = totalInvested + roundedROI;

    res.json({
      status: 'success',
      investorId,
      totalInvested,
      totalDeposits,
      totalWithdrawals,
      totalROI: roundedROI,
      netbalance: netbalance,
      // perDay: perDayDetails // Optional: remove if too large
    });
  } catch (error) {
    console.error('ROI calculation error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to calculate ROI', error: error.message });
  }
};

// Get all investors with search and filtering
const getAllInvestors = async (req, res) => {
  try {
    const { 
      search, 
      status, 
      investmentPlan,
      page = 1, 
      limit = 10,
      sortBy = 'joinDate',
      sortOrder = 'desc'
    } = req.query;
    
    const query = { isDeleted: false };
    
    // Search functionality
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (status) {
      query.status = status;
    }
    
    if (investmentPlan) {
      query.investmentPlans = investmentPlan;
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    const investors = await Investor.find(query)
      .populate('investmentPlans', 'name status minInvestment maxInvestment returnMultiplier durationMonths roiPaymentFrequency')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));
    
    // Calculate returns for each investor
    const investorsWithReturns = await Promise.all(
      investors.map(async (investor) => {
        const totalReturns = await calculateTotalReturns(investor);
        const investorObj = investor.toObject();
        return {
          ...investorObj,
          totalReturns
        };
      })
    );
    
    const total = await Investor.countDocuments(query);
    
    res.status(200).json({
      status: 'success',
      data: investorsWithReturns,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get investors error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch investors',
      error: error.message
    });
  }
};

// Get single investor by ID
const getInvestorById = async (req, res) => {
  try {
    const investor = await Investor.findOne({ 
      _id: req.params.id, 
      isDeleted: false 
    }).populate('investmentPlans', 'name status minInvestment maxInvestment returnMultiplier durationMonths roiPaymentFrequency');
    
    if (!investor) {
      return res.status(404).json({
        status: 'error',
        message: 'Investor not found'
      });
    }
    
    // Calculate returns for the investor
    const totalReturns = await calculateTotalReturns(investor);
    const investorObj = investor.toObject();
    
    res.status(200).json({
      status: 'success',
      data: {
        ...investorObj,
        totalReturns
      }
    });
  } catch (error) {
    console.error('Get investor error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch investor',
      error: error.message
    });
  }
};

// Create new investor
const createInvestor = async (req, res) => {
  try {
    const {
      name,
      phoneNumber,
      email,
      investmentPlan,
      address,
      bankDetails,
      totalMoneyInvested = 0,
      status = 'active'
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
    
    // Check if phone number already exists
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
    
    // Populate investment plan details for response
    await investor.populate('investmentPlans', 'name status minInvestment maxInvestment returnMultiplier durationMonths roiPaymentFrequency');
    
    // Calculate returns for the new investor
    const totalReturns = await calculateTotalReturns(investor);
    const investorObj = investor.toObject();
    
    res.status(201).json({
      status: 'success',
      message: 'Investor created successfully',
      data: {
        ...investorObj,
        totalReturns
      }
    });
  } catch (error) {
    console.error('Create investor error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to create investor',
      error: error.message
    });
  }
};

// Update investor
const updateInvestor = async (req, res) => {
  try {
    const {
      name,
      phoneNumber,
      email,
      joinDate,
      investmentPlan,
      address,
      bankDetails,
      totalMoneyInvested,
      status
    } = req.body;
    
    const investor = await Investor.findOne({ 
      _id: req.params.id, 
      isDeleted: false 
    });
    
    if (!investor) {
      return res.status(404).json({
        status: 'error',
        message: 'Investor not found'
      });
    }
    
    // Check if investment plan exists (if being updated)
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
    
    // Check if phone number is being changed and if it already exists
    if (phoneNumber && phoneNumber !== investor.phoneNumber) {
      const existingInvestor = await Investor.findOne({ 
        phoneNumber, 
        isDeleted: false,
        _id: { $ne: req.params.id }
      });
      
      if (existingInvestor) {
        return res.status(400).json({
          status: 'error',
          message: 'Investor with this phone number already exists'
        });
      }
    }
    
    // Update all fields that are provided in the request
    if (name !== undefined) investor.name = name;
    if (phoneNumber !== undefined) investor.phoneNumber = phoneNumber;
    if (email !== undefined) investor.email = email;
    if (joinDate !== undefined) investor.joinDate = new Date(joinDate);
    if (investmentPlan !== undefined) investor.investmentPlans = [investmentPlan];
    if (status !== undefined) investor.status = status;
    if (totalMoneyInvested !== undefined) investor.totalMoneyInvested = totalMoneyInvested;
    
    // Update address fields individually to allow partial updates
    if (address !== undefined) {
      if (address.street !== undefined) investor.address.street = address.street;
      if (address.city !== undefined) investor.address.city = address.city;
      if (address.state !== undefined) investor.address.state = address.state;
      if (address.pincode !== undefined) investor.address.pincode = address.pincode;
    }
    
    // Update bank details fields individually to allow partial updates
    if (bankDetails !== undefined) {
      if (bankDetails.accountNumber !== undefined) investor.bankDetails.accountNumber = bankDetails.accountNumber;
      if (bankDetails.ifscCode !== undefined) investor.bankDetails.ifscCode = bankDetails.ifscCode;
      if (bankDetails.bankName !== undefined) investor.bankDetails.bankName = bankDetails.bankName;
      if (bankDetails.accountHolderName !== undefined) investor.bankDetails.accountHolderName = bankDetails.accountHolderName;
    }
    
    await investor.save();
    
    // Populate investment plan details for response
    await investor.populate('investmentPlans', 'name status minInvestment maxInvestment returnMultiplier durationMonths roiPaymentFrequency');
    
    // Calculate returns for the updated investor
    const totalReturns = await calculateTotalReturns(investor);
    const investorObj = investor.toObject();
    
    res.status(200).json({
      status: 'success',
      message: 'Investor updated successfully',
      data: {
        ...investorObj,
        totalReturns
      }
    });
  } catch (error) {
    console.error('Update investor error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update investor',
      error: error.message
    });
  }
};

// Miscellaneous: Update bank details and select multiple investment plans
const updateInvestorMisc = async (req, res) => {
  try {
    const { bankDetails, investmentPlans } = req.body;
    const investor = await Investor.findOne({ _id: req.params.id, isDeleted: false });
    if (!investor) {
      return res.status(404).json({ status: 'error', message: 'Investor not found' });
    }
    // Update bank details if provided
    if (bankDetails !== undefined) {
      if (bankDetails.accountNumber !== undefined) investor.bankDetails.accountNumber = bankDetails.accountNumber;
      if (bankDetails.ifscCode !== undefined) investor.bankDetails.ifscCode = bankDetails.ifscCode;
      if (bankDetails.bankName !== undefined) investor.bankDetails.bankName = bankDetails.bankName;
      if (bankDetails.accountHolderName !== undefined) investor.bankDetails.accountHolderName = bankDetails.accountHolderName;
    }
    // Update investment plans if provided
    if (investmentPlans !== undefined) {
      // Validate all plan IDs
      const validPlans = await InvestmentPlan.find({ _id: { $in: investmentPlans }, isDeleted: false });
      if (validPlans.length !== investmentPlans.length) {
        return res.status(400).json({ status: 'error', message: 'One or more investment plans not found' });
      }
      investor.investmentPlans = investmentPlans;
    }
    await investor.save();
    await investor.populate('investmentPlans', 'name status minInvestment maxInvestment returnMultiplier durationMonths roiPaymentFrequency');
    res.status(200).json({
      status: 'success',
      message: 'Investor miscellaneous details updated successfully',
      data: investor
    });
  } catch (error) {
    console.error('Update investor misc error:', error);
    res.status(500).json({ status: 'error', message: 'Failed to update investor miscellaneous details', error: error.message });
  }
};

// Delete investor (soft delete)
const deleteInvestor = async (req, res) => {
  try {
    const investor = await Investor.findOne({ 
      _id: req.params.id, 
      isDeleted: false 
    });
    
    if (!investor) {
      return res.status(404).json({
        status: 'error',
        message: 'Investor not found'
      });
    }
    
    investor.isDeleted = true;
    await investor.save();
    
    res.status(200).json({
      status: 'success',
      message: 'Investor deleted successfully'
    });
  } catch (error) {
    console.error('Delete investor error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete investor',
      error: error.message
    });
  }
};

// Get investor statistics
const getInvestorStats = async (req, res) => {
  try {
    const startOfMonth = moment().startOf('month').toDate();
    const endOfMonth = moment().endOf('month').toDate();
    const startOfLastMonth = moment().subtract(1, 'month').startOf('month').toDate();
    const endOfLastMonth = moment().subtract(1, 'month').endOf('month').toDate();
    
    // Total investors
    const totalInvestors = await Investor.countDocuments({ isDeleted: false });
    
    // Active investors
    const activeInvestors = await Investor.countDocuments({ 
      status: 'active', 
      isDeleted: false 
    });
    
    // This month's new investors
    const thisMonthInvestors = await Investor.countDocuments({
      joinDate: { $gte: startOfMonth, $lte: endOfMonth },
      isDeleted: false
    });
    
    // Last month's total investment
    const lastMonthInvestment = await Investment.aggregate([
      { 
        $match: { 
          isDeleted: false,
          investmentDate: { $gte: startOfLastMonth, $lte: endOfLastMonth } 
        } 
      },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    // This month's total investment
    const thisMonthInvestment = await Investment.aggregate([
      { 
        $match: { 
          isDeleted: false,
          investmentDate: { $gte: startOfMonth, $lte: endOfMonth } 
        } 
      },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    // Calculate growth rate
    const lastMonthTotal = lastMonthInvestment[0]?.total || 0;
    const thisMonthTotal = thisMonthInvestment[0]?.total || 0;
    const growthRate = lastMonthTotal > 0 
      ? ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100 
      : 0;
    
    res.status(200).json({
      status: 'success',
      data: {
        totalInvestors,
        activeInvestors,
        thisMonthInvestors,
        growthRate: Math.round(growthRate * 100) / 100
      }
    });
  } catch (error) {
    console.error('Investor stats error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch investor statistics',
      error: error.message
    });
  }
};

// Search investors by various criteria
const searchInvestors = async (req, res) => {
  try {
    const { 
      search, 
      status, 
      investmentPlan,
      minInvestment, 
      maxInvestment,
      joinDateFrom,
      joinDateTo,
      page = 1, 
      limit = 10 
    } = req.query;
    
    const query = { isDeleted: false };
    
    // Text search
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status) {
      query.status = status;
    }
    
    // Investment plan filter
    if (investmentPlan) {
      query.investmentPlans = investmentPlan;
    }
    
    // Investment range filter
    if (minInvestment || maxInvestment) {
      query.totalMoneyInvested = {};
      if (minInvestment) query.totalMoneyInvested.$gte = parseFloat(minInvestment);
      if (maxInvestment) query.totalMoneyInvested.$lte = parseFloat(maxInvestment);
    }
    
    // Join date range filter
    if (joinDateFrom || joinDateTo) {
      query.joinDate = {};
      if (joinDateFrom) query.joinDate.$gte = new Date(joinDateFrom);
      if (joinDateTo) query.joinDate.$lte = new Date(joinDateTo);
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const investors = await Investor.find(query)
      .populate('investmentPlans', 'name status minInvestment maxInvestment returnMultiplier durationMonths roiPaymentFrequency')
      .sort({ joinDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    // Calculate returns for each investor
    const investorsWithReturns = await Promise.all(
      investors.map(async (investor) => {
        const totalReturns = await calculateTotalReturns(investor);
        const investorObj = investor.toObject();
        return {
          ...investorObj,
          totalReturns
        };
      })
    );
    
    const total = await Investor.countDocuments(query);
    
    res.status(200).json({
      status: 'success',
      data: investorsWithReturns,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Search investors error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to search investors',
      error: error.message
    });
  }
};

// Credit amount to investor
const creditAmount = async (req, res) => {
  try {
    const { amount, notes } = req.body;
    const { id } = req.params;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Amount must be a positive number'
      });
    }
    
    const investor = await Investor.findOne({ 
      _id: id, 
      isDeleted: false 
    });
    
    if (!investor) {
      return res.status(404).json({
        status: 'error',
        message: 'Investor not found'
      });
    }
    
    // Update total money invested
    investor.totalMoneyInvested += parseFloat(amount);
    
    // Add transaction history (optional - you can create a separate Transaction model later)
    if (!investor.transactions) {
      investor.transactions = [];
    }
    
    investor.transactions.push({
      type: 'credit',
      amount: parseFloat(amount),
      date: new Date(),
      notes: notes || 'Amount credited',
      processedBy: req.user?.username || 'System'
    });
    
    await investor.save();
    
    // Populate investment plan details for response
    await investor.populate('investmentPlans', 'name status minInvestment maxInvestment returnMultiplier durationMonths');
    
    res.status(200).json({
      status: 'success',
      message: `₹${amount} credited successfully to ${investor.name}`,
      data: {
        investor,
        creditedAmount: parseFloat(amount),
        newTotalInvested: investor.totalMoneyInvested
      }
    });
  } catch (error) {
    console.error('Credit amount error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to credit amount',
      error: error.message
    });
  }
};

// Debit amount from investor (for withdrawals)
const debitAmount = async (req, res) => {
  try {
    const { amount, notes, withdrawalId } = req.body;
    const { id } = req.params;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Amount must be a positive number'
      });
    }
    
    const investor = await Investor.findOne({ 
      _id: id, 
      isDeleted: false 
    });
    
    if (!investor) {
      return res.status(404).json({
        status: 'error',
        message: 'Investor not found'
      });
    }
    
    // Check if investor has sufficient balance
    if (investor.totalMoneyInvested < amount) {
      return res.status(400).json({
        status: 'error',
        message: 'Insufficient balance. Available balance: ₹' + investor.totalMoneyInvested
      });
    }
    
    // Update total money invested
    investor.totalMoneyInvested -= parseFloat(amount);
    
    // Add transaction history
    if (!investor.transactions) {
      investor.transactions = [];
    }
    
    investor.transactions.push({
      type: 'debit',
      amount: parseFloat(amount),
      date: new Date(),
      notes: notes || `Withdrawal request - ${withdrawalId ? 'ID: ' + withdrawalId : ''}`,
      processedBy: req.user?.username || 'System'
    });
    
    await investor.save();
    
    // Populate investment plan details for response
    await investor.populate('investmentPlans', 'name status minInvestment maxInvestment returnMultiplier durationMonths');
    
    res.status(200).json({
      status: 'success',
      message: `₹${amount} debited successfully from ${investor.name}`,
      data: {
        investor,
        debitedAmount: parseFloat(amount),
        newTotalInvested: investor.totalMoneyInvested,
        withdrawalId: withdrawalId
      }
    });
  } catch (error) {
    console.error('Debit amount error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to debit amount',
      error: error.message
    });
  }
};

// Get investor transaction history
const getInvestorTransactions = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10, type } = req.query;
    
    const investor = await Investor.findOne({ 
      _id: id, 
      isDeleted: false 
    }).populate('investmentPlans', 'name status');
    
    if (!investor) {
      return res.status(404).json({
        status: 'error',
        message: 'Investor not found'
      });
    }
    
    let transactions = investor.transactions || [];
    
    // Filter by transaction type if specified
    if (type) {
      transactions = transactions.filter(t => t.type === type);
    }
    
    // Sort by date (newest first)
    transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const paginatedTransactions = transactions.slice(skip, skip + parseInt(limit));
    
    res.status(200).json({
      status: 'success',
      data: {
        investor: {
          _id: investor._id,
          name: investor.name,
          phoneNumber: investor.phoneNumber,
          totalMoneyInvested: investor.totalMoneyInvested,
          totalReturns: investor.totalReturns,
          investmentPlans: investor.investmentPlans
        },
        transactions: paginatedTransactions,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(transactions.length / parseInt(limit)),
          totalItems: transactions.length,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get investor transactions error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch investor transactions',
      error: error.message
    });
  }
};

export {
  getAllInvestors,
  getInvestorById,
  createInvestor,
  updateInvestor,
  deleteInvestor,
  getInvestorStats,
  searchInvestors,
  creditAmount,
  debitAmount,
  getInvestorTransactions,
  updateInvestorMisc,
  getInvestorROI
}; 