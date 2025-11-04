class JumpingJacksCounter {
    constructor() {
        this.jumpingJacksCount = 0;
        this.isActive = false;
        this.pose = null;
        this.camera = null;
        this.lastPosition = 'unknown';
        this.armState = 'down'; // 'down' or 'up'
        this.legState = 'together'; // 'together' or 'apart'
        this.minConfidence = 0.7;
        this.debounceCounter = 0;
        this.debounceThreshold = 5; // frames to wait before counting another jumping jack
        
        this.initializeElements();
        this.initializeMediaPipe();
        this.bindEvents();
    }

    initializeElements() {
        this.videoElement = document.getElementById('input_video');
        this.canvasElement = document.getElementById('output_canvas');
        this.canvasCtx = this.canvasElement.getContext('2d');
        this.countElement = document.getElementById('jumpingJacksCount');
        this.statusElement = document.getElementById('status');
        this.positionElement = document.getElementById('position');
        this.confidenceElement = document.getElementById('confidence');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.poseOverlay = document.getElementById('pose_overlay');
    }

    initializeMediaPipe() {
        this.pose = new Pose({
            locateFile: (file) => {
                return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
            }
        });

        this.pose.setOptions({
            modelComplexity: 1,
            smoothLandmarks: true,
            enableSegmentation: false,
            smoothSegmentation: false,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });

        this.pose.onResults(this.onResults.bind(this));
    }

    bindEvents() {
        this.startBtn.addEventListener('click', this.start.bind(this));
        this.pauseBtn.addEventListener('click', this.pause.bind(this));
        this.resetBtn.addEventListener('click', this.reset.bind(this));
    }

    async start() {
        try {
            this.updateStatus('Starting camera...');
            
            if (!this.camera) {
                this.camera = new Camera(this.videoElement, {
                    onFrame: async () => {
                        if (this.isActive) {
                            await this.pose.send({ image: this.videoElement });
                        }
                    },
                    width: 640,
                    height: 480
                });
            }

            await this.camera.start();
            this.isActive = true;
            this.updateStatus('Active - Perform jumping jacks!');
            this.updateButtons(true);
            
        } catch (error) {
            console.error('Error starting camera:', error);
            this.updateStatus('Error: Could not access camera');
            alert('Could not access camera. Please ensure you have granted camera permissions.');
        }
    }

    pause() {
        this.isActive = false;
        this.updateStatus('Paused');
        this.updateButtons(false);
    }

    reset() {
        this.jumpingJacksCount = 0;
        this.armState = 'down';
        this.legState = 'together';
        this.debounceCounter = 0;
        this.updateCount();
        this.updateStatus('Reset - Ready to start');
        this.updatePosition('Unknown');
        this.updateConfidence(0);
    }

    updateButtons(isActive) {
        this.startBtn.disabled = isActive;
        this.pauseBtn.disabled = !isActive;
    }

    updateCount() {
        this.countElement.textContent = this.jumpingJacksCount;
        // Add pulse animation
        const counterCircle = document.querySelector('.counter-circle');
        counterCircle.classList.add('pulse');
        setTimeout(() => counterCircle.classList.remove('pulse'), 300);
    }

    updateStatus(status) {
        this.statusElement.textContent = status;
    }

    updatePosition(position) {
        this.positionElement.textContent = position;
        this.lastPosition = position;
    }

    updateConfidence(confidence) {
        this.confidenceElement.textContent = `${Math.round(confidence * 100)}%`;
    }

    onResults(results) {
        if (!this.isActive) return;

        // Clear canvas
        this.canvasCtx.save();
        this.canvasCtx.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);

        // Set canvas size to match video
        this.canvasElement.width = this.videoElement.videoWidth;
        this.canvasElement.height = this.videoElement.videoHeight;

        if (results.poseLandmarks) {
            this.drawPose(results.poseLandmarks);
            this.analyzeJumpingJacks(results.poseLandmarks);
            this.poseOverlay.className = 'pose-overlay pose-detected';
        } else {
            this.updatePosition('No pose detected');
            this.updateConfidence(0);
            this.poseOverlay.className = 'pose-overlay pose-not-detected';
        }

        this.canvasCtx.restore();
    }

    drawPose(landmarks) {
        // Draw pose connections
        drawConnectors(this.canvasCtx, landmarks, POSE_CONNECTIONS, {
            color: '#00FF00',
            lineWidth: 4
        });

        // Draw pose landmarks
        drawLandmarks(this.canvasCtx, landmarks, {
            color: '#FF0000',
            lineWidth: 2,
            radius: 6
        });
    }

    analyzeJumpingJacks(landmarks) {
        // Get key landmarks
        const leftWrist = landmarks[15];
        const rightWrist = landmarks[16];
        const leftShoulder = landmarks[11];
        const rightShoulder = landmarks[12];
        const leftHip = landmarks[23];
        const rightHip = landmarks[24];
        const leftAnkle = landmarks[27];
        const rightAnkle = landmarks[28];
        const nose = landmarks[0];

        // Calculate confidence as average of key landmarks
        const keyLandmarks = [leftWrist, rightWrist, leftShoulder, rightShoulder, 
                            leftHip, rightHip, leftAnkle, rightAnkle];
        const avgConfidence = keyLandmarks.reduce((sum, landmark) => 
            sum + (landmark ? landmark.visibility : 0), 0) / keyLandmarks.length;

        this.updateConfidence(avgConfidence);

        if (avgConfidence < this.minConfidence) {
            this.updatePosition('Low confidence - adjust position');
            return;
        }

        // Analyze arm position
        const leftArmUp = leftWrist.y < leftShoulder.y - 0.1;
        const rightArmUp = rightWrist.y < rightShoulder.y - 0.1;
        const armsUp = leftArmUp && rightArmUp;

        // Analyze leg position
        const legDistance = Math.abs(leftAnkle.x - rightAnkle.x);
        const shoulderDistance = Math.abs(leftShoulder.x - rightShoulder.x);
        const legsApart = legDistance > shoulderDistance * 1.5;

        // Update current states
        const newArmState = armsUp ? 'up' : 'down';
        const newLegState = legsApart ? 'apart' : 'together';

        // Detect jumping jack completion
        if (this.debounceCounter > 0) {
            this.debounceCounter--;
        }

        // A jumping jack is complete when:
        // 1. Arms go from down to up and back to down
        // 2. Legs go from together to apart and back to together
        // 3. Both movements happen in coordination
        if (this.debounceCounter === 0) {
            const armCycle = this.armState === 'down' && newArmState === 'up';
            const legCycle = this.legState === 'together' && newLegState === 'apart';
            
            if (armCycle && legCycle) {
                this.jumpingJacksCount++;
                this.updateCount();
                this.debounceCounter = this.debounceThreshold;
                this.updatePosition('Jumping Jack Detected! 🎉');
            }
        }

        // Update states
        this.armState = newArmState;
        this.legState = newLegState;

        // Update position display
        if (this.debounceCounter === 0) {
            let positionText = '';
            if (armsUp && legsApart) {
                positionText = 'Arms Up, Legs Apart ✓';
            } else if (!armsUp && !legsApart) {
                positionText = 'Arms Down, Legs Together ✓';
            } else if (armsUp && !legsApart) {
                positionText = 'Arms Up, Legs Together';
            } else if (!armsUp && legsApart) {
                positionText = 'Arms Down, Legs Apart';
            } else {
                positionText = 'Transitioning...';
            }
            this.updatePosition(positionText);
        }

        // Update pose overlay with detailed info
        this.poseOverlay.innerHTML = `
            <div>Pose Detected ✓</div>
            <div>Arms: ${this.armState}</div>
            <div>Legs: ${this.legState}</div>
            <div>Confidence: ${Math.round(avgConfidence * 100)}%</div>
        `;
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const jumpingJacksCounter = new JumpingJacksCounter();
    
    // Add some helpful tips
    console.log('Jumping Jacks Counter initialized!');
    console.log('Tips for better detection:');
    console.log('- Ensure good lighting');
    console.log('- Stand back so your whole body is visible');
    console.log('- Perform jumping jacks with clear arm and leg movements');
    console.log('- Raise your arms above your head for best detection');
});

// Handle errors
window.addEventListener('error', (event) => {
    console.error('Application error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
});
