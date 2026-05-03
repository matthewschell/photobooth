import React, { useRef, useEffect, useState } from 'react';

const FRAME_CONFIG = {
  'funeral-border': { shots: 1, type: 'landscape' },
  'gothic-chalkboard': { shots: 3, type: 'landscape' },
  'the-mourning-scrapbook': { shots: 1, type: 'portrait' },
  'cemetery-entrance': { shots: 1, type: 'portrait' },
};

const BoothMirror = ({ selectedFrame, onPhotoTaken, onCancel }) => {
  const videoRef = useRef(null);
  
  const frameData = FRAME_CONFIG[selectedFrame] || { shots: 1, type: 'landscape' };
  const totalShots = frameData.shots;
  const isPortrait = frameData.type === 'portrait';
  
  const [currentShot, setCurrentShot] = useState(1);
  const [sequenceActive, setSequenceActive] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [isFlashing, setIsFlashing] = useState(false);
  const [message, setMessage] = useState('');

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
        console.error("Capture card access denied:", err);
      }
    }
    startCamera();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startSequence = () => {
    setSequenceActive(true);
    runCountdown(1); 
  };

  const runCountdown = (shotIndex) => {
    setCurrentShot(shotIndex); 
    setMessage('');
    let counter = 3;
    setCountdown(counter);

    const timer = setInterval(() => {
      counter -= 1;
      if (counter > 0) {
        setCountdown(counter);
      } else {
        clearInterval(timer);
        setCountdown(null);
        triggerHardwareCapture(shotIndex); 
      }
    }, 1000);
  };

  const triggerHardwareCapture = async (shotIndex) => {
    setIsFlashing(true);

    const clickSound = new Audio('/assets/shutter.mp3');
    clickSound.play().catch(e => console.log("Audio skipped:", e));
    
    try {
      const response = await fetch('http://localhost:3000/shoot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          layout: selectedFrame,
          shotNumber: shotIndex,
          totalShots: totalShots
        }),
      });

      if (!response.ok) throw new Error("Server communication failed");
      console.log(`OM-1 Captured Shot ${shotIndex} of ${totalShots}`);
    } catch (error) {
      console.error("Trigger Error:", error);
    }

    setTimeout(() => {
      setIsFlashing(false);
      
      if (shotIndex < totalShots) {
        setMessage("Get Ready for the Next One!");
        setTimeout(() => {
          runCountdown(shotIndex + 1); 
        }, 2500); 
      } else {
        onPhotoTaken(); 
      }
    }, 500);
  };

  return (
    <div className="h-screen w-full overflow-hidden bg-zinc-950 flex flex-col items-center justify-center p-6">
      
      {totalShots > 1 && sequenceActive && (
        <div className="mb-4 text-xl md:text-2xl font-bold tracking-[0.2em] text-stone-400 uppercase">
          Capturing Soul {currentShot} of {totalShots}
        </div>
      )}

      {/* FIXED CONTAINER: Pinned height, pure aspect ratio width */}
      <div 
        className={`relative bg-black overflow-hidden shadow-2xl border-4 border-zinc-800 flex-shrink-0 mx-auto
          ${isPortrait ? 'h-[65vh] aspect-[2/3]' : 'h-[65vh] aspect-[3/2]'}
        `}
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute top-0 left-0 w-full h-full object-cover"
        />

        {/* Added object-cover to guarantee the PNG never stretches */}
        <img
          src={`/assets/${selectedFrame}.png`} 
          alt="Active Frame"
          className="absolute top-0 left-0 w-full h-full object-cover pointer-events-none z-10"
        />

        {countdown !== null && (
          <div className="absolute inset-0 flex items-center justify-center z-20 bg-black/20">
            <span className="text-[12rem] md:text-[15rem] font-black text-white animate-pulse drop-shadow-2xl">
              {countdown}
            </span>
          </div>
        )}

        {message && (
          <div className="absolute inset-0 flex items-center justify-center z-20 bg-black/40 backdrop-blur-sm">
            <span className="text-4xl md:text-6xl font-black text-red-600 uppercase tracking-widest text-center px-8">
              {message}
            </span>
          </div>
        )}

        {isFlashing && (
          <div className="absolute inset-0 bg-white z-30 transition-opacity duration-75"></div>
        )}
      </div>

      {!sequenceActive && (
        <div className="mt-8 flex flex-col md:flex-row gap-6 items-center flex-shrink-0">
          <button
            onClick={onCancel}
            className="px-8 py-4 bg-zinc-900 hover:bg-zinc-800 text-stone-400 text-lg md:text-xl font-bold uppercase tracking-widest border-2 border-zinc-800 shadow-xl transition-all active:scale-95"
          >
            Switch Vessel
          </button>

          <button
            onClick={startSequence}
            className="px-12 py-4 md:px-16 md:py-6 bg-red-950 hover:bg-red-900 text-stone-200 text-2xl md:text-3xl font-black uppercase tracking-widest border-2 border-red-900 shadow-xl transition-all active:scale-95"
          >
            Capture Soul
          </button>
        </div>
      )}
    </div>
  );
};

export default BoothMirror;