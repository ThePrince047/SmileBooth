import React, { useState, useRef, useCallback } from "react";
import Webcam from "react-webcam";
import html2canvas from "html2canvas";
import { motion, AnimatePresence } from "framer-motion";
import "./PhotoStudio.css";

const cuteMessages = [
  "You look amazing! ✨",
  "Capturing the magic! 🪄",
  "A moment to remember! 💖",
  "Pure joy! 😊",
  "Picture perfect! 📸",
  "Beautiful smiles! ✨",
  "Keep shining! ⭐"
];

const filters = [
  { name: "Normal", css: "none" },
  { name: "Polaroid", css: "contrast(1.1) brightness(1.1) saturate(1.2) sepia(0.2)" },
  { name: "Dreamy", css: "brightness(1.1) contrast(0.9) saturate(1.1) blur(0.5px)" },
  { name: "Noir", css: "grayscale(1) contrast(1.3) brightness(1.1)" },
  { name: "Warm Glow", css: "sepia(0.3) saturate(1.3) contrast(1.1) brightness(1.05)" },
  { name: "Cinematic", css: "saturate(0.8) hue-rotate(15deg) contrast(1.1) brightness(1.05)" },
  { name: "Film", css: "contrast(1.2) saturate(0.8) sepia(0.15) brightness(0.95)" },
];

const gridOptions = [
  { id: 'single', label: '1 Photo', count: 1 },
  { id: 'strip-3', label: '3 Photos', count: 3 },
  { id: 'strip-4', label: '4 Photos', count: 4 },
  { id: 'grid-4', label: '2x2 Grid', count: 4 },
  { id: 'video', label: 'Record Video', count: 1, isVideo: true }
];

const PhotoStudio = ({ onExit }) => {
  const [step, setStep] = useState('select-grid'); // 'select-grid' | 'capture' | 'result'
  const [selectedGrid, setSelectedGrid] = useState(gridOptions[1]);
  const [selectedFilter, setSelectedFilter] = useState(filters[0]);
  const [photos, setPhotos] = useState([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [cuteMessage, setCuteMessage] = useState("");
  
  const webcamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const reqIdRef = useRef(null);

  const videoConstraints = {
    width: 1920,
    height: 1080,
    facingMode: "user"
  };

  const delay = (ms) => new Promise((res) => setTimeout(res, ms));

  const takePhoto = useCallback(async () => {
    const video = webcamRef.current?.video;
    if (!video || video.readyState < 2) return;

    // We capture raw high-res from canvas
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");

    // Apply the chosen filter to the canvas context directly for high quality
    ctx.filter = selectedFilter.css;
    
    // Default mirrored context for front-facing camera
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const filteredImg = canvas.toDataURL("image/jpeg", 1.0); // Highest quality JPEG
    setPhotos((prev) => [
      ...prev,
      { src: filteredImg, filter: selectedFilter },
    ]);
  }, [selectedFilter]);

  const countdownStep = async (value) => {
    setCountdown(value);
    await delay(1000);
  };

  const startVideoRecording = () => {
    setIsRecording(true);
    setPhotos([]);

    const video = webcamRef.current.video;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");

    const stream = canvas.captureStream(30);

    const audioTrack = video.srcObject?.getAudioTracks()[0];
    if (audioTrack) {
       stream.addTrack(audioTrack);
    }

    const mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    mediaRecorderRef.current = mediaRecorder;
    
    const chunks = [];
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    mediaRecorder.onstop = () => {
      cancelAnimationFrame(reqIdRef.current);
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      setPhotos([{ src: url, isVideo: true, filter: selectedFilter }]);
      setIsRecording(false);
      setStep('result');
    };

    const renderLoop = () => {
      if (mediaRecorder.state === "recording") {
        ctx.filter = selectedFilter.css;
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        reqIdRef.current = requestAnimationFrame(renderLoop);
      }
    };

    mediaRecorder.start();
    renderLoop();
  };

  const stopVideoRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
    }
  };

  const startPhotoSequence = async () => {
    setIsCapturing(true);
    setPhotos([]);

    for (let i = 0; i < selectedGrid.count; i++) {
        await countdownStep(3);
        await countdownStep(2);
        await countdownStep(1);
        setCountdown("Smile!");
        await delay(500); // short delay to register the word
        await takePhoto();
        setCountdown(null);
        await delay(800); // brief pause between photos
    }

    setIsCapturing(false);
    setCuteMessage(cuteMessages[Math.floor(Math.random() * cuteMessages.length)]);
    setStep('result');
  };

  const handleReshoot = () => {
    setPhotos([]);
    setStep('capture');
  };

  const handleDownload = async () => {
    if (selectedGrid.isVideo && photos.length > 0) {
      const link = document.createElement("a");
      link.href = photos[0].src;
      link.download = `SmileStudio-Video-${Date.now()}.webm`;
      link.click();
      return;
    }

    const frame = document.getElementById("advanced-photostrip-export");
    if (!frame) return;

    // Use scale 2 to prevent excessive memory usage while keeping high quality
    const canvas = await html2canvas(frame, { 
      useCORS: true, 
      scale: 2,
      backgroundColor: null 
    });
    
    const dataURL = canvas.toDataURL("image/jpeg", 1.0);

    const link = document.createElement("a");
    link.href = dataURL;
    link.download = `SmileStudio-${selectedGrid.id}-${Date.now()}.jpg`;
    link.click();
  };

  // --- Render Helpers ---

  const renderGridSelector = () => (
    <motion.div 
      className="grid-selector-container glass-panel"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
    >
      <h2>Select Layout</h2>
      <p className="subtitle">Choose how many photos you want to take</p>
      
      <div className="grid-options">
        {gridOptions.map(option => (
          <button 
            key={option.id}
            className={`grid-option-card ${selectedGrid.id === option.id ? 'active' : ''}`}
            onClick={() => setSelectedGrid(option)}
          >
            <div className={`grid-icon layout-${option.id}`} />
            <span>{option.label}</span>
          </button>
        ))}
      </div>
      
      <button 
        className="primary-btn continue-btn"
        onClick={() => setStep('capture')}
      >
        Continue to Booth
      </button>
      {onExit && <button className="secondary-btn" onClick={onExit}>Cancel</button>}
    </motion.div>
  );

  const renderBooth = () => (
    <motion.div 
      className="studio-workspace"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
    >
      <div className="top-bar">
        <button className="back-btn" onClick={() => setStep('select-grid')} disabled={isCapturing}>
          ← Back
        </button>
        <div className="photo-counter">
           {photos.length} / {selectedGrid.count} Photos
        </div>
      </div>

      <div className="studio-webcam-container glass-panel">
        <div className="webcam-wrapper" style={{ filter: selectedFilter.css }}>
          <Webcam
            ref={webcamRef}
            audio={!!selectedGrid.isVideo}
            screenshotFormat="image/jpeg"
            videoConstraints={videoConstraints}
            className="webcam-view"
            mirrored={true}
          />
        </div>
        
        <AnimatePresence>
          {countdown && (
            <motion.div 
              className="countdown-overlay"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.5, opacity: 0 }}
              key={countdown}
            >
              {countdown}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="controls-container glass-panel">
        <div className="filter-scroll-area">
          {filters.map((filter) => (
            <button
              key={filter.name}
              onClick={() => setSelectedFilter(filter)}
              className={`filter-btn ${selectedFilter.name === filter.name ? "active" : ""}`}
              disabled={isCapturing}
            >
              <span className="filter-preview" style={{ filter: filter.css }} />
              {filter.name}
            </button>
          ))}
        </div>

        <button
          className={`capture-btn ${isCapturing ? 'capturing' : ''} ${isRecording ? 'recording' : ''}`}
          onClick={
            selectedGrid.isVideo
              ? (isRecording ? stopVideoRecording : startVideoRecording)
              : startPhotoSequence
          }
          disabled={isCapturing}
        >
          <div className={`capture-inner ${isRecording ? 'recording-inner' : ''}`} />
        </button>
      </div>
    </motion.div>
  );

  const renderResult = () => (
    <motion.div 
      className="result-workspace"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="result-header">
        <h2>Your Photos are Ready!</h2>
      </div>

      <div className="result-preview-area">
        {/* We use a specific ID to target for html2canvas export */}
        <div 
          id="advanced-photostrip-export" 
          className={`print-container format-${selectedGrid.id}`}
        >
          <div className="print-photos-container">
            <div className="print-photos">
              {photos.map((photo, idx) => (
                <div className="print-photo-wrapper" key={idx}>
                  {photo.isVideo ? (
                    <video src={photo.src} controls autoPlay loop muted={false} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <img src={photo.src} alt={`snap-${idx}`} />
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="print-footer">
            <div className="print-footer-content">
              <span className="print-brand">SmileStudio</span>
              {cuteMessage && <span className="print-message">{cuteMessage}</span>}
              <span className="print-date">
                {new Date().toLocaleDateString("en-US", {
                  day: "2-digit", month: "short", year: "numeric",
                }).toUpperCase()}
              </span>
            </div>
            <div className="print-barcode"></div>
          </div>
        </div>
      </div>

      <div className="result-actions glass-panel">
        <button className="primary-btn download-btn" onClick={handleDownload}>
          Download Strip
        </button>
        <button className="secondary-btn reshoot-btn" onClick={handleReshoot}>
          Retake Photos
        </button>
        {onExit && (
           <button className="text-btn finish-btn" onClick={onExit}>
             Start Over
           </button>
        )}
      </div>
    </motion.div>
  );

  return (
    <div className="studio-layout">
      <AnimatePresence mode="wait">
        {step === 'select-grid' && <motion.div key="step-1">{renderGridSelector()}</motion.div>}
        {step === 'capture' && <motion.div key="step-2" className="full-width">{renderBooth()}</motion.div>}
        {step === 'result' && <motion.div key="step-3">{renderResult()}</motion.div>}
      </AnimatePresence>
    </div>
  );
};

export default PhotoStudio;
