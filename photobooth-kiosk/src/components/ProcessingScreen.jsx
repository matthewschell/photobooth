import React, { useEffect } from 'react';

const ProcessingScreen = ({ onComplete }) => {
  
  // For now, we will simulate the Node.js processing time with a 5-second timer.
  // In Phase 3, we will replace this timer with the actual signal from your backend!
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 5000); 

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-10">
      <div className="flex flex-col items-center space-y-8">
        
        {/* Themed pulsing text */}
        <h1 className="text-5xl font-black uppercase tracking-[0.3em] text-red-900 animate-pulse text-center">
          Developing Souls...
        </h1>
        
        <p className="text-stone-500 italic text-xl tracking-widest">
          Please wait while we summon your prints.
        </p>

        {/* A simple CSS loading spinner styled to match the dark theme */}
        <div className="w-16 h-16 border-4 border-zinc-800 border-t-red-900 rounded-full animate-spin mt-8"></div>
        
      </div>
    </div>
  );
};

export default ProcessingScreen;