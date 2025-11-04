import Deposit from '../models/Deposit.js';
import Investor from '../models/Investor.js';

// Create deposit request (investor)
export const createDepositRequest = async (req, res) => {
  try {
    const investorId = req.investorId;
    const { amount, notes } = req.body;

    // Validate amount
    if (!amount || amount < 1) {
      return res.status(400).json({
        status: 'error',
        message: 'Valid amount is required (minimum ₹1)'
      });
    }

    // Check if investor exists
    const investor = await Investor.findById(investorId);
    if (!investor) {
      return res.status(404).json({
        status: 'error',
        message: 'Investor not found'
      });
    }

    // Generate unique request ID
    const requestId = `DEP${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

    // Create deposit request
    const deposit = new Deposit({
      requestId,
      investorId,
      amount,
      notes
    });

    await deposit.save();

    res.status(201).json({
      status: 'success',
      message: 'Deposit request created successfully',
      data: { deposit }
    });

  } catch (error) {
    console.error('Create deposit request error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to create deposit request'
    });
  }
};

// Get investor's deposit history
export const getInvestorDeposits = async (req, res) => {
  try {
    const investorId = req.investorId;
    const { status, page = 1, limit = 10 } = req.query;

    const query = { investorId, isDeleted: false };
    if (status) {
      query.status = status;
    }

    const deposits = await Deposit.find(query)
      .sort({ requestDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('processedBy', 'username');

    const total = await Deposit.countDocuments(query);

    res.json({
      status: 'success',
      data: {
        deposits,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: limit
        }
      }
    });

  } catch (error) {
    console.error('Get investor deposits error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get deposit history'
    });
  }
};

// Get single deposit (investor)
export const getDepositById = async (req, res) => {
  try {
    const investorId = req.investorId;
    const { depositId } = req.params;

    const deposit = await Deposit.findOne({ 
      _id: depositId, 
      investorId, 
      isDeleted: false 
    }).populate('processedBy', 'username');

    if (!deposit) {
      return res.status(404).json({
        status: 'error',
        message: 'Deposit not found'
      });
    }

    res.json({
      status: 'success',
      data: { deposit }
    });

  } catch (error) {
    console.error('Get deposit by ID error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get deposit details'
    });
  }
};

// Admin: Get all pending deposits
export const getPendingDeposits = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const deposits = await Deposit.find({ 
      status: 'pending', 
      isDeleted: false 
    })
      .populate('investorId', 'name phoneNumber email')
      .populate('processedBy', 'username')
      .sort({ requestDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Deposit.countDocuments({ 
      status: 'pending', 
      isDeleted: false 
    });

    res.json({
      status: 'success',
      data: {
        deposits,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: limit
        }
      }
    });

  } catch (error) {
    console.error('Get pending deposits error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get pending deposits'
    });
  }
};

// Admin: Approve deposit
export const approveDeposit = async (req, res) => {
  try {
    const { depositId } = req.params;
    const { notes } = req.body;
    const adminId = req.userId;

    const deposit = await Deposit.findById(depositId);
    if (!deposit) {
      return res.status(404).json({
        status: 'error',
        message: 'Deposit not found'
      });
    }

    if (deposit.status !== 'pending') {
      return res.status(400).json({
        status: 'error',
        message: 'Deposit is not pending'
      });
    }

    // Update deposit status
    deposit.status = 'approved';
    deposit.processedDate = new Date();
    deposit.processedBy = adminId;
    if (notes) deposit.notes = notes;

    await deposit.save();

    // Update investor's total money invested
    const investor = await Investor.findById(deposit.investorId);
    if (investor) {
      investor.totalMoneyInvested += deposit.amount;
      await investor.save();
    }

    res.json({
      status: 'success',
      message: 'Deposit approved successfully',
      data: { deposit }
    });

  } catch (error) {
    console.error('Approve deposit error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to approve deposit'
    });
  }
};

// Admin: Reject deposit
export const rejectDeposit = async (req, res) => {
  try {
    const { depositId } = req.params;
    const { rejectionReason } = req.body;
    const adminId = req.userId;

    const deposit = await Deposit.findById(depositId);
    if (!deposit) {
      return res.status(404).json({
        status: 'error',
        message: 'Deposit not found'
      });
    }

    if (deposit.status !== 'pending') {
      return res.status(400).json({
        status: 'error',
        message: 'Deposit is not pending'
      });
    }

    // Update deposit status
    deposit.status = 'rejected';
    deposit.processedDate = new Date();
    deposit.processedBy = adminId;
    deposit.rejectionReason = rejectionReason || null;

    await deposit.save();

    res.json({
      status: 'success',
      message: 'Deposit rejected successfully',
      data: { deposit }
    });

  } catch (error) {
    console.error('Reject deposit error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to reject deposit'
    });
  }
};

// Admin: Get all deposits with filters
export const getAllDeposits = async (req, res) => {
  try {
    const { 
      status, 
      investorId, 
      startDate, 
      endDate, 
      page = 1, 
      limit = 20 
    } = req.query;

    const query = { isDeleted: false };
    
    if (status) query.status = status;
    if (investorId) query.investorId = investorId;
    
    if (startDate || endDate) {
      query.requestDate = {};
      if (startDate) query.requestDate.$gte = new Date(startDate);
      if (endDate) query.requestDate.$lte = new Date(endDate);
    }

    const deposits = await Deposit.find(query)
      .populate('investorId', 'name phoneNumber email')
      .populate('processedBy', 'username')
      .sort({ requestDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Deposit.countDocuments(query);

    res.json({
      status: 'success',
      data: {
        deposits,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: limit
        }
      }
    });

  } catch (error) {
    console.error('Get all deposits error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get deposits'
    });
  }
}; 