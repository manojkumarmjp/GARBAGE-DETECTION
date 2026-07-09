# Garbage Detection - Full Stack Application

Complete AI-powered garbage/waste detection system with backend API and modern web frontend.

## 🎯 Overview

This project combines:
- **Machine Learning**: YOLOv5s object detection model
- **Backend API**: Flask REST API for inference
- **Frontend UI**: React web application for user interaction
- **Data Processing**: Database integration and visualization

## 📁 Project Structure

```
garbage-detection-main/
├── backend/                          # Flask REST API Server
│   ├── app.py                       # Main Flask application
│   ├── requirements.txt             # Python dependencies
│   └── README.md                    # Backend documentation
│
├── frontend/                        # React Web Application
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/              # React components
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   ├── package.json
│   └── README.md                    # Frontend documentation
│
├── yolo.ipynb                       # Object detection demo notebook
├── using_YOLOv5.ipynb              # Model training notebook
├── database_to_map_visualization.ipynb  # Database & mapping notebook
├── README.md                        # This file
└── pictures/                        # Sample images
```

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 14+
- npm or yarn

### Backend Setup (Terminal 1)

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv
source venv/Scripts/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the Flask server
python app.py
```

Backend will run on: `http://localhost:5000`

### Frontend Setup (Terminal 2)

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend will run on: `http://localhost:3000`

## 🔄 How It Works

### Data Flow

```
User Upload Image
       ↓
Frontend (React)
       ↓
POST /api/predict
       ↓
Backend API (Flask)
       ↓
YOLOv5s Model
       ↓
Detection Results
       ↓
Annotated Image + Predictions
       ↓
Frontend Display
```

### Key Components

#### Backend API
- **Framework**: Flask
- **Model**: YOLOv5s (COCO dataset, 80 classes)
- **Endpoints**:
  - `GET /api/health` - Health check
  - `GET /api/model-info` - Model information
  - `POST /api/predict` - Single image inference
  - `POST /api/batch-predict` - Batch inference

#### Frontend UI
- **Framework**: React 18
- **Components**:
  - `ImageUploader` - File upload with drag-drop
  - `PredictionResults` - Display detection results
  - `ModelInfo` - Model details and capabilities
  - `App` - Main application container

#### Core Features
- ✅ Real-time object detection
- ✅ Annotated image display
- ✅ Confidence scores
- ✅ Bounding box coordinates
- ✅ Object statistics
- ✅ Model information
- ✅ Responsive design
- ✅ Batch processing capability

## 📊 API Reference

### Single Image Prediction

**Request:**
```bash
curl -X POST http://localhost:5000/api/predict \
  -F "file=@image.jpg"
```

**Response:**
```json
{
  "success": true,
  "predictions": [
    {
      "class": "bottle",
      "confidence": 0.92,
      "bbox": {"x1": 100, "y1": 150, "x2": 200, "y2": 300}
    }
  ],
  "detection_count": 1,
  "annotated_image": "base64_string",
  "model_info": {
    "model_name": "YOLOv5s",
    "inference_time_ms": 153.7
  }
}
```

### Model Information

**Request:**
```bash
curl http://localhost:5000/api/model-info
```

**Response:**
```json
{
  "model_name": "YOLOv5s",
  "version": "7.0+",
  "input_size": [640, 640],
  "framework": "PyTorch",
  "num_classes": 80,
  "classes": {...}
}
```

## 🎓 Notebooks

The project includes Jupyter notebooks for research and experimentation:

1. **yolo.ipynb** - Object detection on sample images
2. **using_YOLOv5.ipynb** - Model training and fine-tuning
3. **database_to_map_visualization.ipynb** - Database integration and map visualization

Run notebooks:
```bash
jupyter notebook
```

## 🔧 Configuration

### Backend Configuration

Edit `backend/app.py` to:
- Change model variant (yolov5n, yolov5m, yolov5l, etc.)
- Adjust inference parameters
- Add custom routes

### Frontend Configuration

Update API URL in frontend components:
```javascript
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
```

## 📈 Supported Classes

YOLOv5s can detect 80 COCO dataset classes:
- Person, bicycle, car, motorcycle, airplane...
- Animal: cat, dog, bird, horse, sheep, cow, elephant, bear, zebra, giraffe
- Food: bottle, cup, fork, knife, spoon, bowl, banana, apple, orange, etc.
- Furniture: chair, couch, bed, dining table, toilet, etc.
- And 60+ more classes...

## 🛠️ Troubleshooting

### Backend Issues

**Model not loading:**
```bash
python -c "import torch; print(torch.__version__)"  # Check PyTorch
pip install --upgrade torch  # Update if needed
```

**Port 5000 already in use:**
```bash
python app.py --port 5001  # Change port
```

### Frontend Issues

**Backend not responding:**
```bash
# Check if backend is running
curl http://localhost:5000/api/health

# Verify proxy in package.json
# "proxy": "http://localhost:5000"
```

**npm install fails:**
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## 📦 Dependencies

### Backend
- Flask 2.3.3
- Ultralytics (YOLOv5)
- PyTorch & TorchVision
- OpenCV
- PIL/Pillow

### Frontend
- React 18
- Axios
- CSS3

## 🔐 Security Notes

- Validate image files on backend
- Implement rate limiting for production
- Add authentication if needed
- Use HTTPS in production
- Sanitize user inputs

## 📝 Development Workflow

1. **Make changes** in frontend/backend
2. **Test locally** (backend running on 5000, frontend on 3000)
3. **Check browser console** for errors
4. **Use React DevTools** for debugging
5. **Test with various images** for robustness

## 🚢 Deployment

### Docker Deployment

Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
```

Run:
```bash
docker-compose up
```

### Cloud Deployment Options
- AWS EC2/ECS
- Google Cloud Run
- Azure App Service
- Heroku
- Vercel (frontend)

## 📚 Resources

- [YOLOv5 Documentation](https://docs.ultralytics.com/)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [React Documentation](https://react.dev/)
- [COCO Dataset](https://cocodataset.org/)

## 👥 Contributors

See the main project README for contributor information.

## 📄 License

This project is part of the Garbage Detection system initiative.

## 🎉 Getting Started

1. Clone the repository
2. Follow Backend Setup above
3. Follow Frontend Setup above
4. Open `http://localhost:3000` in browser
5. Start detecting garbage in images!

## ❓ FAQ

**Q: Can I use GPU acceleration?**
A: Yes, PyTorch automatically uses GPU if available (CUDA/Metal)

**Q: What image formats are supported?**
A: JPG, PNG, GIF, WebP, BMP

**Q: Can I train with custom garbage classes?**
A: Yes, use the `using_YOLOv5.ipynb` notebook for fine-tuning

**Q: Is the system real-time?**
A: Yes, ~150ms inference time per image on CPU

---

For detailed documentation, see:
- [Backend Documentation](./backend/README.md)
- [Frontend Documentation](./frontend/README.md)
