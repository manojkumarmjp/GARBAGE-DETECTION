import React from 'react';
import './PredictionResults.css';

function PredictionResults({ predictions, annotatedImage }) {
  const sortedPredictions = [...predictions.predictions].sort(
    (a, b) => b.confidence - a.confidence
  );

  const classStats = predictions.predictions.reduce((acc, pred) => {
    if (!acc[pred.class]) {
      acc[pred.class] = 0;
    }
    acc[pred.class]++;
    return acc;
  }, {});

  return (
    <div className="prediction-results">
      <div className="results-header">
        <h2>Detection Results</h2>
        <div className="results-stats">
          <div className="stat">
            <span className="stat-label">Total Detections:</span>
            <span className="stat-value">{predictions.detection_count}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Inference Time:</span>
            <span className="stat-value">{predictions.model_info.inference_time_ms}ms</span>
          </div>
        </div>
      </div>

      <div className="results-content">
        {annotatedImage && (
          <div className="annotated-image-container">
            <h3>Annotated Image</h3>
            <img src={annotatedImage} alt="Annotated detection results" />
          </div>
        )}

        <div className="predictions-container">
          <div className="predictions-summary">
            <h3>Object Summary</h3>
            <div className="class-stats">
              {Object.entries(classStats)
                .sort((a, b) => b[1] - a[1])
                .map(([className, count]) => (
                  <div key={className} className="class-stat-item">
                    <span className="class-name">{className}</span>
                    <span className="class-count">{count}</span>
                  </div>
                ))}
            </div>
          </div>

          <div className="predictions-detailed">
            <h3>Detailed Predictions</h3>
            <div className="predictions-list">
              {sortedPredictions.map((pred, idx) => (
                <div key={idx} className="prediction-item">
                  <div className="prediction-header">
                    <span className="prediction-class">{pred.class}</span>
                    <span className="prediction-confidence">
                      {(pred.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="prediction-bbox">
                    <small>
                      BBox: ({pred.bbox.x1.toFixed(0)}, {pred.bbox.y1.toFixed(0)}) -
                      ({pred.bbox.x2.toFixed(0)}, {pred.bbox.y2.toFixed(0)})
                    </small>
                  </div>
                  <div className="confidence-bar">
                    <div
                      className="confidence-fill"
                      style={{ width: `${pred.confidence * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PredictionResults;
