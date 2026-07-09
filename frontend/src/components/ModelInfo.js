import React, { useState } from 'react';
import './ModelInfo.css';

function ModelInfo({ modelInfo }) {
  const [showDetails, setShowDetails] = useState(false);

  const displayClasses = Object.entries(modelInfo.classes)
    .slice(0, 10)
    .map(([id, name]) => ({ id, name }));

  return (
    <div className="model-info">
      <div className="model-info-header" onClick={() => setShowDetails(!showDetails)}>
        <div className="model-info-title">
          <span className="model-icon">⚙️</span>
          <div>
            <h3>{modelInfo.model_name}</h3>
            <p>{modelInfo.description}</p>
          </div>
        </div>
        <span className={`toggle-icon ${showDetails ? 'open' : ''}`}>▼</span>
      </div>

      {showDetails && (
        <div className="model-info-details">
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Version:</span>
              <span className="info-value">{modelInfo.version}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Framework:</span>
              <span className="info-value">{modelInfo.framework}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Input Size:</span>
              <span className="info-value">
                {modelInfo.input_size[0]} × {modelInfo.input_size[1]}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Classes:</span>
              <span className="info-value">{modelInfo.num_classes}</span>
            </div>
          </div>

          <div className="classes-preview">
            <p className="classes-label">Sample Detectable Classes:</p>
            <div className="class-tags">
              {displayClasses.map(({ id, name }) => (
                <span key={id} className="class-tag">
                  {name}
                </span>
              ))}
              {modelInfo.num_classes > 10 && (
                <span className="class-tag more">+{modelInfo.num_classes - 10} more</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ModelInfo;
