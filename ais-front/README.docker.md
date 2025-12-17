# Docker Deployment Guide

## Prerequisites
- Docker installed on your system
- Docker Compose (optional, but recommended)

## Quick Start

### Using Docker Compose (Recommended)

1. **Build and start the container:**
   ```bash
   docker-compose up -d
   ```

2. **Access the application:**
   Open your browser and navigate to `http://localhost:3000`

3. **Stop the container:**
   ```bash
   docker-compose down
   ```

### Using Docker directly

1. **Build the image:**
   ```bash
   docker build -t ais-front .
   ```

2. **Run the container:**
   ```bash
   docker run -d -p 3000:80 --name ais-front ais-front
   ```

3. **Access the application:**
   Open your browser and navigate to `http://localhost:3000`

4. **Stop and remove the container:**
   ```bash
   docker stop ais-front
   docker rm ais-front
   ```

## Environment Variables

Copy `.env.example` to `.env` and configure your environment variables:
```bash
cp .env.example .env
```

Then edit `.env` with your specific configuration.

To pass environment variables to Docker:
```bash
docker run -d -p 3000:80 --env-file .env --name ais-front ais-front
```

## Production Deployment

### Using a different port
```bash
docker-compose up -d
# Or with Docker directly:
docker run -d -p 8080:80 --name ais-front ais-front
```

### View logs
```bash
docker-compose logs -f
# Or with Docker directly:
docker logs -f ais-front
```

### Rebuild after code changes
```bash
docker-compose up -d --build
# Or with Docker directly:
docker build -t ais-front . && docker run -d -p 3000:80 --name ais-front ais-front
```

## Architecture

The Docker setup uses a multi-stage build:
1. **Build stage**: Uses Node.js to install dependencies and build the React app
2. **Production stage**: Uses Nginx Alpine to serve the static files

This results in a lightweight production image (~25MB) optimized for performance.

## Customization

### Change Nginx configuration
Edit `nginx.conf` to customize server settings, caching, or security headers.

### Change exposed port
Edit `docker-compose.yml` and modify the ports mapping:
```yaml
ports:
  - "8080:80"  # Host:Container
```

## Troubleshooting

### Container won't start
```bash
docker-compose logs
```

### Clear everything and rebuild
```bash
docker-compose down -v
docker-compose up -d --build
```

### Check if container is running
```bash
docker ps
```
