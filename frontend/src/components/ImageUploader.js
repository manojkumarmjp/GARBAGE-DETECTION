import React, { useRef } from 'react';
import './ImageUploader.css';

function ImageUploader({ onImageUpload, loading }) {
  const fileInputRef = useRef(null);

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onImageUpload(file);
    } else {
      alert('Please select a valid image file');
    }
  };

  const handleDragDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();

    const files = event.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        onImageUpload(file);
      } else {
        alert('Please drop a valid image file');
      }
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <div
      className="image-uploader"
      onDrop={handleDragDrop}
      onDragOver={handleDragOver}
      onClick={() => fileInputRef.current?.click()}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        disabled={loading}
        style={{ display: 'none' }}
      />

      <div className="upload-content">
        <div className="upload-icon">📸</div>
        <h2>Upload an Image</h2>
        <p>Drag and drop your image here, or click to select</p>
        <p className="upload-hint">Supported formats: JPG, PNG, GIF, WebP</p>
        <button className="upload-button" disabled={loading}>
          {loading ? 'Processing...' : 'Select Image'}
        </button>
      </div>
    </div>
  );
}

export default ImageUploader;
