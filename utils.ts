import { Point } from './types';
import { GRID_SIZE } from './constants';

// find a random spot for the apple that isn't inside the snake
export const getRandomPosition = (snakeBody: Point[]): Point => {
  let newPos: Point;
  let isOnSnake = true;

  while (isOnSnake) {
    newPos = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    
    // check if the apple spawned on the snake's body
    // eslint-disable-next-line no-loop-func
    isOnSnake = snakeBody.some((segment) => segment.x === newPos.x && segment.y === newPos.y);
    
    if (!isOnSnake) return newPos;
  }
  return { x: 0, y: 0 }; // safety fallback
};

// helper to stop the snake from snapping its neck (180 turns)
export const isOppositeDirection = (dir1: string, dir2: string): boolean => {
  if (dir1 === 'UP' && dir2 === 'DOWN') return true;
  if (dir1 === 'DOWN' && dir2 === 'UP') return true;
  if (dir1 === 'LEFT' && dir2 === 'RIGHT') return true;
  if (dir1 === 'RIGHT' && dir2 === 'LEFT') return true;
  return false;
};
