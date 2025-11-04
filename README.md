# Investment Management System Backend

A complete Node.js and MongoDB backend for managing investment plans, investors, investments, and withdrawals with comprehensive CRUD operations and search functionality. Built with ES modules for modern JavaScript development.

## Features

- **Dashboard Analytics**: Total investment, active users, monthly ROI
- **Investment Plans Management**: CRUD operations with status management (Active/Inactive)
- **Investor Management**: Complete investor lifecycle with search and filtering
- **Credit/Debit System**: Direct amount management for investors
- **Comprehensive Search**: Search by multiple criteria across all entities
- **Data Validation**: Input validation using express-validator
- **Error Handling**: Proper error handling and response formatting
- **Pagination**: Built-in pagination for all list endpoints

## Tech Stack

- **Node.js**: Runtime environment (ES modules)
- **Express.js**: Web framework
- **MongoDB**: Database
- **Mongoose**: ODM for MongoDB
- **express-validator**: Input validation
- **moment.js**: Date manipulation
- **helmet**: Security middleware
- **cors**: Cross-origin resource sharing
- **compression**: Response compression

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd investment-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp config.env.example config.env
   ```
   Edit `config.env` with your configuration:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/investment_system
   JWT_SECRET=your_jwt_secret_key_here_change_in_production
   NODE_ENV=development
   ```

4. **Start MongoDB**
   Make sure MongoDB is running on your system.

5. **Seed the database (optional)**
   ```bash
   node scripts/seedData.js
   ```

6. **Start the server**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   
   # With database seeding
   ./start.sh --seed
   ```

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Health Check
```
GET /api/health
```

### Dashboard Endpoints

#### Get Dashboard Statistics
```
GET /api/dashboard/stats
```
Returns:
- Total investment amount
- Active users count
- Pending withdrawals amount
- Monthly ROI
- Total investors
- Active investors
- This month's new investors
- Growth rate
- Withdrawal statistics

#### Get Recent Investments
```
GET /api/dashboard/recent-investments?limit=10
```

#### Get Pending Requests
```
GET /api/dashboard/pending-requests?limit=10
```

### Investment Plans Endpoints

#### Get All Plans
```
GET /api/investment-plans?status=Active&search=Standard&page=1&limit=10
```

#### Get Single Plan
```
GET /api/investment-plans/:id
```

#### Create Plan
```
POST /api/investment-plans
Content-Type: application/json

{
  "name": "Standard",
  "status": "Active",
  "minInvestment": 100000,
  "maxInvestment": 999999,
  "returnMultiplier": 1.5,
  "durationMonths": 15,
  "roiPaymentFrequency": "End of Term",
  "description": "Standard investment plan"
}
```

#### Update Plan
```
PUT /api/investment-plans/:id
Content-Type: application/json

{
  "name": "Updated Standard",
  "status": "Inactive"
}
```

#### Delete Plan
```
DELETE /api/investment-plans/:id
```

#### Toggle Plan Status
```
PATCH /api/investment-plans/:id/toggle-status
```

### Investors Endpoints

#### Get All Investors
```
GET /api/investors?search=Rahul&status=active&page=1&limit=10&sortBy=joinDate&sortOrder=desc
```

#### Get Investor Statistics
```
GET /api/investors/stats
```

#### Search Investors
```
GET /api/investors/search?search=Rahul&status=active&minInvestment=100000&maxInvestment=500000&joinDateFrom=2024-01-01&joinDateTo=2024-12-31
```

#### Get Single Investor
```
GET /api/investors/:id
```

#### Create Investor
```
POST /api/investors
Content-Type: application/json

{
  "name": "Rahul Sharma",
  "phoneNumber": "9876543210",
  "email": "rahul@email.com",
  "totalMoneyInvested": 500000,
  "totalReturns": 750000,
  "status": "active",
  "address": {
    "street": "123 Main Street",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001"
  },
  "bankDetails": {
    "accountNumber": "1234567890",
    "ifscCode": "SBIN0001234",
    "bankName": "State Bank of India",
    "accountHolderName": "Rahul Sharma"
  }
}
```

#### Update Investor
```
PUT /api/investors/:id
Content-Type: application/json

{
  "name": "Updated Rahul Sharma",
  "totalMoneyInvested": 600000
}
```

#### Delete Investor
```
DELETE /api/investors/:id
```

### Withdrawals Endpoints

#### Get All Withdrawals
```
GET /api/withdrawals?search=WD123&status=pending&page=1&limit=10
```

#### Get Withdrawal Statistics
```
GET /api/withdrawals/stats
```

#### Search Withdrawals
```
GET /api/withdrawals/search?search=WD123&status=pending&minAmount=10000&maxAmount=100000&requestDateFrom=2024-06-01&requestDateTo=2024-06-30
```

#### Get Single Withdrawal
```
GET /api/withdrawals/:id
```

#### Create Withdrawal Request
```
POST /api/withdrawals
Content-Type: application/json

{
  "investorId": "investor_id_here",
  "amount": 50000,
  "bankAccountNumber": "1234567890",
  "ifscCode": "SBIN0001234",
  "bankName": "State Bank of India",
  "accountHolderName": "Rahul Sharma",
  "notes": "Emergency withdrawal"
}
```

#### Update Withdrawal Status
```
PATCH /api/withdrawals/:id/status
Content-Type: application/json

{
  "status": "approved",
  "processedBy": "Admin",
  "notes": "Approved for processing"
}
```

#### Delete Withdrawal
```
DELETE /api/withdrawals/:id
```

## Database Schema

### InvestmentPlan
- `name`: String (unique)
- `status`: String (Active/Inactive)
- `minInvestment`: Number
- `maxInvestment`: Number
- `returnMultiplier`: Number
- `durationMonths`: Number
- `roiPaymentFrequency`: String (Daily/Weekly/Monthly/End of Term)
- `description`: String
- `isDeleted`: Boolean

### Investor
- `name`: String
- `phoneNumber`: String (unique, Indian format)
- `email`: String (optional)
- `joinDate`: Date
- `totalMoneyInvested`: Number
- `totalReturns`: Number
- `status`: String (active/inactive)
- `address`: Object
- `bankDetails`: Object
- `isDeleted`: Boolean

### Investment
- `investorId`: ObjectId (ref: Investor)
- `planId`: ObjectId (ref: InvestmentPlan)
- `amount`: Number
- `investmentDate`: Date
- `expectedReturn`: Number
- `expectedReturnDate`: Date
- `status`: String (active/completed/cancelled)
- `returnsReceived`: Number
- `lastRoiPaymentDate`: Date
- `notes`: String
- `isDeleted`: Boolean

### Withdrawal
- `requestId`: String (auto-generated)
- `investorId`: ObjectId (ref: Investor)
- `amount`: Number
- `requestDate`: Date
- `bankAccountNumber`: String
- `ifscCode`: String
- `bankName`: String
- `accountHolderName`: String
- `status`: String (pending/approved/processing/completed/rejected)
- `processedDate`: Date
- `rejectionReason`: String
- `processedBy`: String
- `notes`: String
- `isDeleted`: Boolean

## Validation Rules

### Investment Plans
- Name: 2-50 characters, unique
- Status: Active or Inactive
- Min/Max Investment: Positive numbers, min < max
- Return Multiplier: At least 1
- Duration: At least 1 month

### Investors
- Name: 2-100 characters
- Phone Number: 10-digit Indian format
- Email: Valid email format (optional)
- Status: active or inactive
- Investment/Returns: Non-negative numbers

### Withdrawals
- Amount: Minimum ₹100
- Bank Account: 9-18 digits
- IFSC Code: Valid Indian IFSC format
- Status transitions: pending → approved/rejected → processing → completed/rejected

## Error Handling

All endpoints return consistent error responses:

```json
{
  "status": "error",
  "message": "Error description",
  "error": "Detailed error information (development only)"
}
```

## Pagination

List endpoints support pagination with query parameters:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 100)

Response includes pagination metadata:
```json
{
  "status": "success",
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 50,
    "itemsPerPage": 10
  }
}
```

## Search Functionality

### Investors
- Search by: name, phone number, email
- Filter by: status, investment range, join date range
- Sort by: any field, ascending/descending

### Withdrawals
- Search by: request ID, investor name, bank account, IFSC
- Filter by: status, amount range, request date range
- Sort by: any field, ascending/descending

### Investment Plans
- Search by: name
- Filter by: status
- Sort by: any field, ascending/descending

## Development

### Scripts
```bash
# Start development server
npm run dev

# Start production server
npm start

# Run tests (ES modules compatible)
npm test

# Seed database
node scripts/seedData.js

# Start with seeding
./start.sh --seed
```

### Environment Variables
- `PORT`: Server port (default: 5000)
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: JWT secret key
- `NODE_ENV`: Environment (development/production)

## Security Features

- Input validation and sanitization
- Rate limiting (100 requests per 15 minutes per IP)
- Helmet.js for security headers
- CORS configuration
- Request size limits
- Error message sanitization in production

## Performance Features

- Database indexing on frequently queried fields
- Response compression
- Pagination for large datasets
- Efficient aggregation queries for statistics

## License

MIT License 