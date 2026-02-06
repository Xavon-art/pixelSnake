import React from 'react';
import { Direction } from '../types';

interface ControlsProps {
  onDirectionChange: (dir: Direction) => void;
}

// simple on-screen d-pad for touch devices
const Controls: React.FC<ControlsProps> = ({ onDirectionChange }) => {
  const btnClass = "w-16 h-16 bg-gray-800 border-b-4 border-gray-950 active:border-b-0 active:translate-y-1 rounded-lg flex items-center justify-center text-white text-2xl shadow-lg select-none touch-manipulation active:bg-gray-700 transition-all";

  return (
    <div className="flex flex-col items-center gap-2 mt-6 pb-8">
      {/* Up Button */}
      <button
        className={btnClass}
        onClick={() => onDirectionChange(Direction.UP)}
        aria-label="Up"
      >
        ▲
      </button>
      
      <div className="flex gap-4">
        {/* Left Button */}
        <button
          className={btnClass}
          onClick={() => onDirectionChange(Direction.LEFT)}
          aria-label="Left"
        >
          ◀
        </button>
        
        {/* Down Button */}
        <button
          className={btnClass}
          onClick={() => onDirectionChange(Direction.DOWN)}
          aria-label="Down"
        >
          ▼
        </button>
        
        {/* Right Button */}
        <button
          className={btnClass}
          onClick={() => onDirectionChange(Direction.RIGHT)}
          aria-label="Right"
        >
          ▶
        </button>
      </div>
    </div>
  );
};

export default Controls;
