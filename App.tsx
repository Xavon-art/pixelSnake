import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Point, Direction, GameStatus } from './types';
import { GRID_SIZE, INITIAL_SPEED, SPEED_INCREMENT, MIN_SPEED, COLOR_SNAKE, COLOR_SNAKE_HEAD, COLOR_FOOD, COLOR_BG } from './constants';
import { getRandomPosition, isOppositeDirection } from './utils';
import Controls from './components/Controls';

const App: React.FC = () => {
  // keeping track of all the game stuff here
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>(Direction.RIGHT);
  const [status, setStatus] = useState<GameStatus>(GameStatus.IDLE);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [speed, setSpeed] = useState<number>(INITIAL_SPEED);

  // references to avoid stale closures in the interval loop
  const directionRef = useRef<Direction>(Direction.RIGHT);
  const lastMoveDirectionRef = useRef<Direction>(Direction.RIGHT); // this stops you from doing a 180 and dying instantly
  
  // grabbing the high score from local storage if it exists
  useEffect(() => {
    const saved = localStorage.getItem('pixel_snake_highscore');
    if (saved) {
      setHighScore(parseInt(saved, 10));
    }
  }, []);

  // saving new high scores
  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('pixel_snake_highscore', score.toString());
    }
  }, [score, highScore]);

  // listening for those keyboard mashes
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // spacebar to restart if dead or idle
    if (status !== GameStatus.PLAYING && e.code === 'Space') {
      if (status === GameStatus.GAME_OVER || status === GameStatus.IDLE) {
        startGame();
      }
      return;
    }

    let newDir: Direction | null = null;

    // mapping keys to directions
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        newDir = Direction.UP;
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        newDir = Direction.DOWN;
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        newDir = Direction.LEFT;
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        newDir = Direction.RIGHT;
        break;
    }

    if (newDir) {
      handleDirectionChange(newDir);
    }
  }, [status]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // logic to switch direction, used by both keys and screen buttons
  const handleDirectionChange = (newDir: Direction) => {
    // gotta make sure we don't go backwards into ourselves
    if (!isOppositeDirection(newDir, lastMoveDirectionRef.current)) {
      directionRef.current = newDir;
    }
  };

  const startGame = () => {
    // resetting everything to default
    setSnake([{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }]); 
    setFood(getRandomPosition([{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }]));
    setScore(0);
    setDirection(Direction.UP);
    directionRef.current = Direction.UP;
    lastMoveDirectionRef.current = Direction.UP;
    setStatus(GameStatus.PLAYING);
    setSpeed(INITIAL_SPEED);
  };

  const gameOver = () => {
    setStatus(GameStatus.GAME_OVER);
  };

  // the main game loop
  useEffect(() => {
    if (status !== GameStatus.PLAYING) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const currentDir = directionRef.current;
        lastMoveDirectionRef.current = currentDir;

        const newHead = { ...head };

        // calculating where the head goes next
        switch (currentDir) {
          case Direction.UP:
            newHead.y -= 1;
            break;
          case Direction.DOWN:
            newHead.y += 1;
            break;
          case Direction.LEFT:
            newHead.x -= 1;
            break;
          case Direction.RIGHT:
            newHead.x += 1;
            break;
        }

        // portal logic: wrap around the screen edges
        if (newHead.x < 0) newHead.x = GRID_SIZE - 1;
        if (newHead.x >= GRID_SIZE) newHead.x = 0;
        if (newHead.y < 0) newHead.y = GRID_SIZE - 1;
        if (newHead.y >= GRID_SIZE) newHead.y = 0;

        // collision check - did we bite our own tail?
        const isSelfCollision = prevSnake.some((segment, index) => {
             // skip the very last segment because it's moving away unless we just ate
             if (index === prevSnake.length - 1) return false; 
             return segment.x === newHead.x && segment.y === newHead.y;
        });

        if (isSelfCollision) {
          gameOver();
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // eating logic
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((s) => s + 10);
          // make it faster as you go
          setSpeed((s) => Math.max(MIN_SPEED, s - SPEED_INCREMENT));
          setFood(getRandomPosition(newSnake));
          // we don't pop the tail, so the snake grows
        } else {
          newSnake.pop(); // keep the same length if no food eaten
        }

        return newSnake;
      });
    };

    const gameInterval = setInterval(moveSnake, speed);
    return () => clearInterval(gameInterval);
  }, [status, food, speed]);

  // sync state for rendering
  useEffect(() => {
    setDirection(directionRef.current);
  }, [directionRef.current]);


  const renderGrid = () => {
    const grid = [];
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        let isSnake = false;
        let isHead = false;
        let isFood = (food.x === x && food.y === y);

        snake.forEach((segment, index) => {
          if (segment.x === x && segment.y === y) {
            isSnake = true;
            if (index === 0) isHead = true;
          }
        });

        let cellClass = `w-full h-full ${COLOR_BG}`;

        if (isHead) {
          cellClass = `w-full h-full ${COLOR_SNAKE_HEAD} rounded-sm z-10`;
        } else if (isSnake) {
          cellClass = `w-full h-full ${COLOR_SNAKE} border border-green-600`;
        } else if (isFood) {
          cellClass = `w-full h-full ${COLOR_FOOD} rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]`;
        }

        grid.push(
          <div
            key={`${x}-${y}`}
            className={`relative ${isFood ? 'z-20' : ''}`}
            style={{ width: '100%', height: '100%' }}
          >
             <div className={cellClass}></div>
          </div>
        );
      }
    }
    return grid;
  };

  return (
    <div className="h-[100dvh] w-full bg-black text-green-400 overflow-hidden select-none flex items-center justify-center">
      
      {/* 
        Responsive Layout Container 
        Portrait: Column (Stats Top, Board Middle, Controls Bottom)
        Landscape: Row (Stats Left, Board Middle, Controls Right)
      */}
      <div className="flex flex-col landscape:flex-row items-center justify-center w-full h-full p-2 gap-2 md:gap-4 lg:gap-8 max-w-7xl mx-auto">

        {/* SECTION 1: Header & Score (Top in Portrait, Left in Landscape) */}
        <div className="flex flex-col items-center landscape:items-end justify-center gap-2 shrink-0 z-10 w-full landscape:w-auto">
          <div className="text-center landscape:text-right border-green-700 landscape:border-r-2 portrait:border-b-2 p-2 landscape:pr-4 portrait:pb-2 portrait:w-64 landscape:w-auto">
            <h1 className="text-lg md:text-2xl font-bold tracking-tighter text-shadow-glow leading-none">PIXEL SNAKE</h1>
            <p className="text-[10px] text-green-600 mt-1">ENDLESS • 8-BIT</p>
          </div>
          
          <div className="text-center landscape:text-right w-full">
             <div className="text-[10px] text-green-600 uppercase tracking-widest">Score</div>
             <div className="text-2xl md:text-4xl font-bold animate-bounce-short">{score}</div>
          </div>
          
          <div className="text-center landscape:text-right w-full opacity-70">
            <div className="text-[10px] text-green-800 uppercase tracking-widest">Best</div>
            <div className="text-sm md:text-xl">{highScore}</div>
          </div>
        </div>

        {/* SECTION 2: Game Board (Center) */}
        <div className={`relative p-1 md:p-2 bg-gray-800 rounded-lg shadow-[0_0_30px_rgba(34,197,94,0.15)] border-4 ${status === GameStatus.GAME_OVER ? 'border-red-500' : 'border-gray-600'} shrink-0`}>
          
          <div 
            className="grid gap-px bg-gray-900"
            style={{
              gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
              // Adaptive Sizing:
              // Fits within 80% of the smallest viewport dimension
              // Capped at 500px for larger screens
              width: 'min(80vmin, 500px)',
              height: 'min(80vmin, 500px)',
            }}
          >
            {renderGrid()}
          </div>

          {/* Start / Hints Overlay */}
          {status === GameStatus.IDLE && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-center p-4 z-30 backdrop-blur-sm">
              <p className="mb-4 text-xs md:text-sm leading-5 md:leading-6">
                Use <span className="text-white font-bold">W A S D</span> to move.<br/>
                Eat RED APPLES.<br/>
              </p>
              <button 
                onClick={startGame}
                className="px-4 py-2 bg-green-600 hover:bg-green-500 text-black font-bold text-sm md:text-base rounded shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)] active:shadow-none active:translate-x-1 active:translate-y-1 transition-all"
              >
                START GAME
              </button>
            </div>
          )}

          {/* Game Over Screen */}
          {status === GameStatus.GAME_OVER && (
            <div className="absolute inset-0 bg-red-900/80 flex flex-col items-center justify-center text-center z-30 backdrop-blur-sm">
              <h2 className="text-xl md:text-3xl text-white mb-2 text-shadow-red">GAME OVER</h2>
              <p className="text-white mb-6 text-sm">Score: {score}</p>
              <button 
                onClick={startGame}
                className="px-4 py-2 bg-white hover:bg-gray-200 text-red-600 font-bold text-sm md:text-base rounded shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)] active:shadow-none active:translate-x-1 active:translate-y-1 transition-all"
              >
                TRY AGAIN
              </button>
            </div>
          )}
        </div>

        {/* SECTION 3: Controls & Hints (Bottom in Portrait, Right in Landscape) */}
        <div className="flex flex-col items-center landscape:items-start justify-center gap-4 shrink-0 w-full landscape:w-auto">
          
          {/* Mobile Controls: Visible on Touch/Small screens */}
          <div className="block lg:hidden origin-top scale-90 md:scale-100">
             <Controls onDirectionChange={(dir) => {
              if (status === GameStatus.IDLE || status === GameStatus.GAME_OVER) {
                 // optional auto-start logic could go here
              } else {
                 handleDirectionChange(dir);
              }
            }} />
          </div>

          {/* Desktop Instructions: Visible on Large screens */}
          <div className="hidden lg:block text-[10px] md:text-xs text-gray-500 text-center landscape:text-left border-t-2 landscape:border-t-0 landscape:border-l-2 border-green-900 pt-2 landscape:pt-0 landscape:pl-4">
             <div className="mb-2">CONTROLS</div>
             <div className="flex items-center gap-2 mb-1">
                <span className="bg-gray-800 p-1 rounded text-white">W</span>
                <span className="bg-gray-800 p-1 rounded text-white">A</span>
                <span className="bg-gray-800 p-1 rounded text-white">S</span>
                <span className="bg-gray-800 p-1 rounded text-white">D</span>
             </div>
             <div>or Arrow Keys</div>
             <div className="mt-2 text-green-600">SPACE to Reset</div>
          </div>
        </div>

      </div>
      
    </div>
  );
};

export default App;
