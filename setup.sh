#!/bin/bash

# DripPrints Local Setup Script
# Run this to setup the project for local development

set -e

echo "🚀 Setting up DripPrints Photo Uploader..."
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js $(node --version) found"

# Check PostgreSQL
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed. Please install PostgreSQL 15+ first."
    exit 1
fi

echo "✅ PostgreSQL found"
echo ""

# Setup Backend
echo "📦 Setting up backend..."
cd backend

if [ ! -d "node_modules" ]; then
    echo "Installing backend dependencies..."
    npm install
else
    echo "Backend dependencies already installed"
fi

# Check if database exists
echo ""
echo "🗄️ Checking database..."
if psql -U postgres -lqt | cut -d \| -f 1 | grep -qw dripprints; then
    echo "✅ Database 'dripprints' already exists"
else
    echo "Creating database 'dripprints'..."
    createdb dripprints -U postgres || {
        echo "⚠️ Could not create database automatically."
        echo "Please run: createdb dripprints -U postgres"
        echo "Or: psql -U postgres -c \"CREATE DATABASE dripprints;\""
    }
fi

# Run schema
echo "Running database schema..."
psql -U postgres -d dripprints -f database/schema.sql 2>/dev/null || {
    echo "⚠️ Could not run schema automatically."
    echo "Please run: psql -U postgres -d dripprints -f database/schema.sql"
}

cd ..

# Setup Frontend
echo ""
echo "📦 Setting up frontend..."
cd frontend

if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
else
    echo "Frontend dependencies already installed"
fi

cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "📝 Next steps:"
echo ""
echo "1. Start the backend (Terminal 1):"
echo "   cd backend"
echo "   npm run dev"
echo ""
echo "2. Start the frontend (Terminal 2):"
echo "   cd frontend"
echo "   npm start"
echo ""
echo "3. Open your browser to:"
echo "   http://localhost:3000"
echo ""
echo "📚 Read START_HERE.md for more information"
echo ""
echo "🎉 Happy coding!"

