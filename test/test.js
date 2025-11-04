import request from 'supertest';
import app from '../server.js';

describe('Investment Management System API', () => {
  // Health check test
  describe('GET /api/health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);
      
      expect(response.body.status).toBe('success');
      expect(response.body.message).toBe('Investment System API is running');
    });
  });

  // Dashboard tests
  describe('Dashboard Endpoints', () => {
    it('should get dashboard statistics', async () => {
      const response = await request(app)
        .get('/api/dashboard/stats')
        .expect(200);
      
      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('totalInvestment');
      expect(response.body.data).toHaveProperty('activeUsers');
      expect(response.body.data).toHaveProperty('pendingWithdrawals');
      expect(response.body.data).toHaveProperty('monthlyROI');
    });

    it('should get recent investments', async () => {
      const response = await request(app)
        .get('/api/dashboard/recent-investments')
        .expect(200);
      
      expect(response.body.status).toBe('success');
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should get pending requests', async () => {
      const response = await request(app)
        .get('/api/dashboard/pending-requests')
        .expect(200);
      
      expect(response.body.status).toBe('success');
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  // Investment Plans tests
  describe('Investment Plans Endpoints', () => {
    it('should get all investment plans', async () => {
      const response = await request(app)
        .get('/api/investment-plans')
        .expect(200);
      
      expect(response.body.status).toBe('success');
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body).toHaveProperty('pagination');
    });

    it('should create a new investment plan', async () => {
      const planData = {
        name: 'Test Plan',
        status: 'Active',
        minInvestment: 50000,
        maxInvestment: 200000,
        returnMultiplier: 1.3,
        durationMonths: 12,
        roiPaymentFrequency: 'Monthly',
        description: 'Test investment plan'
      };

      const response = await request(app)
        .post('/api/investment-plans')
        .send(planData)
        .expect(201);
      
      expect(response.body.status).toBe('success');
      expect(response.body.message).toBe('Investment plan created successfully');
      expect(response.body.data.name).toBe(planData.name);
    });

    it('should validate investment plan data', async () => {
      const invalidPlanData = {
        name: '', // Invalid: empty name
        status: 'Invalid', // Invalid status
        minInvestment: -1000, // Invalid: negative amount
        maxInvestment: 50000,
        returnMultiplier: 0.5, // Invalid: less than 1
        durationMonths: 0 // Invalid: zero duration
      };

      const response = await request(app)
        .post('/api/investment-plans')
        .send(invalidPlanData)
        .expect(400);
      
      expect(response.body.status).toBe('error');
      expect(response.body.message).toBe('Validation failed');
    });
  });

  // Investors tests
  describe('Investors Endpoints', () => {
    it('should get all investors', async () => {
      const response = await request(app)
        .get('/api/investors')
        .expect(200);
      
      expect(response.body.status).toBe('success');
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body).toHaveProperty('pagination');
    });

    it('should get investor statistics', async () => {
      const response = await request(app)
        .get('/api/investors/stats')
        .expect(200);
      
      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('totalInvestors');
      expect(response.body.data).toHaveProperty('activeInvestors');
      expect(response.body.data).toHaveProperty('thisMonthInvestors');
      expect(response.body.data).toHaveProperty('growthRate');
    });

    it('should create a new investor', async () => {
      const investorData = {
        name: 'Test Investor',
        phoneNumber: '9876543210',
        email: 'test@email.com',
        totalMoneyInvested: 100000,
        totalReturns: 120000,
        status: 'active',
        address: {
          street: 'Test Street',
          city: 'Test City',
          state: 'Test State',
          pincode: '123456'
        },
        bankDetails: {
          accountNumber: '1234567890',
          ifscCode: 'TEST0001234',
          bankName: 'Test Bank',
          accountHolderName: 'Test Investor'
        }
      };

      const response = await request(app)
        .post('/api/investors')
        .send(investorData)
        .expect(201);
      
      expect(response.body.status).toBe('success');
      expect(response.body.message).toBe('Investor created successfully');
      expect(response.body.data.name).toBe(investorData.name);
    });

    it('should validate investor data', async () => {
      const invalidInvestorData = {
        name: 'A', // Invalid: too short
        phoneNumber: '123', // Invalid: wrong format
        email: 'invalid-email', // Invalid email
        totalMoneyInvested: -1000, // Invalid: negative amount
        status: 'invalid' // Invalid status
      };

      const response = await request(app)
        .post('/api/investors')
        .send(invalidInvestorData)
        .expect(400);
      
      expect(response.body.status).toBe('error');
      expect(response.body.message).toBe('Validation failed');
    });
  });

  // Withdrawals tests
  describe('Withdrawals Endpoints', () => {
    it('should get all withdrawals', async () => {
      const response = await request(app)
        .get('/api/withdrawals')
        .expect(200);
      
      expect(response.body.status).toBe('success');
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body).toHaveProperty('pagination');
    });

    it('should get withdrawal statistics', async () => {
      const response = await request(app)
        .get('/api/withdrawals/stats')
        .expect(200);
      
      expect(response.body.status).toBe('success');
      expect(response.body.data).toHaveProperty('totalPendingAmount');
      expect(response.body.data).toHaveProperty('totalProcessingAmount');
      expect(response.body.data).toHaveProperty('totalCompletedAmount');
      expect(response.body.data).toHaveProperty('thisMonthRequests');
    });

    it('should validate withdrawal data', async () => {
      const invalidWithdrawalData = {
        investorId: 'invalid-id', // Invalid: not a valid ObjectId
        amount: 50, // Invalid: below minimum
        bankAccountNumber: '123', // Invalid: too short
        ifscCode: 'INVALID', // Invalid: wrong format
        bankName: '', // Invalid: empty
        accountHolderName: '' // Invalid: empty
      };

      const response = await request(app)
        .post('/api/withdrawals')
        .send(invalidWithdrawalData)
        .expect(400);
      
      expect(response.body.status).toBe('error');
      expect(response.body.message).toBe('Validation failed');
    });
  });

  // Error handling tests
  describe('Error Handling', () => {
    it('should return 404 for non-existent routes', async () => {
      const response = await request(app)
        .get('/api/non-existent-route')
        .expect(404);
      
      expect(response.body.status).toBe('error');
      expect(response.body.message).toBe('Route not found');
    });

    it('should return 404 for non-existent resources', async () => {
      const response = await request(app)
        .get('/api/investors/507f1f77bcf86cd799439011')
        .expect(404);
      
      expect(response.body.status).toBe('error');
      expect(response.body.message).toBe('Investor not found');
    });
  });
}); 