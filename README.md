# Khmer AI Writer

A free, simple web service for Khmer language with AI-powered auto-suggestions and named entity recognition. No login required.

## Features

- **Auto-Suggest**: Real-time word suggestions as you type in Khmer
- **Named Entity Recognition**: Identify people, locations, organizations, and other entities in Khmer text
- **Free to Use**: No authentication or login required
- **Clean UI**: Simple and intuitive interface

## Tech Stack

- **Frontend**: Next.js 14 with TypeScript
- **Backend**: Express.js with TypeScript
- **ML Services**:
  - Language Model (FastAPI) for auto-suggestions
  - NER Model (FastAPI) for entity recognition

## Project Structure

```
.
├── frontend/               # Next.js frontend
│   ├── src/
│   │   ├── app/           # App router pages
│   │   └── components/    # React components
│   └── Dockerfile
├── backend/               # Express.js backend
│   ├── src/
│   │   └── index.ts      # Main API server
│   └── Dockerfile
├── ml-khmer-lm/          # Language model service
│   ├── app/
│   └── Dockerfile.api
├── ml-khmer-ner/         # NER service
│   ├── app/
│   └── Dockerfile.api
└── docker-compose.yml    # Docker composition
```

## Deployment

### Prerequisites

- Docker and Docker Compose installed
- Model artifacts in `ml-khmer-lm/artifacts` and `ml-khmer-ner/artifacts`

### Local Development

1. Clone the repository
2. Copy `.env.example` to `.env` and configure if needed
3. Run with Docker Compose:

```bash
docker-compose up --build
```

4. Access the application:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - LM Service: http://localhost:8001
   - NER Service: http://localhost:8002

### Production Deployment on Digital Ocean

**Quick Start (5 Steps):**

1. **Configure DNS**: Point your domain to your server IP
2. **Upload files**: Use `upload-to-server.sh` or manual upload
3. **Run deploy script**: `bash deploy.sh` on the server
4. **Build services**: `docker-compose up -d --build`
5. **Get SSL**: `certbot --nginx -d your-domain.com`

**Detailed Instructions:**

See deployment guides:
- [QUICK_START.md](QUICK_START.md) - Fast deployment guide
- [DEPLOYMENT.md](DEPLOYMENT.md) - Complete deployment documentation
- [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) - Step-by-step checklist

**One-Command Deploy:**

```bash
# 1. Upload deployment script to server
scp deploy.sh root@YOUR_SERVER_IP:/root/

# 2. SSH to server and run
ssh root@YOUR_SERVER_IP
bash /root/deploy.sh

# 3. Upload application (from local machine)
./upload-to-server.sh

# 4. Build on server
cd /opt/khmer-ai-writer
docker-compose up -d --build

# 5. Get SSL certificate
certbot --nginx -d your-domain.com -d www.your-domain.com
```

**Production Environment:**

Create `.env` file with production values:
```bash
NODE_ENV=production
CORS_ORIGIN=https://your-domain.com
NEXT_PUBLIC_API_URL=https://your-domain.com/api
```

## API Endpoints

### Health Check
```
GET /api/health
```

### Auto-Suggest
```
POST /api/suggest
Content-Type: application/json

{
  "text": "ខ្ញុំ",
  "top_k": 5
}
```

### Named Entity Recognition
```
POST /api/ner
Content-Type: application/json

{
  "text": "ខ្ញុំរស់នៅភ្នំពេញ"
}
```

## License

MIT
