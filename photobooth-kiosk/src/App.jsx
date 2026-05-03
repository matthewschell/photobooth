import React, { useState } from 'react';
import FrameSelection from './components/FrameSelection';
import BoothMirror from './components/BoothMirror';

const App = () => {
  const [currentScreen, setCurrentScreen] = useState('selection'); // 'selection', 'mirror', or 'review'
  const [chosenFrame, setChosenFrame] = useState(null);

  const handleStartBooth = (frameId) => {
    setChosenFrame(frameId);
    setCurrentScreen('mirror');
  };

  const handlePhotoTaken = () => {
    // We will eventually show the final processed photo here!
    setCurrentScreen('selection'); // For now, loop back to the start
  };

  return (
    <div className="w-full h-screen overflow-hidden bg-black font-serif">
      {currentScreen === 'selection' && (
        <FrameSelection onStartBooth={handleStartBooth} />
      )}
      
      {currentScreen === 'mirror' && (
        <BoothMirror 
          selectedFrame={chosenFrame} 
          onPhotoTaken={handlePhotoTaken} 
        />
      )}
    </div>
  );
};

export default App;