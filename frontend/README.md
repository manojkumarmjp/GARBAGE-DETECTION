# Garbage Detection Frontend

## Overview
Modern React-based web application for the Garbage Detection system. Upload images to detect and identify garbage/objects using AI-powered computer vision.

## Installation

### Prerequisites
- Node.js 14+ 
- npm or yarn

### Setup

1. Install dependencies:
```bash
npm install
```

or with yarn:
```bash
yarn install
```

## Running the Application

### Development Mode

```bash
npm start
```

The application will open at `http://localhost:3000` in your default browser.

### Production Build

```bash
npm run build
```

This creates an optimized production build in the `build/` directory.

## Features

- **Image Upload**: Drag & drop or click to upload images
- **Real-time Detection**: Get instant object detection results
- **Annotated Display**: View images with bounding boxes around detected objects
- **Detailed Analytics**: 
  - Confidence scores for each detection
  - Bounding box coordinates
  - Object summary statistics
- **Model Information**: View loaded model details and capabilities
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── ImageUploader.js
│   │   ├── ImageUploader.css
│   │   ├── PredictionResults.js
│   │   ├── PredictionResults.css
│   │   ├── ModelInfo.js
│   │   └── ModelInfo.css
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
├── package.json
└── README.md
```

## Components

### ImageUploader
Handles image upload via drag-and-drop or file selection.

**Props:**
- `onImageUpload`: Callback function when image is selected
- `loading`: Boolean indicating if processing is in progress

### PredictionResults
Displays detection results including annotated image and detailed predictions.

**Props:**
- `predictions`: Object containing prediction data
- `annotatedImage`: Base64 encoded annotated image

### ModelInfo
Displays information about the loaded ML model.

**Props:**
- `modelInfo`: Object containing model metadata

## API Integration

The frontend communicates with the backend API at `http://localhost:5000`. 

Key endpoints used:
- `GET /api/health` - Check backend status
- `GET /api/model-info` - Get model information
- `POST /api/predict` - Upload image for detection

## Configuration

The API proxy is configured in `package.json`:
```json
"proxy": "http://localhost:5000"
```

To change the backend URL, modify this setting or update the API calls in the components.

## Styling

The application uses:
- CSS3 with flexbox and grid layouts
- Gradient backgrounds
- Smooth animations and transitions
- Mobile-first responsive design

### Color Scheme
- Primary: `#667eea` (Purple-blue)
- Secondary: `#764ba2` (Purple)
- Background Gradient: `135deg` from primary to secondary

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Android)

## Performance

- Images are sent as multipart form data
- Annotated images are received as base64 strings
- Results display with smooth animations
- Lazy loading for better performance

## Troubleshooting

**Backend not responding:**
- Ensure backend is running on `http://localhost:5000`
- Check browser console for CORS errors
- Verify backend is not behind a firewall

**Images not uploading:**
- Check file size (should be reasonable size)
- Ensure supported image format (JPG, PNG, GIF, WebP)
- Check browser console for detailed error messages

**Slow performance:**
- Large images take longer to process
- Ensure backend has sufficient resources
- Try with smaller images first

## Environment Variables

Create a `.env` file in the frontend directory if you need to configure:
```
REACT_APP_API_URL=http://localhost:5000
```

Then reference it in your components:
```javascript
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
```

## Development Tips

- React DevTools browser extension is useful for debugging
- Check browser console for error messages
- Use network tab to inspect API calls
- Test with various image sizes and formats

## Building for Production

1. Create production build:
```bash
npm run build
```

2. Deploy the `build/` folder to your hosting service
3. Configure backend API URL for production environment

## License

This project is part of the Garbage Detection system.

## Support

For issues or questions, refer to the main project documentation or contact the development team.
