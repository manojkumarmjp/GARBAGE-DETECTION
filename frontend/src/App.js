import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ImageUploader from './components/ImageUploader';
import PredictionResults from './components/PredictionResults';
import ModelInfo from './components/ModelInfo';
import CameraCapture from './components/CameraCapture';
import './App.css';

function App() {
  const [mode, setMode] = useState('image'); // 'image' or 'camera'
  const [loading, setLoading] = useState(false);
  const [predictions, setPredictions] = useState(null);
  const [annotatedImage, setAnnotatedImage] = useState(null);
  const [error, setError] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);

  useEffect(() => {
    // Fetch model info on component mount
    fetchModelInfo();
  }, []);

  const fetchModelInfo = async () => {
    try {
      const response = await axios.get('/api/model-info');
      setModelInfo(response.data);
    } catch (err) {
      console.error('Error fetching model info:', err);
    }
  };

  const handleImageUpload = async (file) => {
    setLoading(true);
    setError(null);
    setPredictions(null);
    setAnnotatedImage(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post('/api/predict', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setPredictions(response.data);
      if (response.data.annotated_image) {
        setAnnotatedImage(`data:image/jpeg;base64,${response.data.annotated_image}`);
      }
    } catch (err) {
      setError(
        err.response?.data?.error || 'Error processing image. Please try again.'
      );
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🗑️ Garbage Detection</h1>
        <p>AI-powered waste detection and recognition system</p>
      </header>

      <main className="app-main">
        <div className="container">
          {modelInfo && <ModelInfo modelInfo={modelInfo} />}

          {/* Mode Switcher */}
          <div className="mode-switcher">
            <button
              className={`mode-btn ${mode === 'image' ? 'active' : ''}`}
              onClick={() => {
                setMode('image');
                setPredictions(null);
                setAnnotatedImage(null);
                setError(null);
              }}
            >
              📸 Image Upload
            </button>
            <button
              className={`mode-btn ${mode === 'camera' ? 'active' : ''}`}
              onClick={() => {
                setMode('camera');
                setPredictions(null);
                setAnnotatedImage(null);
                setError(null);
              }}
            >
              🎥 Real-time Camera
            </button>
          </div>

          {/* Image Upload Mode */}
          {mode === 'image' && (
            <>
              <ImageUploader onImageUpload={handleImageUpload} loading={loading} />
              {error && <div className="error-message">{error}</div>}
              {predictions && (
                <PredictionResults
                  predictions={predictions}
                  annotatedImage={annotatedImage}
                />
              )}
              {loading && <div className="loading-spinner">Processing image...</div>}
            </>
          )}

          {/* Camera Mode */}
          {mode === 'camera' && (
            <CameraCapture 
              onDetection={(data) => {
                setPredictions(data.predictions);
                setAnnotatedImage(data.annotatedImage);
              }}
            />
          )}
        </div>
      </main>

      <footer className="app-footer">
        <p>
          Powered by YOLOv5 | Garbage Detection v1.0
        </p>
      </footer>
    </div>
  );
}

export default App;
