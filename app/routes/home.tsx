import type { Route } from "./+types/home";
import { Link } from "react-router";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "シンプルオセロ - スタート" },
    { name: "description", content: "黒（あなた）と白（コンピューター）で対戦します" },
  ];
}

export default function Home() {
  return (
    <div className="bg-white rounded-3xl p-8 shadow-2xl text-center max-w-2xl w-[90%]">
      <h1 className="text-gray-800 text-4xl mb-5 font-bold">シンプルオセロ</h1>
      <p className="text-gray-600 text-lg mb-8 leading-relaxed">
        黒（あなた）と白（コンピューター）で対戦します
      </p>
      <Link 
        to="/game" 
        className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-none px-8 py-4 text-lg font-bold rounded-full cursor-pointer transition-all duration-300 mx-2.5 shadow-lg hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 inline-block no-underline"
      >
        ゲーム開始
      </Link>
    </div>
  );
}
