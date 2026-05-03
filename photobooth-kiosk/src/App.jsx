import React, { useState } from 'react';
import FrameSelection from './components/FrameSelection';
import BoothMirror from './components/BoothMirror';
import ProcessingScreen from './components/ProcessingScreen'; // Import the new screen!

const App = () => {
  // Add 'processing' to the list of possible screens
  const [currentScreen, setCurrentScreen] = useState('selection'); 
  const [chosenFrame, setChosenFrame] = useState(null);

  const handleStartBooth = (frameId) => {
    setChosenFrame(frameId);
    setCurrentScreen('mirror');
  };

  // Called when the countdown finishes and the camera flashes
  const handlePhotoTaken = () => {
    setCurrentScreen('processing');
  };

  // Called when the processing screen finishes its timer
  const handleProcessingComplete = () => {
    // For now, loop back to the start. Later, we can add a "Review" screen here!
    setCurrentScreen('selection');
  };

  return (
    <div className="w-full h-screen overflow-hidden bg-black font-serif text-stone-200">
      {currentScreen === 'selection' && (
        <FrameSelection onStartBooth={handleStartBooth} />
      )}
      
      {currentScreen === 'mirror' && (
        <BoothMirror 
          selectedFrame={chosenFrame} 
          onPhotoTaken={handlePhotoTaken} 
          onCancel={() => setCurrentScreen('selection')} // <-- Add this line!
        />
      )}

      {currentScreen === 'processing' && (
        <ProcessingScreen onComplete={handleProcessingComplete} />
      )}
    </div>
  );
};

export default App;