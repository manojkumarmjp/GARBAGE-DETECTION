# Backend API Documentation

## Overview
Flask-based REST API for Garbage Detection using YOLOv5 object detection model.

## Installation

### Prerequisites
- Python 3.8+
- pip or conda

### Setup

1. Create a virtual environment:
```bash
python -m venv venv
source venv/Scripts/activate  # On Windows
# or
source venv/bin/activate  # On macOS/Linux
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

## Running the Server

```bash
python app.py
```

The API will be available at `http://localhost:5000`

## API Endpoints

### 1. Health Check
**GET** `/api/health`

Check if the API is running and model is loaded.

**Response:**
```json
{
  "status": "healthy",
  "model_loaded": true,
  "timestamp": "2024-07-09T10:30:00"
}
```

### 2. Get Model Info
**GET** `/api/model-info`

Get information about the loaded model.

**Response:**
```json
{
  "model_name": "YOLOv5s",
  "version": "7.0+",
  "input_size": [640, 640],
  "framework": "PyTorch",
  "num_classes": 80,
  "classes": { "0": "person", "1": "bicycle", ... },
  "description": "YOLOv5 small model trained on COCO dataset"
}
```

### 3. Single Image Prediction
**POST** `/api/predict`

Detect garbage objects in a single image.

**Request (multipart/form-data):**
```
file: <image_file>
```

**Response:**
```json
{
  "success": true,
  "predictions": [
    {
      "class": "bottle",
      "confidence": 0.92,
      "bbox": {
        "x1": 100.5,
        "y1": 150.3,
        "x2": 200.8,
        "y2": 300.2
      }
    }
  ],
  "detection_count": 1,
  "annotated_image": "base64_encoded_image_string",
  "model_info": {
    "model_name": "YOLOv5s",
    "inference_time_ms": 153.7
  }
}
```

### 4. Batch Image Prediction
**POST** `/api/batch-predict`

Detect objects in multiple images at once.

**Request (multipart/form-data):**
```
files: <image_file_1>, <image_file_2>, ...
```

**Response:**
```json
{
  "success": true,
  "total_files": 2,
  "results": [
    {
      "filename": "image1.jpg",
      "predictions": [...],
      "detection_count": 3
    },
    {
      "filename": "image2.jpg",
      "predictions": [...],
      "detection_count": 2
    }
  ]
}
```

## Error Handling

All error responses follow this format:
```json
{
  "error": "Error message description"
}
```

Common HTTP status codes:
- `200`: Success
- `400`: Bad request
- `500`: Server error (model not loaded)

## CORS

CORS is enabled to allow requests from the frontend running on different ports.

## Model Information

- **Model**: YOLOv5s (Small variant)
- **Dataset**: COCO (Common Objects in Context)
- **Classes**: 80 object classes
- **Framework**: PyTorch
- **Input**: 640x640 RGB images
- **Output**: Bounding boxes with class labels and confidence scores

## Notes

- The model weights are downloaded on first run
- Images are automatically resized to fit the model input
- Supported image formats: JPG, PNG, GIF, WebP
- Base64 encoded images can be up to ~5MB

## Troubleshooting

**Model loading fails:**
- Ensure you have sufficient disk space for model weights (~100MB)
- Check internet connection for downloading model weights
- Verify PyTorch installation: `python -c "import torch; print(torch.__version__)"`

**Out of memory errors:**
- Reduce batch size
- Use smaller model variant (yolov5n.pt instead of yolov5s.pt)
- Close other applications

**CORS errors:**
- Ensure frontend and backend are connecting correctly
- Check that the frontend is making requests to `http://localhost:5000`
