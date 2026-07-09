# Setup Guide - Garbage Detection Full Stack

Complete step-by-step guide to get the full stack application running.

## System Requirements

- **OS**: Windows, macOS, or Linux
- **Python**: 3.8 or higher
- **Node.js**: 14 or higher
- **RAM**: 4GB minimum (8GB+ recommended for ML)
- **Disk**: 2GB minimum (for models and dependencies)

## Option 1: Local Development Setup (Recommended for Development)

### Step 1: Backend Setup

```bash
# 1. Navigate to backend directory
cd backend

# 2. Create Python virtual environment
python -m venv venv

# 3. Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# 4. Install dependencies
pip install -r requirements.txt

# 5. Run the Flask server
python app.py
```

**Expected Output:**
```
 * Running on http://127.0.0.1:5000
 * Press CTRL+C to quit
```

✅ Backend is now running on `http://localhost:5000`

### Step 2: Frontend Setup (New Terminal)

```bash
# 1. Navigate to frontend directory
cd frontend

# 2. Install Node dependencies
npm install

# 3. Start development server
npm start
```

**Expected Output:**
```
Compiled successfully!

You can now view garbage-detection-frontend in the browser.

  Local:            http://localhost:3000
```

✅ Frontend is now running on `http://localhost:3000`

### Step 3: Access the Application

1. Open your browser
2. Navigate to `http://localhost:3000`
3. You should see the Garbage Detection interface

---

## Option 2: Docker Setup (Recommended for Production)

### Prerequisites

- Install Docker: https://www.docker.com/products/docker-desktop
- Install Docker Compose (usually included with Docker Desktop)

### Quick Start with Docker

```bash
# 1. Navigate to project root
cd garbage-detection-main

# 2. Build and run all services
docker-compose up --build

# 3. Open browser to http://localhost:3000
```

**To run in background:**
```bash
docker-compose up -d
```

**To stop services:**
```bash
docker-compose down
```

**To view logs:**
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
```

---

## Testing the Setup

### Test Backend API

```bash
# Test health endpoint
curl http://localhost:5000/api/health

# Expected response:
# {"status":"healthy","model_loaded":true,"timestamp":"2024-07-09T..."}

# Get model info
curl http://localhost:5000/api/model-info
```

### Test Frontend

1. Go to `http://localhost:3000`
2. Model info should display
3. Try uploading a test image from `pictures/` folder

---

## Troubleshooting

### Backend Issues

**Problem: "Address already in use" (Port 5000)**

```bash
# Find process using port 5000
netstat -ano | findstr :5000  # Windows
lsof -i :5000                  # macOS/Linux

# Kill the process (get PID from above)
taskkill /PID <PID> /F         # Windows
kill -9 <PID>                  # macOS/Linux

# Or use different port
python app.py --port 5001
```

**Problem: "No module named 'torch'"**

```bash
# Reinstall PyTorch
pip uninstall torch torchvision -y
pip install torch torchvision
```

**Problem: Model download fails**

```bash
# Check internet connection
ping github.com

# Clear cache and retry
rm -rf ~/.cache/torch
python app.py
```

### Frontend Issues

**Problem: "npm: command not found"**

- Install Node.js from https://nodejs.org/
- Restart terminal after installation

**Problem: "Port 3000 already in use"**

```bash
# Find and kill process
netstat -ano | findstr :3000     # Windows
lsof -i :3000                     # macOS/Linux

# Or use different port
PORT=3001 npm start
```

**Problem: "Cannot GET /api/predict"**

- Ensure backend is running: `http://localhost:5000/api/health`
- Check browser console for errors
- Verify proxy setting in `frontend/package.json`

### General Issues

**Problem: CORS errors**

- Confirm both frontend and backend are running
- Check that backend has CORS enabled (it should be)
- Clear browser cache (Ctrl+Shift+Delete)

**Problem: Image not processing**

- Check file size (keep under 5MB)
- Verify image format (JPG, PNG, GIF, WebP)
- Check backend console for error messages

---

## Environment Configuration

### Backend Environment Variables

Create `backend/.env`:
```
FLASK_ENV=development
FLASK_DEBUG=True
MODEL_PATH=yolov5s.pt
```

### Frontend Environment Variables

Create `frontend/.env`:
```
REACT_APP_API_URL=http://localhost:5000
```

---

## Project Usage

### Basic Workflow

1. **Upload Image**: Click or drag an image onto the uploader
2. **Processing**: Backend runs object detection
3. **View Results**: See annotated image with detections
4. **Analyze**: Review confidence scores and statistics

### Supported Image Formats
- JPG / JPEG
- PNG
- GIF
- WebP

### Recommended Image Sizes
- 640x480 (optimal for speed)
- Up to 2048x2048 (supported but slower)

---

## Development Workflow

### Making Changes

**Backend Changes:**
```bash
# Backend auto-reloads with flask debug mode
# Just modify app.py and save
```

**Frontend Changes:**
```bash
# Frontend auto-reloads on save
# Just modify files in src/ and save
# Changes appear instantly in browser
```

### Testing New Features

```bash
# Backend API testing with curl
curl -X POST http://localhost:5000/api/predict \
  -F "file=@pictures/sample1.jpg"

# Or use Postman/Insomnia for GUI testing
```

---

## Performance Tips

### Faster Inference

1. Use smaller images (640x480 instead of 2048x2048)
2. Use faster model variant:
   - `yolov5n.pt` (nano) - fastest
   - `yolov5s.pt` (small) - balanced (default)
   - `yolov5m.pt` (medium) - slower

3. Enable GPU acceleration if available:
   - NVIDIA GPU: Install CUDA
   - Mac GPU: Install Metal backend
   - Automatic detection in PyTorch

### Memory Management

- Close unused browser tabs
- Restart backend if memory grows
- Docker can limit memory: `docker-compose up --memory=4G`

---

## Production Deployment

### Pre-deployment Checklist

- [ ] Test all endpoints thoroughly
- [ ] Validate image handling
- [ ] Check error handling
- [ ] Test with various image sizes
- [ ] Verify CORS settings
- [ ] Add authentication if needed
- [ ] Set up monitoring

### Deploy to Cloud

**AWS Elastic Beanstalk:**
```bash
# Install AWS CLI and EB CLI
eb init
eb create garbage-detection
eb deploy
```

**Google Cloud Run:**
```bash
gcloud run deploy garbage-detection-backend \
  --source backend \
  --platform managed
```

**Heroku:**
```bash
heroku create garbage-detection
git push heroku main
```

---

## Monitoring & Maintenance

### Check Application Status

```bash
# Backend health
curl http://localhost:5000/api/health

# Frontend is accessible
curl http://localhost:3000

# Check logs
docker-compose logs
```

### Update Dependencies

```bash
# Backend
pip install --upgrade -r backend/requirements.txt

# Frontend
npm update
```

### Clear Cache

```bash
# Python cache
find . -type d -name __pycache__ -exec rm -rf {} +

# Node modules (if issues)
cd frontend
rm -rf node_modules package-lock.json
npm install
```

---

## Next Steps

1. **Customize Model**: Use `using_YOLOv5.ipynb` to train custom garbage detector
2. **Add Database**: Integrate with backend database for history
3. **Add Authentication**: Implement user system
4. **Deploy**: Push to production using cloud provider
5. **Monitor**: Set up logging and monitoring

---

## Useful Commands Reference

```bash
# Start everything
cd backend && python app.py &
cd ../frontend && npm start &

# Stop everything
# Press Ctrl+C in each terminal

# View backend logs
tail -f backend.log

# View frontend build
npm run build

# Test production build locally
npm run build
npx serve -s build

# Docker commands
docker-compose up -d          # Start detached
docker-compose down           # Stop all services
docker-compose logs -f        # Watch logs
docker-compose ps             # Show running services
```

---

## Support Resources

- [YOLOv5 Docs](https://docs.ultralytics.com/)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [React Documentation](https://react.dev/)
- [Docker Documentation](https://docs.docker.com/)

---

## Getting Help

If you encounter issues:

1. Check this troubleshooting guide
2. Review logs in terminal/console
3. Check browser developer tools (F12)
4. Verify all prerequisites are installed
5. Try restarting all services

---

**Ready to detect garbage!** 🗑️ 🤖
