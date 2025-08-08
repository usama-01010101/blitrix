# Builtrix Frontend Dashboard

A modern React/TypeScript energy monitoring dashboard with real-time data visualization, lazy loading optimizations, and interactive charts. Built with Vite, Tailwind CSS, and ECharts for professional-grade data visualization.

## 🚀 Features

- **Real-time Data Integration** with backend API
- **Lazy Loading Charts** with intersection observer for optimal performance
- **Interactive Visualizations**:
  - Interactive map with building locations and consumption data
  - Monthly/Daily/Hourly energy consumption charts with drill-down capability
  - Energy source breakdown pie charts and bar charts
  - Daily consumption heatmap calendar view
- **Smart Filtering System** with dynamic year/building selection
- **JWT Authentication** with protected routes and persistent login
- **Responsive Design** with modern UI components
- **Dark/Light Theme Support** with system preference detection
- **Performance Optimizations** with data caching and request deduplication

## 📸 Screenshots

Here are visual demonstrations of the Builtrix Frontend Dashboard:

### Login Interface
![Login Page](screenshots/login.png)
*Secure authentication interface with form validation and error handling*

### Main Dashboard
![Dashboard View](screenshots/dashboard.png)
*Complete energy monitoring dashboard with interactive charts, filters, and real-time data visualization*

### User Profile Management
![User Profile](screenshots/user-profile.png)
*User profile management interface with account settings and preferences*

### Frontend Demo Video
For a complete walkthrough of the dashboard functionality, check out the demo video: [Frontend Working Demo](screenshots/frontend-working.mov)

**Video Contents:**
- Complete user authentication flow (login/logout)
- Interactive dashboard navigation and filtering
- Real-time chart interactions and drill-down functionality
- Responsive design demonstration across different screen sizes
- Theme switching (dark/light mode)
- Map interactions with building data
- Energy source breakdown visualizations
- Performance optimizations in action (lazy loading, caching)

*Note: This is a .mov video file that showcases the entire frontend dashboard in operation, demonstrating all the features mentioned in this documentation.*

---

## 🛠 Tech Stack

- **React 18** - Modern React with hooks and functional components
- **TypeScript** - Type-safe development with improved developer experience
- **Vite** - Fast build tool and development server
- **Tailwind CSS** - Utility-first styling framework
- **ECharts** - Professional charting library for data visualization
- **React Router** - Client-side routing and navigation
- **Axios** - HTTP client for API communication
- **Leaflet** - Interactive maps for geographic data visualization

## 📋 Prerequisites

- **Node.js** (v16 or higher)
- **npm** or **yarn** package manager
- **Backend API** running on `http://localhost:3000` (see backend README for setup)

## 🛠 Installation & Setup

### 1. Install Dependencies

```bash
cd builtrix-frontend
npm install
```

### 2. Environment Configuration

The `.env` file is pre-configured for local development:

```env
VITE_API_URL=http://localhost:3000/api
```

For production deployment, update the API URL accordingly.

### 3. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### 4. Login Credentials

Use these credentials to access the dashboard:
- **Email**: `demo@builtrix.com`
- **Password**: `Password123!`

## 🏗 Project Structure

```
builtrix-frontend/
├── src/
│   ├── components/           # Reusable UI components
│   │   ├── ui/              # Basic UI components (Button, Input, etc.)
│   │   ├── layout/          # Layout components (AppShell, AuthShell)
│   │   ├── widgets/         # Chart and visualization components
│   │   └── controls/        # Filter and control components
│   ├── pages/               # Page components
│   │   ├── Login.tsx        # Authentication page
│   │   ├── Dashboard.tsx    # Main dashboard page
│   │   └── Profile.tsx      # User profile page
│   ├── auth/                # Authentication context and guards
│   │   ├── AuthProvider.tsx # Authentication context provider
│   │   ├── ProtectedRoute.tsx # Route protection component
│   │   └── useAuth.ts       # Authentication hook
│   ├── services/            # API integration layer
│   │   └── api.ts           # Centralized API communication
│   ├── hooks/               # Custom React hooks
│   │   └── useApi.ts        # API data fetching hooks
│   ├── store/               # State management
│   │   └── filters.tsx      # Global filter state
│   ├── theme/               # Theme configuration
│   │   └── ThemeContext.tsx # Theme provider and context
│   └── lib/                 # Utility libraries
│       └── echarts.ts       # ECharts configuration
├── public/                  # Static assets
├── screenshots/             # Demo images and videos
└── package.json            # Dependencies and scripts
```

## 🎯 Key Components

### Authentication System
- **AuthProvider**: Context provider for authentication state
- **ProtectedRoute**: Route guard for authenticated pages  
- **Login**: Secure login form with validation
- **Profile**: User profile management interface

### Dashboard Widgets
- **MapWidget**: Interactive Leaflet map with building markers
- **EnergyBars**: Drill-down bar charts (Monthly → Daily → Hourly)
- **EnergySourcePies**: Dynamic pie charts for energy source breakdown
- **EnergySourceBars**: Bar chart visualization of energy distribution
- **DailyHeatmap**: Calendar heatmap for daily consumption patterns

### Performance Features
- **Lazy Loading**: Charts load only when scrolled into view using Intersection Observer
- **Data Caching**: API responses cached to prevent unnecessary requests
- **Request Deduplication**: Avoid duplicate API calls
- **Progressive Loading**: Large datasets loaded incrementally

## 🔌 API Integration

### API Service Layer (`src/services/api.ts`)
```typescript
// Centralized API configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatic token management
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### Custom Hooks (`src/hooks/useApi.ts`)
- **useApi**: Basic API data fetching with loading states
- **usePaginatedApi**: Paginated data with load more functionality
- **useLazyChartData**: Intersection observer for lazy loading charts

```typescript
// Example usage
const { data: buildings, loading, error } = useApi('/dashboard/buildings');
const { data: consumption } = useLazyChartData('/dashboard/consumption/monthly');
```

## 🎨 Styling & Theming

### Tailwind CSS Configuration
- Custom color palette for energy dashboard
- Responsive breakpoints for mobile-first design
- Dark mode support with system preference detection

### Theme System
```typescript
// Theme context with automatic detection
const { theme, toggleTheme } = useTheme();

// Components automatically adapt to theme
<div className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
```

## 📊 Chart Components

### ECharts Integration
All charts are built with Apache ECharts for professional data visualization:

```typescript
// Theme-aware chart configuration
const chartOption = {
  backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
  textStyle: {
    color: theme === 'dark' ? '#f3f4f6' : '#374151',
  },
  // ... other options
};
```

### Chart Types
1. **Bar Charts**: Monthly, daily, and hourly consumption data
2. **Pie Charts**: Energy source breakdown and distribution
3. **Line Charts**: Time-series analysis with trend visualization
4. **Heatmaps**: Calendar view for daily consumption patterns
5. **Maps**: Geographic visualization with Leaflet integration

## 🚀 Performance Optimizations

### Lazy Loading Implementation
```typescript
// Intersection Observer for chart loading
const { ref, inView } = useInView({
  threshold: 0.1,
  triggerOnce: true,
});

// Load data only when component is visible
useEffect(() => {
  if (inView) {
    fetchChartData();
  }
}, [inView]);
```

### Data Caching Strategy
- API responses cached with timestamps
- Automatic cache invalidation based on data freshness
- Background refetch for updated data

### Code Splitting
```typescript
// Lazy load pages for better initial load time
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Profile = lazy(() => import('./pages/Profile'));
```

## 🔐 Security Features

- **JWT Token Management**: Automatic token refresh and storage
- **Protected Routes**: Authentication guards for sensitive pages
- **Form Validation**: Input sanitization and validation
- **HTTPS Ready**: Production-ready security headers
- **Environment Variables**: Secure configuration management

## 📱 Responsive Design

- **Mobile-First**: Designed for mobile devices with progressive enhancement
- **Breakpoints**: Custom Tailwind breakpoints for optimal viewing
- **Touch Support**: Touch-friendly interactions for mobile devices
- **Flexible Layouts**: CSS Grid and Flexbox for adaptive layouts

## 🧪 Available Scripts

```bash
npm run dev          # Start development server with hot reload
npm run build        # Build for production
npm run preview      # Preview production build locally
npm run lint         # Run ESLint for code quality
npm run lint:fix     # Fix ESLint issues automatically
npm run type-check   # TypeScript type checking
```

## 🚀 Production Deployment

### Build for Production
```bash
npm run build
```

### Deployment Options
1. **Static Hosting**: Deploy `dist/` folder to Vercel, Netlify, or similar
2. **CDN**: Upload to AWS CloudFront or similar CDN
3. **Docker**: Containerize with nginx for production serving

### Environment Configuration
```env
# Production environment variables
VITE_API_URL=https://your-api-domain.com/api
VITE_ENVIRONMENT=production
```

## 🎯 User Experience Features

### Interactive Elements
- **Drill-down Charts**: Click to navigate from monthly → daily → hourly views
- **Dynamic Filters**: Year and building selection with real-time updates
- **Map Interactions**: Click building markers for detailed information
- **Theme Toggle**: Seamless dark/light mode switching

### Loading States
- **Skeleton Loading**: Smooth placeholder content during data loading
- **Progressive Enhancement**: Charts load incrementally for better UX
- **Error Boundaries**: Graceful error handling with retry options

## 🔧 Development Guidelines

### Code Organization
- **Component-based Architecture**: Reusable and maintainable components
- **Custom Hooks**: Logic separation and reusability
- **TypeScript Types**: Comprehensive type definitions for API responses
- **Consistent Styling**: Tailwind utility classes with custom components

### Best Practices
- **Performance**: Lazy loading, memoization, and efficient re-renders
- **Accessibility**: ARIA labels, keyboard navigation, and screen reader support
- **Testing**: Component testing with React Testing Library
- **Code Quality**: ESLint and TypeScript for code consistency

## 📚 Key Dependencies

```json
{
  "react": "^18.2.0",
  "typescript": "^5.0.0",
  "vite": "^5.0.0",
  "tailwindcss": "^3.0.0",
  "echarts": "^5.4.0",
  "leaflet": "^1.9.0",
  "axios": "^1.6.0",
  "react-router-dom": "^6.0.0"
}
```

## 🤝 Integration with Backend

This frontend is designed to work seamlessly with the Builtrix Backend API:

- **Authentication**: JWT token-based authentication
- **Real-time Data**: Live consumption and building data
- **Pagination**: Efficient handling of large datasets
- **Error Handling**: Comprehensive error states and user feedback
- **Type Safety**: TypeScript interfaces matching API responses

For backend setup and API documentation, see the `builtrix-backend/README.md` file.

## 📞 Support

For frontend-specific questions and support, contact: `frontend-support@builtrix.tech`

This modern React dashboard provides a comprehensive energy monitoring interface with professional-grade visualizations, optimal performance, and excellent user experience.
