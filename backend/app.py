"""
Garbage Detection Backend API
Flask server for serving garbage detection ML models
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from ultralytics import YOLO
from PIL import Image
import numpy as np
import io
import base64
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Load the pre-trained YOLOv5s model
try:
    model = YOLO('yolov5s.pt')
    print("✓ YOLOv5s model loaded successfully")
except Exception as e:
    print(f"✗ Error loading model: {e}")
    model = None

# Health check endpoint
@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None,
        'timestamp': datetime.now().isoformat()
    }), 200

# Predict endpoint - accepts image file or base64
@app.route('/api/predict', methods=['POST'])
def predict():
    """
    Predict garbage objects in an image
    
    Accepts:
    - file: Image file upload
    - image: Base64 encoded image string
    - base64_image: Base64 encoded image string (alternate)
    
    Returns:
    - predictions: List of detected objects with confidence scores
    - annotated_image: Base64 encoded image with bounding boxes
    """
    try:
        if model is None:
            return jsonify({'error': 'Model not loaded'}), 500
        
        # Handle image input
        image = None
        if 'file' in request.files:
            file = request.files['file']
            image = Image.open(file)
        elif request.is_json:
            data = request.get_json()
            if 'base64_image' in data:
                # Camera feed format
                image_data = base64.b64decode(data['base64_image'])
                image = Image.open(io.BytesIO(image_data))
            elif 'image' in data:
                # Standard base64 format
                image_data = base64.b64decode(data['image'])
                image = Image.open(io.BytesIO(image_data))
        
        if image is None:
            return jsonify({'error': 'No image provided'}), 400
        
        # Convert image to RGB if necessary
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # Run inference
        results = model(image)
        
        # Parse results
        predictions = []
        for result in results:
            for box in result.boxes:
                conf_value = float(box.conf[0]) if hasattr(box.conf, '__len__') else float(box.conf)
                class_id = int(box.cls)
                xyxy = box.xyxy[0].tolist() if hasattr(box.xyxy, 'tolist') else box.xyxy
                
                predictions.append({
                    'class': result.names[class_id],
                    'confidence': round(conf_value, 3),
                    'bbox': {
                        'x1': round(xyxy[0], 2),
                        'y1': round(xyxy[1], 2),
                        'x2': round(xyxy[2], 2),
                        'y2': round(xyxy[3], 2)
                    }
                })
        
        # Get annotated image
        annotated_img = results[0].plot(font_size=16)[:, :, ::-1]
        _, buffer = cv2.imencode('.jpg', annotated_img)
        annotated_b64 = base64.b64encode(buffer).decode('utf-8')
        
        return jsonify({
            'success': True,
            'predictions': predictions,
            'detection_count': len(predictions),
            'annotated_image': annotated_b64,
            'inference_time_ms': round(results[0].speed['inference'], 2),
            'model_info': {
                'model_name': 'YOLOv5s',
                'inference_time_ms': round(results[0].speed['inference'], 2)
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 400

# Batch predict endpoint
@app.route('/api/batch-predict', methods=['POST'])
def batch_predict():
    """
    Predict garbage objects in multiple images
    
    Accepts:
    - files: Multiple image files
    
    Returns:
    - results: List of predictions for each image
    """
    try:
        if model is None:
            return jsonify({'error': 'Model not loaded'}), 500
        
        if 'files' not in request.files:
            return jsonify({'error': 'No files provided'}), 400
        
        files = request.files.getlist('files')
        batch_results = []
        
        for file in files:
            try:
                image = Image.open(file)
                if image.mode != 'RGB':
                    image = image.convert('RGB')
                
                results = model(image)
                predictions = []
                
                for result in results:
                    for box in result.boxes:
                        conf_value = float(box.conf[0]) if hasattr(box.conf, '__len__') else float(box.conf)
                        class_id = int(box.cls)
                        
                        predictions.append({
                            'class': result.names[class_id],
                            'confidence': round(conf_value, 3)
                        })
                
                batch_results.append({
                    'filename': file.filename,
                    'predictions': predictions,
                    'detection_count': len(predictions)
                })
            except Exception as e:
                batch_results.append({
                    'filename': file.filename,
                    'error': str(e)
                })
        
        return jsonify({
            'success': True,
            'total_files': len(files),
            'results': batch_results
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 400

# Get model info
@app.route('/api/model-info', methods=['GET'])
def model_info():
    """Get information about the loaded model"""
    if model is None:
        return jsonify({'error': 'Model not loaded'}), 500
    
    # YOLOv5s default classes (COCO dataset)
    classes = {
        0: 'person', 1: 'bicycle', 2: 'car', 3: 'motorcycle', 4: 'airplane',
        5: 'bus', 6: 'train', 7: 'truck', 8: 'boat', 9: 'traffic light',
        10: 'fire hydrant', 11: 'stop sign', 12: 'parking meter', 13: 'bench',
        14: 'bird', 15: 'cat', 16: 'dog', 17: 'horse', 18: 'sheep', 19: 'cow',
        20: 'elephant', 21: 'bear', 22: 'zebra', 23: 'giraffe', 24: 'backpack',
        25: 'umbrella', 26: 'handbag', 27: 'tie', 28: 'suitcase', 29: 'frisbee',
        30: 'skis', 31: 'snowboard', 32: 'sports ball', 33: 'kite', 34: 'baseball bat',
        35: 'baseball glove', 36: 'skateboard', 37: 'surfboard', 38: 'tennis racket',
        39: 'bottle', 40: 'wine glass', 41: 'cup', 42: 'fork', 43: 'knife',
        44: 'spoon', 45: 'bowl', 46: 'banana', 47: 'apple', 48: 'sandwich',
        49: 'orange', 50: 'broccoli', 51: 'carrot', 52: 'hot dog', 53: 'pizza',
        54: 'donut', 55: 'cake', 56: 'chair', 57: 'couch', 58: 'potted plant',
        59: 'bed', 60: 'dining table', 61: 'toilet', 62: 'tv', 63: 'laptop',
        64: 'mouse', 65: 'remote', 66: 'keyboard', 67: 'cell phone', 68: 'microwave',
        69: 'oven', 70: 'toaster', 71: 'sink', 72: 'refrigerator', 73: 'book',
        74: 'clock', 75: 'vase', 76: 'scissors', 77: 'teddy bear', 78: 'hair drier',
        79: 'toothbrush'
    }
    
    return jsonify({
        'model_name': 'YOLOv5s',
        'version': '7.0+',
        'input_size': (640, 640),
        'framework': 'PyTorch',
        'num_classes': len(classes),
        'classes': classes,
        'description': 'YOLOv5 small model trained on COCO dataset for object detection'
    }), 200

if __name__ == '__main__':
    import cv2
    app.run(debug=True, host='0.0.0.0', port=5000)
