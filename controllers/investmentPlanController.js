import InvestmentPlan from '../models/InvestmentPlan.js';

// Get all investment plans
const getAllPlans = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;
    
    const query = { isDeleted: false };
    
    if (status) {
      query.status = status;
    }
    
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const plans = await InvestmentPlan.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await InvestmentPlan.countDocuments(query);
    
    res.status(200).json({
      status: 'success',
      data: plans,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get plans error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch investment plans',
      error: error.message
    });
  }
};

// Get single investment plan
const getPlanById = async (req, res) => {
  try {
    const plan = await InvestmentPlan.findOne({ 
      _id: req.params.id, 
      isDeleted: false 
    });
    
    if (!plan) {
      return res.status(404).json({
        status: 'error',
        message: 'Investment plan not found'
      });
    }
    
    res.status(200).json({
      status: 'success',
      data: plan
    });
  } catch (error) {
    console.error('Get plan error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch investment plan',
      error: error.message
    });
  }
};

// Create new investment plan
const createPlan = async (req, res) => {
  try {
    const {
      name,
      status = 'Active',
      minInvestment,
      maxInvestment,
      returnMultiplier,
      durationMonths,
      roiPaymentFrequency = 'End of Term',
      description
    } = req.body;
    
    // Check if plan name already exists
    const existingPlan = await InvestmentPlan.findOne({ 
      name, 
      isDeleted: false 
    });
    
    if (existingPlan) {
      return res.status(400).json({
        status: 'error',
        message: 'Investment plan with this name already exists'
      });
    }
    
    const plan = new InvestmentPlan({
      name,
      status,
      minInvestment,
      maxInvestment,
      returnMultiplier,
      durationMonths,
      roiPaymentFrequency,
      description
    });
    
    await plan.save();
    
    res.status(201).json({
      status: 'success',
      message: 'Investment plan created successfully',
      data: plan
    });
  } catch (error) {
    console.error('Create plan error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to create investment plan',
      error: error.message
    });
  }
};

// Update investment plan
const updatePlan = async (req, res) => {
  try {
    const {
      name,
      status,
      minInvestment,
      maxInvestment,
      returnMultiplier,
      durationMonths,
      roiPaymentFrequency,
      description
    } = req.body;
    
    const plan = await InvestmentPlan.findOne({ 
      _id: req.params.id, 
      isDeleted: false 
    });
    
    if (!plan) {
      return res.status(404).json({
        status: 'error',
        message: 'Investment plan not found'
      });
    }
    
    // Check if name is being changed and if it already exists
    if (name && name !== plan.name) {
      const existingPlan = await InvestmentPlan.findOne({ 
        name, 
        isDeleted: false,
        _id: { $ne: req.params.id }
      });
      
      if (existingPlan) {
        return res.status(400).json({
          status: 'error',
          message: 'Investment plan with this name already exists'
        });
      }
    }
    
    // Update fields
    if (name) plan.name = name;
    if (status) plan.status = status;
    if (minInvestment !== undefined) plan.minInvestment = minInvestment;
    if (maxInvestment !== undefined) plan.maxInvestment = maxInvestment;
    if (returnMultiplier !== undefined) plan.returnMultiplier = returnMultiplier;
    if (durationMonths !== undefined) plan.durationMonths = durationMonths;
    if (roiPaymentFrequency) plan.roiPaymentFrequency = roiPaymentFrequency;
    if (description !== undefined) plan.description = description;
    
    await plan.save();
    
    res.status(200).json({
      status: 'success',
      message: 'Investment plan updated successfully',
      data: plan
    });
  } catch (error) {
    console.error('Update plan error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update investment plan',
      error: error.message
    });
  }
};

// Delete investment plan (soft delete)
const deletePlan = async (req, res) => {
  try {
    const plan = await InvestmentPlan.findOne({ 
      _id: req.params.id, 
      isDeleted: false 
    });
    
    if (!plan) {
      return res.status(404).json({
        status: 'error',
        message: 'Investment plan not found'
      });
    }
    
    plan.isDeleted = true;
    await plan.save();
    
    res.status(200).json({
      status: 'success',
      message: 'Investment plan deleted successfully'
    });
  } catch (error) {
    console.error('Delete plan error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete investment plan',
      error: error.message
    });
  }
};

// Toggle plan status
const togglePlanStatus = async (req, res) => {
  try {
    const plan = await InvestmentPlan.findOne({ 
      _id: req.params.id, 
      isDeleted: false 
    });
    
    if (!plan) {
      return res.status(404).json({
        status: 'error',
        message: 'Investment plan not found'
      });
    }
    
    plan.status = plan.status === 'Active' ? 'Inactive' : 'Active';
    await plan.save();
    
    res.status(200).json({
      status: 'success',
      message: `Investment plan status changed to ${plan.status}`,
      data: plan
    });
  } catch (error) {
    console.error('Toggle plan status error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to toggle plan status',
      error: error.message
    });
  }
};

export {
  getAllPlans,
  getPlanById,
  createPlan,
  updatePlan,
  deletePlan,
  togglePlanStatus
}; 