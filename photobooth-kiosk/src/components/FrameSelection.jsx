import React, { useRef } from 'react';

const FrameSelection = ({ onStartBooth }) => {
  // 1. Create a "hook" to grab onto our scrollable grid container
  const scrollRef = useRef(null);

  const frames = [
    { id: 'funeral-border', name: 'May Her 30s RIP', type: 'Landscape', ext: 'png' },
    { id: 'gothic-chalkboard', name: 'Gothic Chalkboard', type: 'Landscape', ext: 'png' },
    { id: 'the-mourning-scrapbook', name: 'Mourning Scrapbook', type: 'Portrait', ext: 'png' },
    { id: 'cemetery-entrance', name: 'Cemetery Gates', type: 'Portrait', ext: 'png' },
    // Add as many more as you need here!
  ];

  // (Optional) I'm doubling your frames here just so the buttons have something to scroll for testing.
  // You can delete this variable later and just map over 'frames' when you have more actual designs.
  const testFrames = [...frames, ...frames, ...frames];

  // 2. The smooth scrolling math
  const scroll = (direction) => {
    if (scrollRef.current) {
      // Scrolls down roughly the height of one row
      const scrollAmount = direction === 'up' ? -500 : 500; 
      scrollRef.current.scrollBy({ top: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="h-screen w-full bg-zinc-950 flex flex-col items-center pt-10 pb-6 px-6 overflow-hidden">
      
      {/* Pinned Header */}
      <div className="flex-shrink-0 flex flex-col items-center w-full z-10 bg-zinc-950 pb-4">
        <h1 className="text-5xl md:text-6xl font-black uppercase tracking-[0.2em] mb-4 text-stone-100 text-center drop-shadow-lg">
          Choose Your Vessel
        </h1>
        <p className="text-lg md:text-xl text-stone-500 italic uppercase tracking-widest text-center">
          Select a frame for the afterlife
        </p>
      </div>

      {/* 
        Scrollable Grid Container 
        Added Tailwind classes to completely hide the native scrollbar but keep swipe-to-scroll active just in case.
      */}
      <div 
        ref={scrollRef}
        className="w-full max-w-7xl overflow-y-auto mt-4 pb-32 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {testFrames.map((frame, index) => (
            <div 
              // Using index in the key just for this test setup since we duplicated IDs
              key={`${frame.id}-${index}`}
              onClick={() => onStartBooth(frame.id)}
              className="group cursor-pointer flex flex-col items-center bg-zinc-900 border-2 border-zinc-800 hover:border-red-900 transition-all p-4 rounded-sm shadow-xl active:scale-95"
            >
              <div className="relative w-full aspect-[3/2] overflow-hidden bg-black mb-4 flex items-center justify-center">
                <img 
                  src={`/assets/${frame.id}.${frame.ext}`} 
                  alt={frame.name}
                  className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-500 opacity-80 group-hover:opacity-100"
                />
              </div>
              
              <h3 className="text-xl font-bold tracking-tighter uppercase text-stone-300 group-hover:text-red-600 transition-colors text-center">
                {frame.name}
              </h3>
              <span className="text-xs text-stone-600 uppercase tracking-widest mt-1">
                {frame.type}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Pinned Navigation Buttons at the Bottom */}
      <div className="absolute bottom-8 flex gap-8 z-20">
        <button
          onClick={() => scroll('up')}
          className="flex items-center gap-2 px-8 py-4 bg-zinc-900 border-2 border-zinc-700 hover:border-stone-400 text-stone-300 font-bold uppercase tracking-widest shadow-2xl transition-all active:scale-95 rounded-sm"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18" />
          </svg>
          Scroll Up
        </button>

        <button
          onClick={() => scroll('down')}
          className="flex items-center gap-2 px-8 py-4 bg-zinc-900 border-2 border-zinc-700 hover:border-stone-400 text-stone-300 font-bold uppercase tracking-widest shadow-2xl transition-all active:scale-95 rounded-sm"
        >
          Scroll Down
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5 12 21m0 0-7.5-7.5M12 21V3" />
          </svg>
        </button>
      </div>
      
    </div>
  );
};

export default FrameSelection;