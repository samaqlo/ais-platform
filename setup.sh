#!/bin/bash

# AIS Platform - Quick Setup Script
# This script helps you set up the AIS platform for the first time

set -e

echo "🚀 AIS Platform - Quick Setup"
echo "=============================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

echo "✅ Docker and Docker Compose are installed"
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  Please edit .env file with your configuration before continuing"
    echo "   Required variables: JWT_SECRET, CLUB_EMAIL, CLUB_EMAIL_PASSWORD"
    echo ""
    read -p "Press Enter after editing .env file, or Ctrl+C to exit..."
fi

echo "✅ Environment file ready"
echo ""

# Ask if user wants to build and start services
read -p "🐳 Build and start all services? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "📦 Building Docker images (this may take a few minutes)..."
    docker-compose build
    
    echo ""
    echo "🚀 Starting services..."
    docker-compose up -d
    
    echo ""
    echo "⏳ Waiting for services to be ready..."
    sleep 10
    
    # Check if services are running
    if docker-compose ps | grep -q "Up"; then
        echo "✅ Services are running!"
        echo ""
        echo "📊 Service Status:"
        docker-compose ps
        echo ""
        echo "🎉 Setup Complete!"
        echo ""
        echo "Access your application:"
        echo "  Frontend:  http://localhost:3000"
        echo "  Backend:   http://localhost:3001"
        echo "  WebSocket: ws://localhost:3001/socket.io"
        echo ""
        echo "📚 Documentation:"
        echo "  Deployment Guide: ./DEPLOYMENT.md"
        echo "  Migration Details: ./ais-backend/MIGRATION.md"
        echo ""
        echo "🔧 Useful commands:"
        echo "  View logs:    docker-compose logs -f"
        echo "  Stop services: docker-compose down"
        echo "  Restart:      docker-compose restart"
        echo ""
        echo "⚠️  Next steps:"
        echo "  1. Create an admin user via API or database"
        echo "  2. See DEPLOYMENT.md for seeding initial data"
        echo ""
    else
        echo "❌ Some services failed to start. Check logs:"
        echo "   docker-compose logs"
    fi
else
    echo "Skipped service startup. To start manually, run:"
    echo "  docker-compose up -d"
fi

echo ""
echo "✨ Happy coding!"
