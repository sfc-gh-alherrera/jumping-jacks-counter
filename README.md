# Jumping Jacks Counter App

A real-time jumping jacks counter using MediaPipe pose detection technology. This web application uses your camera to automatically detect and count jumping jacks exercises.

## Features

- **Real-time pose detection** using MediaPipe
- **Automatic jumping jacks counting** with visual feedback
- **Live video feed** with pose landmarks overlay
- **Responsive design** that works on desktop and mobile
- **Start/Pause/Reset controls** for easy exercise management
- **Status indicators** showing pose confidence and position
- **Visual feedback** with animations and status updates

## How It Works

The app uses MediaPipe's pose detection to track your body movements and identify jumping jack patterns by:

1. **Tracking arm movements**: Detecting when arms go from down to up position
2. **Tracking leg movements**: Detecting when legs spread apart and come together
3. **Coordinated movement detection**: Counting only when both arm and leg movements occur together
4. **Confidence filtering**: Only counting movements with high pose detection confidence

## Getting Started

### Prerequisites

- Modern web browser with camera access
- Camera/webcam
- HTTPS connection (required for camera access)

### Installation

1. Clone or download this repository
2. Serve the files through a web server (due to CORS and camera restrictions)

#### Option 1: Using Python (if installed)
```bash
# Navigate to the project directory
cd jumping-jacks-counter

# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

#### Option 2: Using Node.js (if installed)
```bash
# Install a simple server
npm install -g http-server

# Navigate to project directory and start
cd jumping-jacks-counter
http-server -p 8000
```

#### Option 3: Using VS Code
- Install the "Live Server" extension
- Right-click on `index.html` and select "Open with Live Server"

3. Open your browser and navigate to `http://localhost:8000`
4. Allow camera permissions when prompted

## How to Use

1. **Position yourself**: Stand back from your camera so your entire body is visible
2. **Click "Start"**: This will activate the camera and pose detection
3. **Perform jumping jacks**: 
   - Jump while spreading your legs apart
   - Simultaneously raise your arms above your head
   - Return to starting position (feet together, arms down)
4. **Watch the counter**: The app will automatically detect and count valid jumping jacks
5. **Use controls**: 
   - **Pause**: Temporarily stop counting while keeping camera active
   - **Reset**: Clear the counter and start over

## Tips for Best Results

- **Good lighting**: Ensure you're well-lit and clearly visible
- **Contrasting background**: Stand against a plain background when possible
- **Full body visibility**: Make sure your entire body fits in the camera frame
- **Clear movements**: Perform jumping jacks with exaggerated arm and leg movements
- **Stable camera**: Keep your device steady while exercising
- **Proper form**: Raise arms fully above your head for best detection

## Technical Details

### Technologies Used

- **HTML5**: Structure and video element
- **CSS3**: Styling with gradients, animations, and responsive design
- **JavaScript**: Application logic and MediaPipe integration
- **MediaPipe**: Google's pose detection framework
- **Camera API**: Browser camera access

### Browser Compatibility

- Chrome/Chromium 88+
- Firefox 85+
- Safari 14+
- Edge 88+

**Note**: Camera access requires HTTPS in production environments.

### Key Components

- **Pose Detection**: MediaPipe Pose model for real-time body tracking
- **Movement Analysis**: Custom algorithm to detect jumping jack patterns
- **Debouncing**: Prevents multiple counts for single movements
- **Confidence Filtering**: Ensures accurate pose detection before counting

## Troubleshooting

### Camera Issues
- **Permission denied**: Check browser settings and allow camera access
- **Camera not found**: Ensure camera is connected and not used by other applications
- **Poor detection**: Improve lighting and ensure full body is visible

### Performance Issues
- **Slow detection**: Close other applications using camera/CPU
- **Laggy video**: Try reducing browser zoom or closing other tabs

### Counting Issues
- **Not counting**: Check that arms go fully above head and legs spread wide
- **Multiple counts**: Ensure complete jumping jack cycles (up and down)
- **Low confidence**: Improve lighting and positioning

## File Structure

```
jumping-jacks-counter/
├── index.html          # Main HTML file
├── styles.css          # CSS styling
├── script.js           # JavaScript application logic
└── README.md           # This file
```

## Customization

You can customize the app by modifying:

- **Detection sensitivity**: Adjust `minConfidence` in `script.js`
- **Debounce timing**: Modify `debounceThreshold` for counting frequency
- **Visual styling**: Update colors and animations in `styles.css`
- **Detection parameters**: Fine-tune pose detection thresholds

## License

This project is open source and available under the MIT License.

## Credits

- Built with [MediaPipe](https://mediapipe.dev/) by Google
- Icons and styling inspired by modern fitness apps
- Created with ❤️ for fitness enthusiasts

## Contributing

Feel free to submit issues, feature requests, or pull requests to improve the app!
