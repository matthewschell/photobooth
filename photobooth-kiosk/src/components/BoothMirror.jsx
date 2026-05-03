import React, { useRef, useEffect, useState } from 'react';

const BoothMirror = ({ selectedFrame, onPhotoTaken }) => {
  const videoRef = useRef(null);
  const [countdown, setCountdown] = useState(null);
  const [isFlashing, setIsFlashing] = useState(false);

  // 1. Start the Capture Card video feed
  useEffect(() => {
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 1920, height: 1080 } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing capture card:", err);
      }
    }
    startCamera();

    // Cleanup: Turn off the camera when this component unmounts
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // 2. The Countdown and Flash Sequence
  const startSequence = () => {
    let counter = 3;
    setCountdown(counter);

    const timer = setInterval(() => {
      counter -= 1;
      if (counter > 0) {
        setCountdown(counter);
      } else {
        clearInterval(timer);
        setCountdown(null);
        triggerFlash();
      }
    }, 1000);
  };

  const triggerFlash = () => {
    setIsFlashing(true);
    
    // Here is where you will eventually tell Node.js to trigger the OM-1!
    console.log(`SNAP! Photo taken with frame: ${selectedFrame}`);

    // Hold the white flash for half a second, then move to the next screen
    setTimeout(() => {
      setIsFlashing(false);
      onPhotoTaken(); // Tells App.jsx to show the "Processing..." or Review screen
    }, 500);
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-8">
      
      {/* The 3:2 Aspect Ratio Photo Area */}
      <div className="relative w-full max-w-5xl aspect-[3/2] bg-black overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.8)] border-4 border-zinc-800">
        
        {/* Layer 1: Live Video Feed */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute top-0 left-0 w-full h-full object-cover"
        />

        {/* Layer 2: The Selected Custom Border */}
        {/* It dynamically loads the border they picked on the previous screen */}
        <img
          src={`/assets/${selectedFrame}-border.png`}
          alt="Selected Border"
          className="absolute top-0 left-0 w-full h-full pointer-events-none z-10"
        />

        {/* Layer 3: The Big Countdown Number */}
        {countdown !== null && (
          <div className="absolute inset-0 flex items-center justify-center z-20 bg-black/40">
            <span className="text-[15rem] font-black text-white drop-shadow-[0_0_30px_rgba(220,38,38,0.8)] animate-pulse">
              {countdown}
            </span>
          </div>
        )}

        {/* Layer 4: The Camera Flash (White Screen) */}
        {isFlashing && (
          <div className="absolute inset-0 bg-white z-30 transition-opacity duration-75"></div>
        )}
      </div>

      {/* The "Tap to Snap" Button */}
      {countdown === null && !isFlashing && (
        <button
          onClick={startSequence}
          className="mt-12 px-12 py-4 bg-red-900 hover:bg-red-800 text-stone-200 text-3xl font-black uppercase tracking-widest rounded-sm border-2 border-red-950 shadow-lg transition-colors z-10"
        >
          Capture Soul
        </button>
      )}

    </div>
  );
};

export default BoothMirror;