import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

// Test data
const testInvestor = {
  phoneNumber: '9876543210',
  password: 'password123',
  name: 'Test Investor',
  email: 'test@example.com',
  status: 'active',
  totalMoneyInvested: 0,
  address: {
    street: '123 Test St',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400001'
  },
  bankDetails: {
    accountNumber: '1234567890',
    ifscCode: 'SBIN0001234',
    bankName: 'State Bank of India',
    accountHolderName: 'Test Investor'
  }
};

const testDeposit = {
  amount: 10000,
  paymentMethod: 'bank_transfer',
  transactionId: 'TXN123456',
  notes: 'Test deposit'
};

const testWithdrawal = {
  amount: 5000,
  withdrawalMethod: 'bank_transfer',
  bankDetails: {
    accountNumber: '1234567890',
    ifscCode: 'SBIN0001234',
    bankName: 'State Bank of India',
    accountHolderName: 'Test Investor'
  },
  notes: 'Test withdrawal'
};

let investorToken = null;
let adminToken = null;

// Helper function to make authenticated requests
const makeRequest = async (method, url, data = null, token = null) => {
  try {
    const config = {
      method,
      url: `${BASE_URL}${url}`,
      headers: {
        'Content-Type': 'application/json'
      }
    };
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    if (data) {
      config.data = data;
    }
    
    const response = await axios(config);
    return response.data;
  } catch (error) {
    console.error(`Error in ${method} ${url}:`, error.response?.data || error.message);
    return null;
  }
};

// Test functions
const testInvestorSignup = async () => {
  console.log('\n=== Testing Investor Signup ===');
  const result = await makeRequest('POST', '/investor-auth/signup', testInvestor);
  if (result && result.status === 'success') {
    investorToken = result.data.token;
    console.log('✅ Investor signup successful');
    console.log('Token:', investorToken);
  } else {
    console.log('❌ Investor signup failed');
  }
};

const testInvestorLogin = async () => {
  console.log('\n=== Testing Investor Login ===');
  const result = await makeRequest('POST', '/investor-auth/login', {
    phoneNumber: testInvestor.phoneNumber,
    password: testInvestor.password
  });
  if (result && result.status === 'success') {
    investorToken = result.data.token;
    console.log('✅ Investor login successful');
    console.log('Token:', investorToken);
  } else {
    console.log('❌ Investor login failed');
  }
};

const testGetProfile = async () => {
  console.log('\n=== Testing Get Profile ===');
  const result = await makeRequest('GET', '/investor-auth/profile', null, investorToken);
  if (result && result.status === 'success') {
    console.log('✅ Get profile successful');
    console.log('Investor:', result.data.investor.name);
  } else {
    console.log('❌ Get profile failed');
  }
};

const testGetDashboard = async () => {
  console.log('\n=== Testing Get Dashboard ===');
  const result = await makeRequest('GET', '/investor-auth/dashboard', null, investorToken);
  if (result && result.status === 'success') {
    console.log('✅ Get dashboard successful');
    console.log('Total Investment:', result.data.dashboard.totalInvestment);
    console.log('Total Days:', result.data.dashboard.totalDays);
    console.log('Total Profit:', result.data.dashboard.totalProfit);
  } else {
    console.log('❌ Get dashboard failed');
  }
};

const testGetInvestmentPlans = async () => {
  console.log('\n=== Testing Get Investment Plans ===');
  const result = await makeRequest('GET', '/investor-auth/investment-plans', null, investorToken);
  if (result && result.status === 'success') {
    console.log('✅ Get investment plans successful');
    console.log('Plans count:', result.data.plans.length);
  } else {
    console.log('❌ Get investment plans failed');
  }
};

const testCreateDeposit = async () => {
  console.log('\n=== Testing Create Deposit ===');
  const result = await makeRequest('POST', '/deposits', testDeposit, investorToken);
  if (result && result.status === 'success') {
    console.log('✅ Create deposit successful');
    console.log('Deposit ID:', result.data.deposit.id);
    console.log('Status:', result.data.deposit.status);
  } else {
    console.log('❌ Create deposit failed');
  }
};

const testGetDeposits = async () => {
  console.log('\n=== Testing Get Deposits ===');
  const result = await makeRequest('GET', '/deposits/my-deposits', null, investorToken);
  if (result && result.status === 'success') {
    console.log('✅ Get deposits successful');
    console.log('Deposits count:', result.data.deposits.length);
  } else {
    console.log('❌ Get deposits failed');
  }
};

const testCreateWithdrawal = async () => {
  console.log('\n=== Testing Create Withdrawal ===');
  const result = await makeRequest('POST', '/withdrawals', testWithdrawal, investorToken);
  if (result && result.status === 'success') {
    console.log('✅ Create withdrawal successful');
    console.log('Withdrawal ID:', result.data.withdrawal.id);
    console.log('Status:', result.data.withdrawal.status);
  } else {
    console.log('❌ Create withdrawal failed');
  }
};

const testGetWithdrawals = async () => {
  console.log('\n=== Testing Get Withdrawals ===');
  const result = await makeRequest('GET', '/withdrawals/my-withdrawals', null, investorToken);
  if (result && result.status === 'success') {
    console.log('✅ Get withdrawals successful');
    console.log('Withdrawals count:', result.data.withdrawals.length);
  } else {
    console.log('❌ Get withdrawals failed');
  }
};

// Admin login (you'll need to create an admin user first)
const testAdminLogin = async () => {
  console.log('\n=== Testing Admin Login ===');
  const result = await makeRequest('POST', '/auth/login', {
    username: 'admin',
    password: 'admin123'
  });
  if (result && result.status === 'success') {
    adminToken = result.data.token;
    console.log('✅ Admin login successful');
  } else {
    console.log('❌ Admin login failed - you may need to create an admin user first');
  }
};

const testGetPendingDeposits = async () => {
  console.log('\n=== Testing Get Pending Deposits (Admin) ===');
  const result = await makeRequest('GET', '/deposits/pending', null, adminToken);
  if (result && result.status === 'success') {
    console.log('✅ Get pending deposits successful');
    console.log('Pending deposits count:', result.data.deposits.length);
  } else {
    console.log('❌ Get pending deposits failed');
  }
};

const testGetPendingWithdrawals = async () => {
  console.log('\n=== Testing Get Pending Withdrawals (Admin) ===');
  const result = await makeRequest('GET', '/withdrawals/pending', null, adminToken);
  if (result && result.status === 'success') {
    console.log('✅ Get pending withdrawals successful');
    console.log('Pending withdrawals count:', result.data.withdrawals.length);
  } else {
    console.log('❌ Get pending withdrawals failed');
  }
};

// Run all tests
const runTests = async () => {
  console.log('🚀 Starting Investor API Tests...\n');
  
  // Test investor endpoints
  await testInvestorSignup();
  await testInvestorLogin();
  await testGetProfile();
  await testGetDashboard();
  await testGetInvestmentPlans();
  await testCreateDeposit();
  await testGetDeposits();
  await testCreateWithdrawal();
  await testGetWithdrawals();
  
  // Test admin endpoints
  await testAdminLogin();
  await testGetPendingDeposits();
  await testGetPendingWithdrawals();
  
  console.log('\n🎉 All tests completed!');
  console.log('\n📝 Note: Admin tests may fail if no admin user exists.');
  console.log('   Create an admin user through the existing auth system first.');
};

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runTests().catch(console.error);
}

export {
  testInvestorSignup,
  testInvestorLogin,
  testGetProfile,
  testGetDashboard,
  testGetInvestmentPlans,
  testCreateDeposit,
  testGetDeposits,
  testCreateWithdrawal,
  testGetWithdrawals,
  testAdminLogin,
  testGetPendingDeposits,
  testGetPendingWithdrawals
}; 