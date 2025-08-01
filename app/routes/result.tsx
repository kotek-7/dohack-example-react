import type { Route } from "./+types/result";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "シンプルオセロ - 結果" },
    { name: "description", content: "ゲーム結果画面" },
  ];
}

interface GameResult {
  blackCount: number;
  whiteCount: number;
  winner: "player" | "computer" | "draw";
}

export default function Result() {
  const navigate = useNavigate();
  const [result, setResult] = useState<GameResult | null>(null);

  useEffect(() => {
    const resultData = sessionStorage.getItem("gameResult");
    
    if (!resultData) {
      navigate("/");
      return;
    }

    try {
      const parsedResult = JSON.parse(resultData) as GameResult;
      setResult(parsedResult);
    } catch (error) {
      navigate("/");
    }
  }, [navigate]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Enter") {
        event.preventDefault();
        navigate("/game");
      } else if (event.key === "Escape") {
        event.preventDefault();
        navigate("/");
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [navigate]);

  if (!result) {
    return <div className="container">読み込み中...</div>;
  }

  const getResultText = () => {
    switch (result.winner) {
      case "player":
        return "あなたの勝利！";
      case "computer":
        return "コンピューターの勝利！";
      case "draw":
        return "引き分け！";
      default:
        return "ゲーム終了";
    }
  };

  const getResultColor = () => {
    switch (result.winner) {
      case "player":
        return "#28a745";
      case "computer":
        return "#dc3545";
      case "draw":
        return "#ffc107";
      default:
        return "#333";
    }
  };

  const getResultColorClass = () => {
    switch (result.winner) {
      case "player":
        return "text-green-500";
      case "computer":
        return "text-red-500";
      case "draw":
        return "text-yellow-500";
      default:
        return "text-gray-800";
    }
  };

  return (
    <div className="bg-white rounded-3xl p-8 shadow-2xl text-center max-w-2xl w-[90%]">
      <h2 className={`text-3xl mb-5 font-bold ${getResultColorClass()}`}>
        {getResultText()}
      </h2>
      <div className="flex justify-center gap-8 my-5 flex-wrap">
        <div className="flex items-center gap-2 text-xl font-bold text-gray-800">
          <span className="w-6 h-6 rounded-full inline-block border-2 border-gray-800 bg-gray-800"></span>
          <span>あなた: {result.blackCount}</span>
        </div>
        <div className="flex items-center gap-2 text-xl font-bold text-gray-800">
          <span className="w-6 h-6 rounded-full inline-block border-2 border-gray-800 bg-white"></span>
          <span>コンピューター: {result.whiteCount}</span>
        </div>
      </div>
      <div className="mt-5 flex justify-center flex-wrap gap-2.5">
        <Link 
          to="/game" 
          className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-none px-8 py-4 text-lg font-bold rounded-full cursor-pointer transition-all duration-300 shadow-lg hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 inline-block no-underline"
        >
          もう一度プレイ
        </Link>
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