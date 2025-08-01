import type { Route } from "./+types/game";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useOthello } from "~/hooks/useOthello";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "シンプルオセロ - ゲーム" },
    { name: "description", content: "オセロゲーム画面" },
  ];
}

export default function Game() {
  const navigate = useNavigate();
  const { gameState, initGame, makeMove, makeComputerMove, getValidMoves, isValidMove } = useOthello();
  const [isComputerTurn, setIsComputerTurn] = useState(false);

  useEffect(() => {
    initGame();
  }, [initGame]);

  useEffect(() => {
    if (gameState.gameOver) {
      const result = {
        blackCount: gameState.blackCount,
        whiteCount: gameState.whiteCount,
        winner:
          gameState.blackCount > gameState.whiteCount
            ? "player"
            : gameState.whiteCount > gameState.blackCount
            ? "computer"
            : "draw",
      };

      sessionStorage.setItem("gameResult", JSON.stringify(result));
      
      setTimeout(() => {
        navigate("/result");
      }, 1500);
    }
  }, [gameState.gameOver, gameState.blackCount, gameState.whiteCount, navigate]);

  useEffect(() => {
    if (gameState.currentPlayer === -1 && !gameState.gameOver) {
      setIsComputerTurn(true);
      const timer = setTimeout(() => {
        makeComputerMove();
        setIsComputerTurn(false);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [gameState.currentPlayer, gameState.gameOver, makeComputerMove]);

  const handleCellClick = (row: number, col: number) => {
    if (gameState.gameOver || gameState.currentPlayer !== 1 || isComputerTurn) return;
    makeMove(row, col);
  };

  const handleReset = () => {
    initGame();
    setIsComputerTurn(false);
  };

  const validMoves = gameState.currentPlayer === 1 ? getValidMoves(1) : [];

  return (
    <div className="bg-white rounded-3xl p-8 shadow-2xl text-center max-w-2xl w-[90%]">
      <div className="mb-5">
        <div className="flex justify-around mb-4 flex-wrap">
          <div className="flex items-center gap-2 text-lg font-bold text-gray-800 m-1">
            <span className="w-6 h-6 rounded-full inline-block border-2 border-gray-800 bg-gray-800"></span>
            <span>あなた: {gameState.blackCount}</span>
          </div>
          <div className="flex items-center gap-2 text-lg font-bold text-gray-800 m-1">
            <span className="w-6 h-6 rounded-full inline-block border-2 border-gray-800 bg-white"></span>
            <span>コンピューター: {gameState.whiteCount}</span>
          </div>
        </div>
        <div className="text-xl font-bold text-indigo-500 mb-2.5">
          <span>
            {gameState.gameOver
              ? "ゲーム終了"
              : isComputerTurn
              ? "コンピューターの番です"
              : gameState.currentPlayer === 1
              ? "あなたの番です"
              : "コンピューターの番です"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-8 grid-rows-8 gap-0.5 bg-green-800 p-2.5 rounded-xl my-5 mx-auto max-w-96 aspect-square shadow-[inset_0_0_20px_rgba(0,0,0,0.3)]">
        {gameState.board.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
            const isValid = validMoves.some(([r, c]) => r === rowIndex && c === colIndex);
            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={`bg-green-600 rounded-md flex items-center justify-center cursor-pointer transition-all duration-200 relative aspect-square hover:bg-green-500 hover:scale-105 ${
                  isValid ? "bg-green-400 shadow-[inset_0_0_10px_rgba(255,255,255,0.3)]" : ""
                }`}
                onClick={() => handleCellClick(rowIndex, colIndex)}
              >
                {cell !== 0 && (
                  <div 
                    className={`w-[70%] h-[70%] border-2 border-gray-900 transition-all duration-300 shadow-md rounded-full ${
                      cell === 1 ? "bg-gray-900" : "bg-white"
                    }`} 
                  />
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="mt-5 flex justify-center flex-wrap gap-2.5">
        <button 
          onClick={handleReset} 
          className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-none px-8 py-4 text-lg font-bold rounded-full cursor-pointer transition-all duration-300 shadow-lg hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0"
        >
          新しいゲーム
        </button>
        <Link 
          to="/" 
          className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-none px-8 py-4 text-lg font-bold rounded-full cursor-pointer transition-all duration-300 shadow-lg hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 inline-block no-underline"
        >
          スタート画面に戻る
        </Link>
      </div>
    </div>
  );
}