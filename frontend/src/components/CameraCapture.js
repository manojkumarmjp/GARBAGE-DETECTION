import React, { useRef, useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/CameraCapture.css';

const CameraCapture = ({ onDetection }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [predictions, setPredictions] = useState([]);
  const [annotatedImage, setAnnotatedImage] = useState(null);
  const [inferenceTime, setInferenceTime] = useState(0);
  const [frameRate, setFrameRate] = useState(0);
  const [capturedPhotos, setCapturedPhotos] = useState([]);
  const streamIntervalRef = useRef(null);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(Date.now());

  // Start camera stream
  const startCamera = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'environment'
        },
        audio: false
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsStreaming(true);
        startDetection();
      }
    } catch (err) {
      setError(`Camera error: ${err.message}`);
      setIsStreaming(false);
    }
  };

  // Stop camera stream
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsStreaming(false);
      
      if (streamIntervalRef.current) {
        clearInterval(streamIntervalRef.current);
      }
      
      setPredictions([]);
      setAnnotatedImage(null);
    }
  };

  // Capture frame and send for detection
  const captureFrame = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const context = canvasRef.current.getContext('2d');
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    
    context.drawImage(videoRef.current, 0, 0);
    const frameData = canvasRef.current.toDataURL('image/jpeg', 0.8);

    try {
      setLoading(true);
      const response = await axios.post('/api/predict', {
        base64_image: frameData.split(',')[1]
      });

      if (response.data) {
        setPredictions(response.data.predictions || []);
        setAnnotatedImage(response.data.annotated_image);
        setInferenceTime(response.data.inference_time_ms || 0);
        
        // Update frame rate
        frameCountRef.current++;
        const now = Date.now();
        const elapsed = (now - lastTimeRef.current) / 1000;
        if (elapsed >= 1) {
          setFrameRate(Math.round(frameCountRef.current / elapsed));
          frameCountRef.current = 0;
          lastTimeRef.current = now;
        }

        if (onDetection) {
          onDetection({
            predictions: response.data.predictions,
            annotatedImage: response.data.annotated_image
          });
        }
      }
    } catch (err) {
      console.error('Detection error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Start continuous detection
  const startDetection = () => {
    if (streamIntervalRef.current) {
      clearInterval(streamIntervalRef.current);
    }
    
    streamIntervalRef.current = setInterval(() => {
      captureFrame();
    }, 500); // Capture every 500ms (2 FPS)
  };

  // Capture and save photo
  const capturePhoto = () => {
    if (!canvasRef.current) return;

    const timestamp = new Date();
    const formattedTime = timestamp.toLocaleString();
    
    // Get the annotated image if available, otherwise use current frame
    const photoData = annotatedImage || canvasRef.current.toDataURL('image/jpeg', 0.9);
    const photoSource = annotatedImage ? `data:image/jpeg;base64,${annotatedImage}` : photoData;

    const newPhoto = {
      id: Date.now(),
      timestamp: formattedTime,
      image: photoSource,
      detections: predictions.length,
      objects: predictions
    };

    setCapturedPhotos(prev => [newPhoto, ...prev]);
  };

  // Download captured photo
  const downloadPhoto = (photo) => {
    const link = document.createElement('a');
    link.href = photo.image;
    link.download = `garbage-detection-${photo.id}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Delete captured photo
  const deletePhoto = (photoId) => {
    setCapturedPhotos(prev => prev.filter(p => p.id !== photoId));
  };

  // Clear all photos
  const clearAllPhotos = () => {
    setCapturedPhotos([]);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const objectSummary = {};
  predictions.forEach(pred => {
    const className = pred.class || 'Unknown';
    objectSummary[className] = (objectSummary[className] || 0) + 1;
  });

  const sortedObjects = Object.entries(objectSummary)
    .sort(([, a], [, b]) => b - a);

  return (
    <div className="camera-capture-container">
      <div className="camera-controls">
        <button 
          className="camera-btn"
          onClick={isStreaming ? stopCamera : startCamera}
        >
          {isStreaming ? '⏹ Stop Camera' : '📷 Start Camera'}
        </button>
        {isStreaming && (
          <button 
            className="camera-btn capture-btn"
            onClick={capturePhoto}
            disabled={!annotatedImage}
            title="Capture current frame with detection results"
          >
            📸 Capture Photo
          </button>
        )}
        <span className="frame-rate">FPS: {frameRate}</span>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="camera-display-container">
        <div className="video-section">
          <video 
            ref={videoRef} 
            className="video-feed"
            onLoadedMetadata={() => console.log('Video loaded')}
          />
          <canvas ref={canvasRef} style={{ display: 'none' }} />
          {loading && <div className="loading-overlay">Processing...</div>}
        </div>

        <div className="detection-results-section">
          {annotatedImage && (
            <div className="annotated-image-container">
              <img 
                src={`data:image/jpeg;base64,${annotatedImage}`} 
                alt="Annotated detection result"
                className="annotated-image"
              />
            </div>
          )}

          <div className="detection-stats">
            <div className="stat-item">
              <span className="stat-label">Objects Detected:</span>
              <span className="stat-value">{predictions.length}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Inference Time:</span>
              <span className="stat-value">{inferenceTime}ms</span>
            </div>
          </div>

          {sortedObjects.length > 0 && (
            <div className="object-summary">
              <h3>Detected Objects</h3>
              <ul>
                {sortedObjects.map(([name, count]) => (
                  <li key={name}>
                    <span className="object-name">{name}</span>
                    <span className="object-count">×{count}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {isStreaming && predictions.length === 0 && !loading && (
            <div className="no-detections">
              Waiting for detections...
            </div>
          )}
        </div>
      </div>

      {/* Captured Photos Gallery */}
      {capturedPhotos.length > 0 && (
        <div className="captured-photos-section">
          <div className="photos-header">
            <h3>📷 Captured Photos ({capturedPhotos.length})</h3>
            <button className="clear-all-btn" onClick={clearAllPhotos}>
              Clear All
            </button>
          </div>

          <div className="photos-gallery">
            {capturedPhotos.map(photo => (
              <div key={photo.id} className="photo-card">
                <div className="photo-image-container">
                  <img src={photo.image} alt={`Capture ${photo.id}`} className="photo-image" />
                  <div className="photo-overlay">
                    <div className="photo-stats">
                      <span className="stat-badge">{photo.detections} Objects</span>
                    </div>
                  </div>
                </div>

                <div className="photo-info">
                  <div className="photo-timestamp">{photo.timestamp}</div>
                  <div className="photo-objects">
                    {photo.objects.slice(0, 3).map((obj, idx) => (
                      <span key={idx} className="object-tag">
                        {obj.class}
                      </span>
                    ))}
                    {photo.objects.length > 3 && (
                      <span className="object-tag more">+{photo.objects.length - 3}</span>
                    )}
                  </div>
                </div>

                <div className="photo-actions">
                  <button 
                    className="action-btn download-btn"
                    onClick={() => downloadPhoto(photo)}
                    title="Download photo"
                  >
                    ⬇️
                  </button>
                  <button 
                    className="action-btn delete-btn"
                    onClick={() => deletePhoto(photo.id)}
                    title="Delete photo"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {isStreaming && predictions.length > 0 && (
        <div className="predictions-list">
          <h3>Detailed Detections ({predictions.length})</h3>
          <ul>
            {predictions
              .sort((a, b) => (b.confidence || 0) - (a.confidence || 0))
              .slice(0, 10)
              .map((pred, idx) => (
                <li key={idx} className="prediction-item">
                  <div className="prediction-header">
                    <span className="pred-class">{pred.class}</span>
                    <span className="pred-confidence">
                      {((pred.confidence || 0) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="confidence-bar">
                    <div 
                      className="confidence-fill"
                      style={{ width: `${(pred.confidence || 0) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default CameraCapture;
