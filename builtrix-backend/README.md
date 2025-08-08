# Builtrix Backend API

A comprehensive backend API for the Builtrix Challenge - Energy Dashboard application. This API provides endpoints for user authentication, building metadata, energy consumption data, and energy source breakdowns with PostgreSQL database integration and lazy data loading.

## 🚀 Features

- **Authentication System**: JWT-based authentication with user profiles
- **Building Metadata**: Geographic locations, addresses, and building information  
- **Energy Consumption Data**: Monthly, daily, and 15-minute interval consumption data
- **Energy Source Breakdown**: Renewable vs non-renewable energy source analytics
- **Data Aggregation**: Pre-computed aggregations for optimal performance
- **Million+ Record Support**: Optimized for handling millions of smart meter records
- **Advanced Pagination**: Cursor-based pagination for time-series data
- **Database Optimization**: Automated indexing and performance monitoring
- **API Documentation**: Interactive Swagger UI documentation
- **Lazy Loading**: Efficient data loading with pagination and filtering
- **Security**: Rate limiting, CORS, helmet security headers
- **Database**: PostgreSQL with optimized indexes and batch operations

## 📸 Screenshots

Here are some visual demonstrations of the Builtrix Backend API in action:

### API Documentation (Swagger UI)
![Swagger API Documentation](screenshots/swagger-pic.png)
*Interactive API documentation interface showing all available endpoints*

### Database Schema
![Database Schema](screenshots/db.png)
*PostgreSQL database structure with optimized tables and relationships*

### API Endpoints Working
![API Endpoints](screenshots/endpoint-working.png)
*Successful API responses showing data retrieval and authentication*

### Backend Demo Video
For a complete walkthrough of the backend functionality, check out the demo video: [Backend Working Demo](screenshots/backend-working.mov)

**Video Contents:**
- Complete API setup and server startup process
- Live demonstration of authentication endpoints (login/register)
- Real-time testing of all dashboard endpoints
- Database queries and data retrieval in action
- Performance testing with large datasets
- Interactive Swagger UI navigation
- Error handling and validation examples
- End-to-end workflow demonstration

*Note: This is a .mov video file that showcases the entire backend system in operation, demonstrating all the features mentioned in this documentation.*

---

## 📋 Prerequisites

Before running the application, ensure you have:

- **Node.js** (v16 or higher)
- **PostgreSQL** (v12 or higher)
- **npm** or **yarn** package manager

## 🛠 Installation & Setup

### 1. Clone and Install Dependencies

```bash
git clone <repository-url>
cd britlix-backend
npm install
```

### 2. Environment Configuration

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Edit the `.env` file with your PostgreSQL connection details:

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# Database Configuration (Update with your credentials)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=builtrix_db
DB_USER=your_username
DB_PASSWORD=your_password
DB_SSL=false

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=24h

# CORS Configuration
CORS_ORIGIN=http://localhost:3000
```

### 3. Database Setup

Create the PostgreSQL database and run migrations:

```bash
# Create database (run in PostgreSQL shell or pgAdmin)
CREATE DATABASE builtrix_db;

# Run database migrations
npm run migrate
```

### 4. Data Loading

Place your CSV files in the `data/` directory:
- `data/metadata.csv`
- `data/smart_meter.csv` 
- `data/energy_source_breakdown.csv`

Load the data into the database:

```bash
npm run load-data
```

### 5. Start the Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

The server will start at `http://localhost:5000`

## 📊 Database Schema

### Tables

- **users**: User authentication and profiles
- **metadata**: Building metadata (CPE, location, area, address)
- **smart_meter_data**: Raw 15-minute energy readings
- **energy_source_breakdown**: Hourly energy source percentages
- **hourly_consumption**: Aggregated hourly consumption data
- **daily_consumption**: Aggregated daily consumption data
- **monthly_consumption**: Aggregated monthly consumption data

## 🔌 API Endpoints

### Health Check
- `GET /health` - API health status

### API Documentation
- `GET /api` - Interactive API documentation
- `GET /api-docs` - Swagger UI documentation interface

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration (development)
- `GET /api/auth/profile` - Get user profile (requires auth)
- `PUT /api/auth/profile` - Update user profile (requires auth)

### Dashboard Data
- `GET /api/dashboard/buildings` - Get all buildings with metadata
- `GET /api/dashboard/years` - Get available years for filtering
- `GET /api/dashboard/consumption/monthly` - Get monthly consumption data
- `GET /api/dashboard/consumption/daily` - Get daily consumption data
- `GET /api/dashboard/consumption/fifteen-minute` - Get 15-minute consumption data
- `GET /api/dashboard/energy-sources` - Get energy source breakdown
- `GET /api/dashboard/summary` - Get dashboard summary statistics

### Query Parameters

- `year` - Filter by year (e.g., 2024)
- `month` - Filter by month (1-12)
- `day` - Filter by day (1-31)
- `building` - Filter by building CPE identifier

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

### Default Admin User
- **Email**: `admin@builtrix.com`
- **Password**: `admin123`

## 📈 Usage Examples

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@builtrix.com","password":"admin123"}'
```

### Get Buildings
```bash
curl -X GET http://localhost:5000/api/dashboard/buildings \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get Monthly Consumption for 2024
```bash
curl -X GET "http://localhost:5000/api/dashboard/consumption/monthly?year=2024" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get Daily Consumption for January 2024
```bash
curl -X GET "http://localhost:5000/api/dashboard/consumption/daily?year=2024&month=1" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get Energy Source Breakdown for 2024
```bash
curl -X GET "http://localhost:5000/api/dashboard/energy-sources?year=2024" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🚀 Performance Optimizations

### Database Indexes
- Optimized indexes on timestamp and CPE fields
- Composite indexes for common query patterns
- Unique constraints to prevent data duplication

### Data Aggregation
- Pre-computed hourly, daily, and monthly aggregations
- Batch processing for large datasets
- Efficient CSV parsing with streaming

### API Features
- Connection pooling for database connections
- Rate limiting to prevent abuse
- Compression for response payload optimization
- Lazy loading with pagination support

## 📂 Project Structure

```
britlix-backend/
├── src/
│   ├── config/
│   │   └── database.js          # Database configuration
│   ├── middleware/
│   │   └── auth.js              # Authentication middleware
│   ├── routes/
│   │   ├── auth.js              # Authentication routes
│   │   └── dashboard.js         # Dashboard data routes
│   ├── scripts/
│   │   ├── migrate.js           # Database migration
│   │   └── loadData.js          # CSV data loader
│   └── server.js                # Main server file
├── data/                        # CSV data files (not included)
├── .env.example                 # Environment template
├── package.json                 # Dependencies and scripts
└── README.md                    # This file
```

## 🧪 Available Scripts

```bash
npm start        # Start production server
npm run dev      # Start development server with nodemon
npm run migrate  # Run database migrations
npm run load-data # Load CSV data into database
npm run db:optimize # Create database indexes and optimizations
npm run db:check # Check database performance metrics
npm test         # Run tests (when implemented)
```

## 🔧 Database Optimization for Million+ Records

This API is optimized to handle millions of smart meter records efficiently:

### Automated Database Optimization

```bash
# Run database optimizations (indexes, partitioning, etc.)
npm run db:optimize

# Check database performance and statistics
npm run db:check
```

### Key Optimizations

1. **Strategic Indexes**:
   - Timestamp-based indexes for time-series queries
   - Composite indexes for building + time queries
   - Full-text search indexes for building search
   - Unique constraints to prevent duplicates

2. **Advanced Pagination**:
   - **Offset-based**: For general queries (buildings, aggregated data)
   - **Cursor-based**: For time-series data (15-minute readings)
   - **Limit controls**: Maximum 1000 records per page for safety

3. **Query Optimization**:
   - Pre-aggregated tables (hourly, daily, monthly)
   - Parallel query execution for summary statistics
   - Efficient WHERE clause builders
   - Query performance monitoring

4. **Data Partitioning**:
   - Monthly partitions for smart meter data
   - Automatic partition creation
   - Partition pruning for faster queries

### Performance Features

- **Pagination Parameters**:
  - `page`: Page number (default: 1)
  - `limit`: Records per page (max: 1000, default: 100)
  - `cursor`: For cursor-based pagination on time-series data

- **Filtering Parameters**:
  - `year`, `month`, `day`: Date-based filtering
  - `building`: Building-specific filtering
  - `search`: Full-text search for buildings

- **Response Format**:
  ```json
  {
    "success": true,
    "data": [...],
    "pagination": {
      "page": 1,
      "limit": 100,
      "total": 1500000,
      "totalPages": 15000,
      "hasNext": true,
      "hasPrev": false
    }
  }
  ```

### Time-Series Data Handling

For 15-minute smart meter data (potentially millions of records):

```bash
# Cursor-based pagination example
GET /api/dashboard/consumption/fifteen-minute?year=2024&month=1&day=1&limit=500&cursor=2024-01-01T12:00:00Z
```

Response includes `hasMore` and `nextCursor` for efficient pagination:
```json
{
  "success": true,
  "data": [...],
  "hasMore": true,
  "nextCursor": "2024-01-01T12:15:00Z"
}
```

## 🐳 Docker Support (Optional)

Create a `Dockerfile` for containerization:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t britlix-backend .
docker run -p 5000:5000 --env-file .env britlix-backend
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `5000` |
| `DB_HOST` | PostgreSQL host | `localhost` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_NAME` | Database name | `builtrix_db` |
| `DB_USER` | Database user | - |
| `DB_PASSWORD` | Database password | - |
| `JWT_SECRET` | JWT signing secret | - |
| `JWT_EXPIRES_IN` | Token expiration | `24h` |
| `CORS_ORIGIN` | CORS allowed origin | `http://localhost:3000` |

## 🚨 Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "error": "Error message",
  "details": "Additional error details (development only)"
}
```

### Common HTTP Status Codes
- `200` - Success
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error

## 📊 Data Models

### Building Metadata
```json
{
  "cpe": "string",
  "lat": "number",
  "lon": "number", 
  "name": "string",
  "address": "string",
  "area": "number",
  "annualConsumption": "number"
}
```

### Consumption Data
```json
{
  "year": "number",
  "month": "number", 
  "day": "number",
  "totalEnergy": "number",
  "buildingCount": "number"
}
```

### Energy Source Breakdown
```json
{
  "renewable": "number",
  "nonrenewable": "number",
  "hydropumpedstorage": "number",
  "unknown": "number",
  "breakdown": {
    "renewable_solar": "number",
    "renewable_wind": "number",
    "nonrenewable_coal": "number",
    // ... other sources
  }
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support and questions, contact: `mkamarlouei@builtrix.tech`

## 🏗 Architecture Overview

The backend follows a modular architecture with:

- **Express.js** for HTTP server and routing
- **PostgreSQL** for data persistence with connection pooling
- **JWT** for stateless authentication
- **Batch processing** for efficient data loading
- **Aggregated tables** for optimized query performance
- **Security middleware** for production readiness

This architecture ensures scalability, maintainability, and optimal performance for the energy dashboard application.
