import { useState, useCallback } from "react";

export type Player = 1 | -1;
export type Board = (Player | 0)[][];

export interface GameState {
  board: Board;
  currentPlayer: Player;
  gameOver: boolean;
  blackCount: number;
  whiteCount: number;
}

const DIRECTIONS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];

export function useOthello() {
  const [gameState, setGameState] = useState<GameState>(() => ({
    board: Array(8).fill(null).map(() => Array(8).fill(0)),
    currentPlayer: 1,
    gameOver: false,
    blackCount: 2,
    whiteCount: 2,
  }));

  const initGame = useCallback(() => {
    const newBoard: Board = Array(8).fill(null).map(() => Array(8).fill(0));
    newBoard[3][3] = -1;
    newBoard[3][4] = 1;
    newBoard[4][3] = 1;
    newBoard[4][4] = -1;

    setGameState({
      board: newBoard,
      currentPlayer: 1,
      gameOver: false,
      blackCount: 2,
      whiteCount: 2,
    });
  }, []);

  const canFlipInDirection = useCallback((
    board: Board,
    row: number,
    col: number,
    dx: number,
    dy: number,
    player: Player
  ): boolean => {
    let x = row + dx;
    let y = col + dy;
    let hasOpponent = false;

    while (x >= 0 && x < 8 && y >= 0 && y < 8) {
      if (board[x][y] === 0) return false;
      if (board[x][y] === -player) {
        hasOpponent = true;
      } else if (board[x][y] === player) {
        return hasOpponent;
      }
      x += dx;
      y += dy;
    }
    return false;
  }, []);

  const isValidMove = useCallback((
    board: Board,
    row: number,
    col: number,
    player: Player
  ): boolean => {
    if (board[row][col] !== 0) return false;

    for (let [dx, dy] of DIRECTIONS) {
      if (canFlipInDirection(board, row, col, dx, dy, player)) {
        return true;
      }
    }
    return false;
  }, [canFlipInDirection]);

  const getValidMoves = useCallback((board: Board, player: Player) => {
    const moves: [number, number][] = [];
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        if (isValidMove(board, row, col, player)) {
          moves.push([row, col]);
        }
      }
    }
    return moves;
  }, [isValidMove]);

  const flipDiscsInDirection = useCallback((
    board: Board,
    row: number,
    col: number,
    dx: number,
    dy: number,
    player: Player
  ) => {
    if (!canFlipInDirection(board, row, col, dx, dy, player)) return;

    let x = row + dx;
    let y = col + dy;

    while (x >= 0 && x < 8 && y >= 0 && y < 8) {
      if (board[x][y] === -player) {
        board[x][y] = player;
      } else if (board[x][y] === player) {
        break;
      }
      x += dx;
      y += dy;
    }
  }, [canFlipInDirection]);

  const updateCounts = useCallback((board: Board) => {
    let blackCount = 0;
    let whiteCount = 0;

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        if (board[row][col] === 1) {
          blackCount++;
        } else if (board[row][col] === -1) {
          whiteCount++;
        }
      }
    }

    return { blackCount, whiteCount };
  }, []);

  const makeMove = useCallback((row: number, col: number) => {
    if (gameState.gameOver || gameState.currentPlayer !== 1) return false;
    if (!isValidMove(gameState.board, row, col, gameState.currentPlayer)) return false;

    setGameState(prevState => {
      const newBoard = prevState.board.map(row => [...row]);
      newBoard[row][col] = prevState.currentPlayer;

      for (let [dx, dy] of DIRECTIONS) {
        flipDiscsInDirection(newBoard, row, col, dx, dy, prevState.currentPlayer);
      }

      const { blackCount, whiteCount } = updateCounts(newBoard);
      const nextPlayer = -prevState.currentPlayer as Player;

      const blackMoves = getValidMoves(newBoard, 1);
      const whiteMoves = getValidMoves(newBoard, -1);
      const gameOver = blackMoves.length === 0 && whiteMoves.length === 0;

      return {
        board: newBoard,
        currentPlayer: nextPlayer,
        gameOver,
        blackCount,
        whiteCount,
      };
    });

    return true;
  }, [gameState, isValidMove, flipDiscsInDirection, updateCounts, getValidMoves]);

  const countFlips = useCallback((
    board: Board,
    row: number,
    col: number,
    player: Player
  ): number => {
    let totalFlips = 0;

    for (let [dx, dy] of DIRECTIONS) {
      if (canFlipInDirection(board, row, col, dx, dy, player)) {
        let x = row + dx;
        let y = col + dy;
        let flips = 0;

        while (x >= 0 && x < 8 && y >= 0 && y < 8) {
          if (board[x][y] === -player) {
            flips++;
          } else if (board[x][y] === player) {
            totalFlips += flips;
            break;
          }
          x += dx;
          y += dy;
        }
      }
    }

    return totalFlips;
  }, [canFlipInDirection]);

  const makeComputerMove = useCallback(() => {
    const validMoves = getValidMoves(gameState.board, -1);

    if (validMoves.length === 0) {
      setGameState(prevState => ({
        ...prevState,
        currentPlayer: 1,
      }));

      if (getValidMoves(gameState.board, 1).length === 0) {
        setGameState(prevState => ({
          ...prevState,
          gameOver: true,
        }));
      }
      return;
    }

    const corners = validMoves.filter(([row, col]) => (row === 0 || row === 7) && (col === 0 || col === 7));
    if (corners.length > 0) {
      const [row, col] = corners[0];
      makeComputerMoveAt(row, col);
      return;
    }

    const edges = validMoves.filter(([row, col]) => row === 0 || row === 7 || col === 0 || col === 7);
    if (edges.length > 0) {
      const [row, col] = edges[0];
      makeComputerMoveAt(row, col);
      return;
    }

    let bestMove = validMoves[0];
    let maxFlips = 0;

    for (let move of validMoves) {
      const flips = countFlips(gameState.board, move[0], move[1], -1);
      if (flips > maxFlips) {
        maxFlips = flips;
        bestMove = move;
      }
    }

    makeComputerMoveAt(bestMove[0], bestMove[1]);
  }, [gameState, getValidMoves, countFlips]);

  const makeComputerMoveAt = useCallback((row: number, col: number) => {
    setGameState(prevState => {
      const newBoard = prevState.board.map(row => [...row]);
      newBoard[row][col] = -1;

      for (let [dx, dy] of DIRECTIONS) {
        flipDiscsInDirection(newBoard, row, col, dx, dy, -1);
      }

      const { blackCount, whiteCount } = updateCounts(newBoard);

      const blackMoves = getValidMoves(newBoard, 1);
      const whiteMoves = getValidMoves(newBoard, -1);
      const gameOver = blackMoves.length === 0 && whiteMoves.length === 0;

      let nextPlayer: Player = 1;
      if (blackMoves.length === 0 && !gameOver) {
        nextPlayer = -1;
      }

      return {
        board: newBoard,
        currentPlayer: nextPlayer,
        gameOver,
        blackCount,
        whiteCount,
      };
    });
  }, [flipDiscsInDirection, updateCounts, getValidMoves]);

  return {
    gameState,
    initGame,
    makeMove,
    makeComputerMove,
    getValidMoves: (player: Player) => getValidMoves(gameState.board, player),
    isValidMove: (row: number, col: number, player: Player) => 
      isValidMove(gameState.board, row, col, player),
  };
}