#!/bin/bash
# =============================================================
# RealTalk Simulator — Production Deployment Script
# =============================================================
# Usage:
#   chmod +x deploy.sh
#   ./deploy.sh              # Full deploy (build + up)
#   ./deploy.sh --no-build   # Restart without rebuilding
# =============================================================
set -euo pipefail

COMPOSE_FILE="docker-compose.prod.yml"
PROJECT_NAME="realtalk"

echo "=========================================="
echo " RealTalk Simulator — Production Deploy"
echo "=========================================="

# Check required files
if [ ! -f "backend/.env.production" ]; then
    echo "ERROR: backend/.env.production not found."
    echo "Copy backend/.env.production and fill in real values."
    exit 1
fi

# Validate SECRET_KEY is not the placeholder
if grep -q "CHANGE-ME" backend/.env.production; then
    echo "WARNING: backend/.env.production contains placeholder values."
    echo "Please update SECRET_KEY, DATABASE_URL password, and OPENAI_API_KEY."
    read -p "Continue anyway? (y/N): " -r
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

if [ "${1:-}" = "--no-build" ]; then
    echo ">> Restarting containers (no rebuild)..."
    docker compose -f "$COMPOSE_FILE" -p "$PROJECT_NAME" up -d
else
    echo ">> Building and starting containers..."
    docker compose -f "$COMPOSE_FILE" -p "$PROJECT_NAME" up -d --build
fi

echo ""
echo ">> Waiting for health checks..."
sleep 5

# Check backend health
if docker compose -f "$COMPOSE_FILE" -p "$PROJECT_NAME" exec -T backend curl -sf http://localhost:8000/health > /dev/null 2>&1; then
    echo "✓ Backend is healthy"
else
    echo "⚠ Backend health check failed — check logs:"
    echo "  docker compose -f $COMPOSE_FILE -p $PROJECT_NAME logs backend"
fi

echo ""
echo "=========================================="
echo " Deployment complete!"
echo " App: http://localhost (or your domain)"
echo "=========================================="
echo ""
echo "Useful commands:"
echo "  Logs:    docker compose -f $COMPOSE_FILE -p $PROJECT_NAME logs -f"
echo "  Stop:    docker compose -f $COMPOSE_FILE -p $PROJECT_NAME down"
echo "  Restart: docker compose -f $COMPOSE_FILE -p $PROJECT_NAME restart"
