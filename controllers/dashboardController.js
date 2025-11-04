import Investor from '../models/Investor.js';
import Investment from '../models/Investment.js';
import InvestmentPlan from '../models/InvestmentPlan.js';
import Deposit from '../models/Deposit.js';
import Withdrawal from '../models/Withdrawal.js';
import moment from 'moment';

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = moment().startOf('month').toDate();
    const endOfMonth = moment().endOf('month').toDate();
    const startOfLastMonth = moment().subtract(1, 'month').startOf('month').toDate();
    const endOfLastMonth = moment().subtract(1, 'month').endOf('month').toDate();

    // Calculate total approved deposits
    const totalDeposits = await Deposit.aggregate([
      { 
        $match: { 
          status: 'approved',
          isDeleted: false 
        } 
      },
      { 
        $group: { 
          _id: null, 
          total: { $sum: '$amount' } 
        } 
      }
    ]);

    // Calculate total approved withdrawals
    const totalWithdrawals = await Withdrawal.aggregate([
      { 
        $match: { 
          status: 'approved',
          isDeleted: false 
        } 
      },
      { 
        $group: { 
          _id: null, 
          total: { $sum: '$amount' } 
        } 
      }
    ]);

    // Calculate total pending withdrawals
    const pendingWithdrawals = await Withdrawal.aggregate([
      { 
        $match: { 
          status: 'pending',
          isDeleted: false 
        } 
      },
      { 
        $group: { 
          _id: null, 
          total: { $sum: '$amount' } 
        } 
      }
    ]);

    // Calculate net investment (deposits - withdrawals)
    const totalDepositsAmount = totalDeposits[0]?.total || 0;
    const totalWithdrawalsAmount = totalWithdrawals[0]?.total || 0;
    const totalPendingWithdrawals = pendingWithdrawals[0]?.total || 0;
    const netInvestment = totalDepositsAmount - totalWithdrawalsAmount;

    // Active Users (Active Investors)
    const activeUsers = await Investor.countDocuments({ 
      status: 'active', 
      isDeleted: false 
    });

    // Monthly ROI (Total returns this month)
    const monthlyROI = await Investment.aggregate([
      { 
        $match: { 
          isDeleted: false,
          lastRoiPaymentDate: { 
            $gte: startOfMonth, 
            $lte: endOfMonth 
          } 
        } 
      },
      { $group: { _id: null, total: { $sum: '$returnsReceived' } } }
    ]);

    // This month's new investors
    const thisMonthInvestors = await Investor.countDocuments({
      joinDate: { $gte: startOfMonth, $lte: endOfMonth },
      isDeleted: false
    });

    // Last month's total investment for growth calculation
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
        totalInvestment: netInvestment,
        activeUsers,
        monthlyROI: monthlyROI[0]?.total || 0,
        totalInvestors: await Investor.countDocuments({ isDeleted: false }),
        totalActiveInvestors: activeUsers,
        thisMonthInvestors,
        growthRate: Math.round(growthRate * 100) / 100,
        totalPendingWithdrawals
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch dashboard statistics',
      error: error.message
    });
  }
};

// Get recent investments
const getRecentInvestments = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const recentInvestments = await Investment.find({ isDeleted: false })
      .populate('investorId', 'name')
      .populate('planId', 'name')
      .sort({ investmentDate: -1 })
      .limit(parseInt(limit))
      .select('amount investmentDate notes');

    const formattedInvestments = recentInvestments.map(investment => ({
      name: investment.investorId.name,
      date: investment.investmentDate,
      moneyInvested: investment.amount,
      plan: investment.planId.name,
      notes: investment.notes
    }));

    res.status(200).json({
      status: 'success',
      data: formattedInvestments
    });
  } catch (error) {
    console.error('Recent investments error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch recent investments',
      error: error.message
    });
  }
};

export {
  getDashboardStats,
  getRecentInvestments
}; 