import Withdrawal from '../models/Withdrawal.js';
import Investor from '../models/Investor.js';

// Create withdrawal request (investor)
export const createWithdrawalRequest = async (req, res) => {
  try {
    const investorId = req.investorId;
    const { amount } = req.body;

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

    // Check if investor has sufficient balance (optional validation)
    // This can be enhanced based on your business logic

    // Generate unique request ID
    const requestId = `WDR${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

    // Create withdrawal request
    const withdrawal = new Withdrawal({
      requestId,
      investorId,
      amount
    });

    await withdrawal.save();

    res.status(201).json({
      status: 'success',
      message: 'Withdrawal request created successfully',
      data: { withdrawal }
    });

  } catch (error) {
    console.error('Create withdrawal request error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to create withdrawal request'
    });
  }
};

// Get investor's withdrawal history
export const getInvestorWithdrawals = async (req, res) => {
  try {
    const investorId = req.investorId;
    const { status, page = 1, limit = 10 } = req.query;

    const query = { investorId, isDeleted: false };
    if (status) {
      query.status = status;
    }

    const withdrawals = await Withdrawal.find(query)
      .sort({ requestDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('processedBy', 'username');

    const total = await Withdrawal.countDocuments(query);

    res.json({
      status: 'success',
      data: {
        withdrawals,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: limit
        }
      }
    });

  } catch (error) {
    console.error('Get investor withdrawals error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get withdrawal history'
    });
  }
};

// Get single withdrawal (investor)
export const getWithdrawalById = async (req, res) => {
  try {
    const investorId = req.investorId;
    const { withdrawalId } = req.params;

    const withdrawal = await Withdrawal.findOne({ 
      _id: withdrawalId, 
      investorId, 
      isDeleted: false 
    }).populate('processedBy', 'username');

    if (!withdrawal) {
      return res.status(404).json({
        status: 'error',
        message: 'Withdrawal not found'
      });
    }

    res.json({
      status: 'success',
      data: { withdrawal }
    });

  } catch (error) {
    console.error('Get withdrawal by ID error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get withdrawal details'
    });
  }
};

// Admin: Get all pending withdrawals
export const getPendingWithdrawals = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const withdrawals = await Withdrawal.find({ 
      status: 'pending', 
      isDeleted: false 
    })
      .populate('investorId', 'name phoneNumber email')
      .populate('processedBy', 'username')
      .sort({ requestDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Withdrawal.countDocuments({ 
      status: 'pending', 
      isDeleted: false 
    });

    res.json({
      status: 'success',
      data: {
        withdrawals,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: limit
        }
      }
    });

  } catch (error) {
    console.error('Get pending withdrawals error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get pending withdrawals'
    });
  }
};

// Admin: Approve withdrawal
export const approveWithdrawal = async (req, res) => {
  try {
    const { withdrawalId } = req.params;
    const { notes } = req.body;
    const adminId = req.userId;

    const withdrawal = await Withdrawal.findById(withdrawalId);
    if (!withdrawal) {
      return res.status(404).json({
        status: 'error',
        message: 'Withdrawal not found'
      });
    }

    if (withdrawal.status !== 'pending') {
      return res.status(400).json({
        status: 'error',
        message: 'Withdrawal is not pending'
      });
    }

    // Update withdrawal status
    withdrawal.status = 'approved';
    withdrawal.processedDate = new Date();
    withdrawal.processedBy = adminId;
    if (notes) withdrawal.notes = notes;

    await withdrawal.save();

    res.json({
      status: 'success',
      message: 'Withdrawal approved successfully',
      data: { withdrawal }
    });

  } catch (error) {
    console.error('Approve withdrawal error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to approve withdrawal'
    });
  }
};

// Admin: Reject withdrawal
export const rejectWithdrawal = async (req, res) => {
  try {
    const { withdrawalId } = req.params;
    const { rejectionReason } = req.body;
    const adminId = req.userId;

    const withdrawal = await Withdrawal.findById(withdrawalId);
    if (!withdrawal) {
      return res.status(404).json({
        status: 'error',
        message: 'Withdrawal not found'
      });
    }

    if (withdrawal.status !== 'pending') {
      return res.status(400).json({
        status: 'error',
        message: 'Withdrawal is not pending'
      });
    }

    // Update withdrawal status
    withdrawal.status = 'rejected';
    withdrawal.processedDate = new Date();
    withdrawal.processedBy = adminId;
    withdrawal.rejectionReason = rejectionReason || null;

    await withdrawal.save();

    res.json({
      status: 'success',
      message: 'Withdrawal rejected successfully',
      data: { withdrawal }
    });

  } catch (error) {
    console.error('Reject withdrawal error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to reject withdrawal'
    });
  }
};

// Admin: Get all withdrawals with filters
export const getAllWithdrawals = async (req, res) => {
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

    const withdrawals = await Withdrawal.find(query)
      .populate('investorId', 'name phoneNumber email')
      .populate('processedBy', 'username')
      .sort({ requestDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Withdrawal.countDocuments(query);

    res.json({
      status: 'success',
      data: {
        withdrawals,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: limit
        }
      }
    });

  } catch (error) {
    console.error('Get all withdrawals error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get withdrawals'
    });
  }
}; 