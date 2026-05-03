import React, { useState } from 'react';

const FrameSelection = ({ onStartBooth }) => {
  // We track which frame the guest taps on
  const [selectedFrame, setSelectedFrame] = useState('obituary');

  // Dummy data for your frame options
  const frames = [
    { id: 'obituary', name: 'The Obituary', img: '/assets/thumb-obituary.png' },
    { id: 'floral', name: 'Dark Florals', img: '/assets/thumb-floral.png' },
    { id: 'tombstone', name: 'The Headstone', img: '/assets/thumb-tombstone.png' },
  ];

  return (
    // The main background: A very dark, almost-black grey, with a subtle texture feel
    <div className="min-h-screen bg-zinc-950 text-stone-300 flex flex-col items-center justify-center p-8 font-serif selection:bg-red-900">
      
      {/* Ornate Mourning Border wrapping the whole screen */}
      <div className="absolute inset-4 border-double border-8 border-zinc-800 pointer-events-none rounded-sm"></div>

      {/* Gothic Header Section */}
      <div className="z-10 text-center mb-16 space-y-4">
        <h2 className="text-2xl tracking-[0.3em] uppercase text-zinc-500">In Loving Memory</h2>
        <h1 className="text-6xl md:text-8xl font-black tracking-tight text-stone-100 drop-shadow-2xl">
          Death to Ashli's 30s
        </h1>
        <p className="text-xl italic text-zinc-400">Please select your preferred tribute below.</p>
      </div>

      {/* Frame Selection Carousel/Grid */}
      <div className="z-10 flex gap-8 mb-20 w-full max-w-6xl justify-center">
        {frames.map((frame) => (
          <button
            key={frame.id}
            onClick={() => setSelectedFrame(frame.id)}
            className={`relative group transition-all duration-500 ease-out flex-1 aspect-[3/2] overflow-hidden rounded-lg 
              ${selectedFrame === frame.id 
                ? 'border-4 border-red-900 scale-105 shadow-[0_0_40px_rgba(127,29,29,0.3)]' 
                : 'border-2 border-zinc-800 hover:border-zinc-500 opacity-60 hover:opacity-100 scale-95'
              }`}
          >
            {/* The Thumbnail Image of the Border */}
            <img 
              src={frame.img} 
              alt={frame.name}
              className="w-full h-full object-cover"
            />
            
            {/* Label Overlay */}
            <div className={`absolute bottom-0 inset-x-0 bg-black/80 p-4 transition-colors duration-300
              ${selectedFrame === frame.id ? 'text-red-400' : 'text-stone-300'}`}>
              <span className="text-2xl font-bold uppercase tracking-widest">{frame.name}</span>
            </div>
          </button>
        ))}
      </div>

      {/* The Giant "Start" Button with a candlelight pulse animation */}
      <button
        onClick={() => onStartBooth(selectedFrame)}
        className="z-10 relative px-16 py-6 group overflow-hidden"
      >
        {/* Animated glowing background */}
        <div className="absolute inset-0 bg-red-950 border border-red-900 group-hover:bg-red-900 transition-colors duration-500"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-red-800/40 to-transparent opacity-50 animate-pulse"></div>
        
        <span className="relative text-4xl uppercase tracking-[0.2em] font-black text-stone-200 group-hover:text-white transition-colors duration-300">
          Press Here to Mourn
        </span>
      </button>

    </div>
  );
};

export default FrameSelection;