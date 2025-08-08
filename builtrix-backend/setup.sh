#!/bin/bash

echo "🚀 Setting up Builtrix Backend API..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v16 or higher."
    exit 1
fi

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL is not installed. Please install PostgreSQL v12 or higher."
    echo "   On macOS: brew install postgresql"
    echo "   On Ubuntu: sudo apt-get install postgresql postgresql-contrib"
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Create .env if it doesn't exist
if [ ! -f .env ]; then
    echo "⚙️  Creating .env file..."
    cp .env.example .env
    echo "✅ Please update .env with your database credentials"
else
    echo "✅ .env file already exists"
fi

# Create data directory
mkdir -p data

echo "🎉 Setup completed!"
echo ""
echo "Next steps:"
echo "1. Update .env with your PostgreSQL credentials"
echo "2. Create database: CREATE DATABASE builtrix_db;"
echo "3. Run migrations: npm run migrate"
echo "4. Place CSV files in ./data/ directory"
echo "5. Load data: npm run load-data"
echo "6. Start server: npm run dev"
echo ""
echo "🌍 Server will be available at http://localhost:5000"
echo "📚 API docs will be at http://localhost:5000/api"
