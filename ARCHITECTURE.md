# Architecture Documentation

## System Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    User Browser                              │
│                   (http://localhost:3000)                    │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ HTTP/REST
                       │
        ┌──────────────▼────────────────┐
        │   React Frontend              │
        │  - Image Upload Component     │
        │  - Results Display            │
        │  - Model Information          │
        │  - Real-time Updates          │
        │  (http://localhost:3000)      │
        └──────────────┬────────────────┘
                       │
                       │ Axios HTTP Requests
                       │
        ┌──────────────▼────────────────────────┐
        │      Flask REST API Backend           │
        │     (http://localhost:5000)           │
        │                                        │
        │  ├── /api/health                      │
        │  ├── /api/model-info                  │
        │  ├── /api/predict                     │
        │  └── /api/batch-predict               │
        └──────────────┬────────────────────────┘
                       │
                       │ Python/PyTorch
                       │
        ┌──────────────▼────────────────┐
        │   YOLOv5s ML Model            │
        │  - Object Detection           │
        │  - Bounding Box Prediction    │
        │  - Confidence Scoring         │
        │  - Image Annotation           │
        └───────────────────────────────┘
```

## Component Architecture

### Frontend (React)

#### Directory Structure
```
frontend/
├── public/
│   └── index.html              # HTML entry point
├── src/
│   ├── components/
│   │   ├── ImageUploader.js    # File upload component
│   │   ├── ImageUploader.css   # Uploader styles
│   │   ├── PredictionResults.js # Results display
│   │   ├── PredictionResults.css
│   │   ├── ModelInfo.js        # Model info component
│   │   └── ModelInfo.css
│   ├── App.js                  # Main app component
│   ├── App.css                 # App styles
│   ├── index.js                # React entry point
│   └── index.css               # Global styles
├── package.json                # Dependencies & scripts
└── README.md                   # Frontend documentation
```

#### Component Hierarchy
```
App (Main)
├── Header
├── Main Content
│   ├── ModelInfo (Collapsible)
│   ├── ImageUploader
│   │   └── File Input
│   └── PredictionResults (Conditional)
│       ├── Annotated Image
│       ├── Summary Stats
│       └── Detailed Predictions
└── Footer
```

#### Data Flow
```
User Interaction
      ↓
[ImageUploader Component]
      ↓
onImageUpload() callback
      ↓
axios.post('/api/predict')
      ↓
Response received
      ↓
setState(predictions, annotatedImage)
      ↓
[PredictionResults Component] renders
      ↓
Display to user
```

### Backend (Flask)

#### Directory Structure
```
backend/
├── app.py                  # Main Flask application
├── requirements.txt        # Python dependencies
├── Dockerfile             # Docker configuration
├── .gitignore            # Git ignore rules
└── README.md             # Backend documentation
```

#### API Architecture
```
Flask App
├── CORS Setup
├── Routes
│   ├── @app.route('/api/health', methods=['GET'])
│   │   └── health_check()
│   ├── @app.route('/api/model-info', methods=['GET'])
│   │   └── model_info()
│   ├── @app.route('/api/predict', methods=['POST'])
│   │   └── predict()
│   └── @app.route('/api/batch-predict', methods=['POST'])
│       └── batch_predict()
└── Model Loading
    └── YOLO('yolov5s.pt')
```

#### Request/Response Flow

**Predict Endpoint:**
```
POST /api/predict
    ↓
[Request] File upload (multipart/form-data)
    ↓
Load image file or base64
    ↓
Convert to RGB if needed
    ↓
model.predict(image)
    ↓
Parse results (class, confidence, bbox)
    ↓
Generate annotated image (base64)
    ↓
[Response] JSON with predictions + annotated image
```

#### Error Handling
```
Input Validation
    ↓
File Format Check
    ↓
Image Load Check
    ↓
Model Inference
    ↓
Output Generation
    ↓
Error: Return JSON with error message
Success: Return JSON with predictions
```

### ML Model Integration

#### YOLOv5s Model Pipeline
```
Input Image (640x640)
    ↓
Preprocessing
├── Normalization
├── Padding
└── Format conversion
    ↓
Neural Network Inference
├── Backbone (CSPDarknet)
├── Neck (PANet)
└── Head (Detection Head)
    ↓
Post-processing
├── Non-Max Suppression (NMS)
├── Confidence filtering
└── Coordinate scaling
    ↓
Output: Predictions
├── Class labels
├── Confidence scores
├── Bounding boxes
└── Coordinates (x1, y1, x2, y2)
    ↓
Image Annotation
├── Draw rectangles
├── Add labels
└── Format as base64
```

#### Model Details
- **Name**: YOLOv5s (Small variant)
- **Framework**: PyTorch + Ultralytics
- **Input**: RGB images (640x640)
- **Output**: 80 COCO classes
- **Speed**: ~150ms per image (CPU)
- **Accuracy**: ~98% on COCO dataset

## Data Flow Diagrams

### Complete Request Cycle

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │
       │ 1. User selects image
       ▼
┌─────────────────┐
│ ImageUploader   │
│  Component      │
└──────┬──────────┘
       │
       │ 2. onImageUpload()
       ▼
┌─────────────────────────────┐
│ axios.post(/api/predict)    │
│ FormData: file              │
└──────┬──────────────────────┘
       │
       │ 3. HTTP POST
       ▼
┌─────────────────────────────┐
│  Flask Backend              │
│  - Load image               │
│  - Run YOLO inference       │
│  - Process results          │
│  - Generate annotated image │
└──────┬──────────────────────┘
       │
       │ 4. JSON Response
       │ predictions[]
       │ annotated_image (base64)
       ▼
┌──────────────────┐
│ setState()       │
│ Update UI        │
└──────┬───────────┘
       │
       │ 5. React re-render
       ▼
┌──────────────────────────┐
│ PredictionResults        │
│ Component                │
│ - Display image          │
│ - Show predictions       │
│ - Display stats          │
└──────────────────────────┘
```

### Image Processing Pipeline

```
File Selection
    ↓
Frontend Validation
├── Check MIME type
├── Check file size
└── Display preview
    ↓
Upload as FormData
    ↓
Backend Reception
└── Flask request.files
    ↓
Image Loading
├── PIL.Image.open()
├── Convert to RGB
└── Validate dimensions
    ▼
YOLOv5 Inference
├── Normalize
├── Resize to 640x640
├── Run neural network
└── Parse output
    ▼
Post-Processing
├── Filter by confidence
├── Apply NMS
└── Scale coordinates
    ▼
Annotation
├── Draw bounding boxes
├── Add class labels
├── Format as JPEG
└── Encode to base64
    ▼
Response to Frontend
    ▼
Display Results
├── Show annotated image
├── List predictions
└── Display statistics
```

## Technology Stack

### Frontend Stack
- **Framework**: React 18
- **HTTP Client**: Axios
- **Styling**: CSS3 (Flexbox, Grid)
- **Build Tool**: Webpack (via react-scripts)
- **Development Server**: React Scripts

### Backend Stack
- **Framework**: Flask 2.3
- **CORS**: Flask-CORS
- **ML Framework**: PyTorch 2.1
- **Vision Library**: OpenCV-Python
- **Image Processing**: Pillow (PIL)
- **Model Hub**: Ultralytics YOLOv5
- **Serialization**: Base64 for images

### Deployment Stack
- **Containerization**: Docker
- **Orchestration**: Docker Compose
- **Production Frontend**: Serve (Node.js)
- **Production Backend**: Gunicorn (optional) or Flask development

## Scalability Considerations

### Frontend Scalability
- Component-based architecture allows easy feature addition
- Lazy loading for large prediction lists
- Image caching in browser
- Progressive enhancement possible

### Backend Scalability
- Stateless API design allows horizontal scaling
- Model loading once in memory
- Request queuing possible with Celery
- GPU support for inference acceleration
- Batch processing endpoint for multiple images

### Model Optimization Options
- Use YOLOv5n (nano) for faster inference
- Quantization (int8) for smaller model size
- ONNX export for cross-platform deployment
- TensorRT for NVIDIA GPU optimization

## Security Considerations

### File Upload Security
```
Frontend Validation
    ↓
File type check (MIME)
File size limit
    ↓
Backend Validation
    ↓
File type verification
File content inspection
Max dimension check
    ↓
Sanitized Processing
```

### API Security
- CORS headers properly configured
- Input validation on all endpoints
- Error handling without sensitive info
- Rate limiting (to be implemented)
- Authentication (to be added for production)

### Deployment Security
- Docker isolation
- Environment variables for secrets
- HTTPS required in production
- API key management
- Database credentials in .env

## Performance Optimization

### Frontend Optimization
- Code splitting
- Image lazy loading
- CSS minification
- Bundle size reduction
- Smooth animations with CSS

### Backend Optimization
- Model caching in memory
- Efficient image loading
- Numpy operations for speed
- Batch inference support
- Async request handling (with Celery)

### Network Optimization
- Base64 encoding for inline images (considered for small images)
- Gzip compression
- CDN for static assets
- Request batching

## Monitoring & Logging

### Frontend Monitoring
- Console error tracking
- User interaction analytics
- Performance metrics
- API response times

### Backend Monitoring
- Request logging
- Model inference timing
- Error tracking
- Resource usage monitoring

### Example Metrics
```python
{
    "request_id": "uuid",
    "timestamp": "ISO8601",
    "endpoint": "/api/predict",
    "image_size": "640x480",
    "detection_count": 3,
    "inference_time_ms": 152.3,
    "response_time_ms": 187.5,
    "status_code": 200
}
```

## Extension Points

### Easy to Add
1. **New API endpoints** - Add routes in Flask
2. **New components** - React component system
3. **Database integration** - Add SQLAlchemy
4. **Authentication** - Add Flask-Login
5. **Web sockets** - Add Flask-SocketIO for real-time
6. **Caching** - Add Redis for performance

### Moderate Complexity
1. **Multi-model support** - Switch between models
2. **Model fine-tuning** - Training pipeline
3. **Advanced analytics** - Data aggregation
4. **Mobile app** - React Native
5. **Admin dashboard** - Statistics and monitoring

### Complex Additions
1. **Distributed inference** - Multiple GPU servers
2. **Edge deployment** - TensorFlow Lite, ONNX Runtime
3. **Video processing** - Frame extraction and analysis
4. **Real-time streaming** - WebSocket video stream
5. **ML pipeline** - AutoML, hyperparameter tuning

## Testing Architecture

### Frontend Testing
```
Unit Tests (Jest)
├── Component tests
├── Utility function tests
└── Hook tests

E2E Tests (Cypress)
├── Upload flow
├── Results display
└── Error handling
```

### Backend Testing
```
Unit Tests (pytest)
├── API endpoint tests
├── Image processing tests
└── Model loading tests

Integration Tests
├── Full request cycle
├── Error scenarios
└── Performance benchmarks
```

---

This architecture is designed for:
- ✅ Ease of development
- ✅ Clear separation of concerns
- ✅ Scalability
- ✅ Maintainability
- ✅ Extensibility
