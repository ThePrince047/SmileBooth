import React, { useState } from "react";
import Webcam from "react-webcam";
import { motion, AnimatePresence } from "framer-motion";
import PhotoStudio from "./PhotoStudio";
import "./PhotoBooth.css";

const PhotoBooth = () => {
  const [coinInserted, setCoinInserted] = useState(false);
  const [curtainOpen, setCurtainOpen] = useState(false);
  const [showStudio, setShowStudio] = useState(false);

  const handleCoinClick = () => {
    setCoinInserted(true);
    
    // Slight delay for the dropping animation before opening curtain
    setTimeout(() => {
      setCurtainOpen(true);
    }, 600);

    setTimeout(() => {
      setShowStudio(true);
    }, 1800);
  };

  return (
    <AnimatePresence mode="wait">
      {!showStudio ? (
        <motion.div 
          key="entry"
          className="booth-container"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
          transition={{ duration: 0.8 }}
        >
          <motion.h1 
            className="booth-header"
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8, type: "spring" }}
          >
            SmileStudio
          </motion.h1>

          <motion.div 
            className="booth-body"
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8, type: "spring" }}
          >
            <div className="glass-box">
              <div className="curtain-wrapper">
                <Webcam
                  audio={false}
                  screenshotFormat="image/jpeg"
                  mirrored={true}
                  className="webcam-preview"
                />
                <div className={`curtain ${curtainOpen ? "open" : ""}`} />
              </div>

              <div className="coin-slot">
                {!coinInserted && (
                  <p className="insert-text">
                    Insert Coin to Begin
                  </p>
                )}
                <button 
                  className={`coin-btn ${coinInserted ? "dropping" : ""}`} 
                  onClick={!coinInserted ? handleCoinClick : undefined}
                  aria-label="Insert Coin"
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : (
        <motion.div 
          key="studio-wrapper"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="studio-wrapper"
        >
          <PhotoStudio onExit={() => {
            setShowStudio(false);
            setCoinInserted(false);
            setCurtainOpen(false);
          }} />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PhotoBooth;
