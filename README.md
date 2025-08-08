# Builtrix Energy Dashboard

A comprehensive full-stack energy monitoring dashboard with real-time data visualization, featuring a Node.js/Express backend with PostgreSQL and a React/TypeScript frontend with lazy loading optimizations.

## 📁 Project Structure

This repository contains both the frontend and backend components of the Builtrix Energy Dashboard:

- **`builtrix-backend/`** - Node.js/Express API server with PostgreSQL database
- **`builtrix-frontend/`** - React/TypeScript dashboard application
- **Working Videos** - Both components include demo videos in their respective `screenshots/` folders

## 📹 Project Documentation & Demo Videos

This project includes comprehensive documentation and working demonstrations:

### Backend API Documentation
![Backend API Documentation](builtrix-backend/screenshots/swagger-pic.png)
*Interactive Swagger UI showing all available API endpoints and documentation*

### Frontend Dashboard Interface
![Frontend Dashboard](builtrix-frontend/screenshots/dashboard.png)
*Complete energy monitoring dashboard with interactive charts and real-time data visualization*

### Project Demo Videos
- **Backend Demo**: `builtrix-backend/screenshots/backend-working.mov` - Complete API functionality walkthrough
- **Frontend Demo**: `builtrix-frontend/screenshots/frontend-working.mov` - Full dashboard user interface demonstration

### Additional Screenshots
- **Database Schema**: `builtrix-backend/screenshots/db.png` - PostgreSQL database structure
- **Login Interface**: `builtrix-frontend/screenshots/login.png` - Secure authentication interface
- **User Profile**: `builtrix-frontend/screenshots/user-profile.png` - Profile management interface
- **API Endpoints**: `builtrix-backend/screenshots/endpoint-working.png` - API testing and responses

**Technical Documentation**: Detailed setup and implementation guides are available in each component's README.md file. For complete technical implementation, setup instructions, and API documentation, please refer to the individual README files in each component directory.

## 🚀 Features

### Backend Features
- **RESTful API** with Express.js and PostgreSQL
- **JWT Authentication** with secure token management
- **Comprehensive Energy Data Endpoints**:
  - Buildings metadata and locations
  - Monthly, daily, and 15-minute consumption data
  - Energy source breakdown analytics
  - Dashboard summary statistics
- **Pagination Support** for large datasets
- **Data Validation** and error handling
- **API Documentation** with Swagger/OpenAPI
- **Database Optimization** with indexes and efficient queries

### Frontend Features
- **Real-time Data Integration** with backend API
- **Lazy Loading Charts** with intersection observer
- **Interactive Visualizations**:
  - Interactive map with building locations and consumption data
  - Monthly/Daily/Hourly energy consumption charts with drill-down
  - Energy source breakdown pie charts and bar charts
  - Daily consumption heatmap calendar view
- **Smart Filtering System** with dynamic year/building selection
- **Optimized Performance** with data caching and lazy loading
- **Responsive Design** with modern UI components
- **Dark/Light Theme Support**

## 🏗 Architecture

```
builtrix/
├── builtrix-backend/          # Node.js API Server
│   ├── src/
│   │   ├── config/           # Database and Swagger config
│   │   ├── middleware/       # Authentication middleware
│   │   ├── routes/           # API route handlers
│   │   └── scripts/          # Database utilities
│   └── data/                 # Sample data and migrations
└── builtrix-frontend/         # React TypeScript App
    ├── src/
    │   ├── services/         # API integration layer
    │   ├── hooks/            # Custom React hooks for data fetching
    │   ├── components/       # Reusable UI components
    │   │   ├── widgets/      # Chart and visualization components
    │   │   └── controls/     # Filter and control components
    │   ├── auth/             # Authentication context and guards
    │   └── store/            # State management
    └── public/
```

## 🛠 Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd builtrix-backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your database configuration:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=builtrix_energy
   DB_USER=your_username
   DB_PASS=your_password
   JWT_SECRET=your_super_secret_jwt_key_here
   PORT=3000
   ```

4. **Set up the database**:
   ```bash
   # Create database and tables
   npm run migrate
   
   # Load sample data
   npm run load-data
   
   # Optimize database (create indexes)
   npm run db:optimize
   ```

5. **Start the backend server**:
   ```bash
   # Development mode with hot reload
   npm run dev
   
   # Production mode
   npm start
   ```

6. **View API documentation**:
   Open `http://localhost:3000/api-docs` in your browser

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd builtrix-frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   The `.env` file is already configured to point to `http://localhost:3000/api`

4. **Start the frontend development server**:
   ```bash
   npm run dev
   ```

5. **Access the dashboard**:
   Open `http://localhost:5173` in your browser

### Login Credentials
- **Email**: `demo@builtrix.com`
- **Password**: `Password123!`

## 🔧 API Integration Details

### Key API Endpoints

#### Authentication
- `POST /api/auth/login` - User authentication
- `POST /api/auth/register` - User registration

#### Dashboard Data
- `GET /api/dashboard/buildings` - Get buildings with pagination
- `GET /api/dashboard/years` - Get available years for filtering
- `GET /api/dashboard/consumption/monthly` - Monthly consumption data
- `GET /api/dashboard/consumption/daily` - Daily consumption data
- `GET /api/dashboard/consumption/fifteen-minute` - 15-minute interval data
- `GET /api/dashboard/energy-sources` - Energy source breakdown
- `GET /api/dashboard/summary` - Dashboard statistics

### Frontend API Integration

#### API Service Layer (`src/services/api.ts`)
- Centralized API communication with error handling
- Automatic token management for authentication
- Type-safe request/response interfaces
- Environment-based URL configuration

#### Custom Hooks (`src/hooks/useApi.ts`)
- `useApi` - Basic API data fetching with loading states
- `usePaginatedApi` - Paginated data with load more functionality
- `useLazyChartData` - Intersection observer for lazy loading charts

#### Chart Components with Lazy Loading
- **MapWidget**: Interactive map with building markers and real consumption data
- **EnergyBars**: Drill-down charts (Monthly → Daily → Hourly)
- **EnergySourcePies**: Dynamic pie charts showing energy source breakdown
- **EnergySourceBars**: Bar chart visualization of energy distribution
- **DailyHeatmap**: Calendar heatmap with actual daily consumption patterns

## 🎯 Performance Optimizations

### Lazy Loading Implementation
- **Intersection Observer**: Charts load only when scrolled into view
- **Data Caching**: API responses cached to avoid unnecessary requests
- **Progressive Loading**: Large datasets loaded incrementally
- **Error Boundaries**: Graceful error handling for failed chart loads

### Backend Optimizations
- **Database Indexing**: Optimized queries with proper indexes
- **Pagination**: Efficient data loading with cursor-based pagination for time series
- **Query Optimization**: Aggregated queries to reduce database load
- **Connection Pooling**: PostgreSQL connection optimization

### Frontend Optimizations
- **Code Splitting**: Lazy component loading
- **Memoization**: React.memo and useMemo for expensive calculations
- **Request Deduplication**: Avoid duplicate API calls
- **Theme-aware Charts**: Dynamic styling based on user theme

## 🔍 Key Features in Detail

### Interactive Dashboard
1. **Global Filters**: Dynamic year and building selection from API data
2. **Real-time Maps**: Leaflet integration with actual building data
3. **Drill-down Analytics**: Click to navigate from monthly → daily → hourly views
4. **Responsive Charts**: ECharts integration with theme support
5. **Data Validation**: Comprehensive error handling and loading states

### Authentication System
- JWT-based authentication with automatic token refresh
- Protected routes with authentication guards
- Persistent login state with localStorage
- Secure API communication with authorization headers

### Data Visualization
- **Building Map**: Geographic visualization of energy consumption
- **Consumption Charts**: Time-series analysis with multiple granularities  
- **Energy Sources**: Breakdown of renewable vs non-renewable energy
- **Heatmap Calendar**: Visual pattern recognition for daily consumption

## 🚀 Production Deployment

### Backend Deployment
```bash
# Build and optimize
npm run build

# Set production environment variables
export NODE_ENV=production

# Start with PM2 or similar process manager
pm2 start src/server.js --name builtrix-api
```

### Frontend Deployment
```bash
# Build for production
npm run build

# Deploy dist/ folder to your web server
```

### Environment Configuration
- Configure CORS for production domains
- Set up SSL/TLS certificates
- Configure database connection pooling
- Set up monitoring and logging

## 📊 Data Flow

1. **Authentication**: Frontend authenticates with backend using JWT tokens
2. **Filter Selection**: User selects year/building filters from API-populated dropdowns
3. **Lazy Loading**: Charts load data only when scrolled into viewport
4. **API Requests**: Type-safe API calls with error handling and loading states
5. **Data Visualization**: Real backend data rendered in interactive charts
6. **User Interactions**: Chart clicks trigger filter updates and data refresh

## 🛡 Security Features

- JWT token authentication with secure storage
- SQL injection prevention with parameterized queries
- Rate limiting for API endpoints
- CORS configuration for cross-origin requests
- Input validation and sanitization
- Secure environment variable management

## 📱 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Mobile browsers with modern JavaScript support

## 🔧 Development Tools

### Backend
- **Nodemon**: Hot reload during development
- **Swagger UI**: Interactive API documentation
- **Jest**: Unit testing framework
- **ESLint**: Code quality and consistency

### Frontend
- **Vite**: Fast development build tool
- **TypeScript**: Type safety and better developer experience
- **Tailwind CSS**: Utility-first styling framework
- **ECharts**: Professional charting library
- **React Router**: Client-side routing

This integrated dashboard provides a complete energy monitoring solution with real backend data, optimized performance, and professional-grade visualizations suitable for production deployment.
