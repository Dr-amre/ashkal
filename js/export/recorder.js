/* ===================================================
   ASHKAL - Export Recorder
   Canvas recording for GIF/Video export
   =================================================== */

(function () {
    'use strict';

    class ExportRecorder {
        constructor() {
            this.mediaRecorder = null;
            this.recordedChunks = [];
            this.isRecording = false;
            this.canvas = null;
            this.onProgress = null;
            this.onComplete = null;
        }

        /**
         * Initialize recorder with canvas
         */
        init(canvas) {
            this.canvas = canvas;
            return this;
        }

        /**
         * Start recording video (WebM/MP4)
         */
        startVideoRecording(options = {}) {
            if (!this.canvas) {
                console.error('Canvas not initialized');
                return false;
            }

            const fps = options.fps || 30;
            const mimeType = this.getSupportedMimeType(options.format || 'webm');

            if (!mimeType) {
                console.error('No supported video format found');
                return false;
            }

            try {
                const stream = this.canvas.captureStream(fps);
                this.mediaRecorder = new MediaRecorder(stream, {
                    mimeType: mimeType,
                    videoBitsPerSecond: options.quality === 'high' ? 8000000 :
                        options.quality === 'low' ? 2000000 : 5000000
                });

                this.recordedChunks = [];

                this.mediaRecorder.ondataavailable = (event) => {
                    if (event.data.size > 0) {
                        this.recordedChunks.push(event.data);
                    }
                };

                this.mediaRecorder.onstop = () => {
                    this.finishRecording(options.format || 'webm');
                };

                this.mediaRecorder.start(100); // Collect data every 100ms
                this.isRecording = true;
                return true;
            } catch (error) {
                console.error('Failed to start recording:', error);
                return false;
            }
        }

        /**
         * Stop video recording
         */
        stopVideoRecording() {
            if (this.mediaRecorder && this.isRecording) {
                this.mediaRecorder.stop();
                this.isRecording = false;
            }
        }

        /**
         * Get supported mime type
         */
        getSupportedMimeType(format) {
            const types = {
                'webm': ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'],
                'mp4': ['video/mp4', 'video/webm'] // Fallback to webm if mp4 not supported
            };

            const candidates = types[format] || types['webm'];

            for (const type of candidates) {
                if (MediaRecorder.isTypeSupported(type)) {
                    return type;
                }
            }
            return null;
        }

        /**
         * Finish recording and trigger download
         */
        finishRecording(format) {
            const blob = new Blob(this.recordedChunks, {
                type: format === 'mp4' ? 'video/mp4' : 'video/webm'
            });

            const url = URL.createObjectURL(blob);
            const filename = `ashkal-animation-${Date.now()}.${format}`;

            this.downloadFile(url, filename);

            if (this.onComplete) {
                this.onComplete(blob, url);
            }

            this.recordedChunks = [];
        }

        /**
         * Capture frames for GIF export
         */
        async captureFramesForGIF(duration, fps, onProgress) {
            if (!this.canvas) {
                console.error('Canvas not initialized');
                return [];
            }

            const frames = [];
            const totalFrames = Math.ceil(duration * fps);
            const frameInterval = 1000 / fps;

            return new Promise((resolve) => {
                let frameCount = 0;

                const captureFrame = () => {
                    if (frameCount >= totalFrames) {
                        resolve(frames);
                        return;
                    }

                    // Capture current canvas state
                    const imageData = this.canvas.toDataURL('image/png');
                    frames.push(imageData);

                    frameCount++;

                    if (onProgress) {
                        onProgress(frameCount / totalFrames);
                    }

                    setTimeout(captureFrame, frameInterval);
                };

                captureFrame();
            });
        }

        /**
         * Export as GIF (requires gif.js library or uses simple approach)
         */
        async exportGIF(options = {}) {
            const duration = options.duration || 5;
            const fps = options.fps || 15;
            const width = options.width || this.canvas.width;
            const height = options.height || this.canvas.height;

            if (this.onProgress) {
                this.onProgress(0, 'Capturing frames...');
            }

            const frames = await this.captureFramesForGIF(duration, fps, (progress) => {
                if (this.onProgress) {
                    this.onProgress(progress * 0.5, 'Capturing frames...');
                }
            });

            // Check if gif.js is available
            if (typeof GIF !== 'undefined') {
                return this.createGIFWithLibrary(frames, { width, height, fps });
            } else {
                // Fallback: Download frames as zip or first frame as PNG
                console.warn('gif.js library not loaded. Exporting first frame as PNG.');
                this.downloadFile(frames[0], `ashkal-frame-${Date.now()}.png`);
                return null;
            }
        }

        /**
         * Create GIF using gif.js library
         */
        createGIFWithLibrary(frames, options) {
            return new Promise((resolve, reject) => {
                const gif = new GIF({
                    workers: 2,
                    quality: 10,
                    width: options.width,
                    height: options.height,
                    workerScript: 'js/lib/gif.worker.js'
                });

                const loadImage = (src) => {
                    return new Promise((res) => {
                        const img = new Image();
                        img.onload = () => res(img);
                        img.src = src;
                    });
                };

                const addFrames = async () => {
                    for (let i = 0; i < frames.length; i++) {
                        const img = await loadImage(frames[i]);
                        gif.addFrame(img, { delay: 1000 / options.fps });

                        if (this.onProgress) {
                            this.onProgress(0.5 + (i / frames.length) * 0.4, 'Creating GIF...');
                        }
                    }

                    gif.on('finished', (blob) => {
                        const url = URL.createObjectURL(blob);
                        this.downloadFile(url, `ashkal-animation-${Date.now()}.gif`);

                        if (this.onProgress) {
                            this.onProgress(1, 'Complete!');
                        }

                        if (this.onComplete) {
                            this.onComplete(blob, url);
                        }

                        resolve(blob);
                    });

                    gif.render();
                };

                addFrames().catch(reject);
            });
        }

        /**
         * Export as PNG (current frame)
         */
        exportPNG(options = {}) {
            if (!this.canvas) return;

            const dataUrl = this.canvas.toDataURL('image/png');
            const filename = `ashkal-frame-${Date.now()}.png`;

            this.downloadFile(dataUrl, filename);

            if (this.onComplete) {
                this.onComplete(null, dataUrl);
            }
        }

        /**
         * Export as SVG animation
         */
        exportSVG(letters, animationName, options = {}) {
            // Generate SVG with SMIL animations
            const width = options.width || 800;
            const height = options.height || 600;
            const duration = options.duration || 5;

            let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <style>
    .letter { 
      font-family: ${options.fontFamily || 'Cairo, sans-serif'}; 
      font-size: ${options.fontSize || 72}px;
      fill: ${options.textColor || '#ffffff'};
    }
  </style>
  <rect width="100%" height="100%" fill="${options.bgColor || '#0a0a0f'}"/>
  <g class="letters">
`;

            letters.forEach((letter, index) => {
                const x = letter.x || (width / 2 - letters.length * 20 + index * 40);
                const y = letter.y || (height / 2);

                svg += `    <text class="letter" x="${x}" y="${y}" text-anchor="middle">
      ${letter.char}
      <animate attributeName="y" values="${y};${y - 20};${y}" dur="${duration / 2}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="1;0.7;1" dur="${duration}s" repeatCount="indefinite"/>
    </text>\n`;
            });

            svg += `  </g>
</svg>`;

            const blob = new Blob([svg], { type: 'image/svg+xml' });
            const url = URL.createObjectURL(blob);
            this.downloadFile(url, `ashkal-animation-${Date.now()}.svg`);

            if (this.onComplete) {
                this.onComplete(blob, url);
            }
        }

        /**
         * Export animation as code
         */
        exportCode(animationName, options = {}) {
            const code = {
                css: this.generateCSSAnimation(animationName, options),
                js: this.generateJSAnimation(animationName, options),
                html: this.generateWordPressHTML(animationName, options),
                json: JSON.stringify(options, null, 2)
            };

            const format = options.codeFormat || 'html';
            const content = code[format] || code.html;
            let ext = format;
            if (format === 'json') ext = 'json';
            else if (format === 'js') ext = 'js';
            else if (format === 'css') ext = 'css';
            else ext = 'html';

            const blob = new Blob([content], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            this.downloadFile(url, `ashkal-${animationName}-${Date.now()}.${ext}`);
        }

        /**
         * Generate CSS keyframe animation
         */
        generateCSSAnimation(name, options) {
            return `/* Ashkal Animation: ${name} */
@keyframes ashkal-${name} {
  0% {
    transform: translateY(0) scale(1);
    opacity: 1;
  }
  50% {
    transform: translateY(-${options.amplitude || 20}px) scale(1.1);
    opacity: 0.8;
  }
  100% {
    transform: translateY(0) scale(1);
    opacity: 1;
  }
}

.ashkal-letter {
  display: inline-block;
  animation: ashkal-${name} ${options.duration || 2}s ease-in-out infinite;
  font-family: '${options.fontFamily || 'Cairo'}', sans-serif;
  font-size: ${options.fontSize || 72}px;
  color: ${options.textColor || '#ffffff'};
}

/* Staggered animation delay */
${Array.from({ length: 10 }, (_, i) =>
                `.ashkal-letter:nth-child(${i + 1}) { animation-delay: ${i * 0.1}s; }`
            ).join('\n')}
`;
        }

        /**
         * Generate JS animation code
         */
        generateJSAnimation(name, options) {
            return `// Ashkal Animation: ${name}
// Generated by Ashkal Typography & Motion Graphics Generator

const ashkalAnimation = {
  name: '${name}',
  options: ${JSON.stringify(options, null, 4)},
  
  animate(element, time) {
    const letters = element.querySelectorAll('.letter');
    letters.forEach((letter, index) => {
      const offset = Math.sin(time * ${options.speed || 1} + index * 0.5) * ${options.amplitude || 20};
      letter.style.transform = \`translateY(\${offset}px)\`;
    });
  },
  
  start(element) {
    let startTime = performance.now();
    const loop = (currentTime) => {
      const elapsed = (currentTime - startTime) / 1000;
      this.animate(element, elapsed);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
};

// Usage: ashkalAnimation.start(document.querySelector('.text-container'));
`;
        }

        /**
         * Generate WordPress-safe HTML embed code
         */
        generateWordPressHTML(name, options) {
            const uniqueId = `ashkal-${Date.now()}`;
            const text = options.text || "Toolizy";
            const letters = text.split('').map((char, i) =>
                `<span style="display:inline-block; animation-delay:${i * 0.1}s">${char === ' ' ? '&nbsp;' : char}</span>`
            ).join('');

            return `<!-- Ashkal Animation Start -->
<div id="${uniqueId}" class="ashkal-container">
    <div class="ashkal-text">
        ${letters}
    </div>
    <style>
        #${uniqueId}.ashkal-container {
            width: 100%;
            padding: 40px 20px;
            background: ${options.bgColor || '#0a0a0f'};
            border-radius: 8px;
            text-align: center;
            overflow: hidden;
            font-family: '${options.fontFamily || 'Cairo'}', sans-serif;
        }
        
        #${uniqueId} .ashkal-text span {
            display: inline-block;
            font-size: ${options.fontSize || 48}px;
            font-weight: ${options.fontWeight || 700};
            color: ${options.textColor || '#ffffff'};
            animation: ashkal-anim-${uniqueId} ${options.duration || 3}s infinite ease-in-out;
            ${options.glow ? `text-shadow: 0 0 ${options.glow}px ${options.accentColor || '#6366f1'};` : ''}
        }

        @keyframes ashkal-anim-${uniqueId} {
            0%, 100% { transform: translateY(0) scale(1); opacity: 1; }
            50% { transform: translateY(-${options.amplitude || 20}px) scale(1.1); opacity: 0.9; }
        }
    </style>
</div>
<!-- Ashkal Animation End -->`;
        }

        /**
         * Download file utility
         */
        async downloadFile(url, filename) {
            try {
                // Try to use File System Access API
                if (window.showSaveFilePicker) {
                    const handle = await window.showSaveFilePicker({
                        suggestedName: filename,
                        types: [{
                            description: 'Ashkal Export',
                            accept: {
                                [this.getMimeType(filename)]: [`.${filename.split('.').pop()} `]
                            }
                        }]
                    });

                    const writable = await handle.createWritable();
                    const response = await fetch(url);
                    await response.body.pipeTo(writable);
                    return;
                }
            } catch (err) {
                console.warn('File System Access API failed or cancelled:', err);
                // Fallback to legacy download
            }

            // Legacy method (Anchor tag)
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            // Cleanup blob URLs after a delay
            if (url.startsWith('blob:')) {
                setTimeout(() => URL.revokeObjectURL(url), 10000);
            }
        }

        getMimeType(filename) {
            const ext = filename.split('.').pop();
            const types = {
                'png': 'image/png',
                'gif': 'image/gif',
                'webm': 'video/webm',
                'mp4': 'video/mp4',
                'svg': 'image/svg+xml',
                'html': 'text/html',
                'css': 'text/css',
                'js': 'text/javascript',
                'json': 'application/json'
            };
            return types[ext] || 'application/octet-stream';
        }

        /**
         * Record for specific duration then stop
         */
        recordDuration(duration, options = {}) {
            return new Promise((resolve) => {
                const format = options.format || 'webm';

                if (format === 'gif') {
                    this.exportGIF({ ...options, duration }).then(resolve);
                } else {
                    this.startVideoRecording(options);

                    setTimeout(() => {
                        this.stopVideoRecording();
                        resolve();
                    }, duration * 1000);
                }
            });
        }
    }

    // Create global instance
    window.ExportRecorder = new ExportRecorder();

    // Export for module usage
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = ExportRecorder;
    }
})();
