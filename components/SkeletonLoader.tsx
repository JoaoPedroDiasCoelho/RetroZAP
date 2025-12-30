
import React from 'react';
import { Loader2, Sparkles } from 'lucide-react';

const SkeletonLoader: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-500 pb-24">
      {/* Hero Skeleton */}
      <div className="text-center space-y-4">
        <div className="h-16 w-3/4 mx-auto bg-[#202c33] rounded-2xl animate-pulse" />
        <div className="h-8 w-1/4 mx-auto bg-[#202c33] rounded-full animate-pulse opacity-60" />
      </div>

      {/* Book Skeleton */}
      <div className="flex flex-col items-center space-y-8 py-12">
        <div className="h-6 w-48 bg-[#202c33] rounded-md animate-pulse italic" />
        <div className="w-[280px] h-[380px] bg-[#1e3a2f]/40 rounded-sm border-2 border-[#2d5a49]/30 animate-pulse flex items-center justify-center">
           <Loader2 className="w-12 h-12 text-[#00a884] animate-spin" />
        </div>
        <div className="h-16 w-64 bg-[#202c33] rounded-xl animate-pulse" />
      </div>

      {/* Stats Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-48 bg-[#202c33] rounded-2xl border border-gray-800 animate-pulse" />
        ))}
      </div>

      {/* Big Chart Skeleton */}
      <div className="h-[400px] w-full bg-[#111b21] rounded-[2rem] border border-gray-800 animate-pulse p-8 flex flex-col gap-4">
        <div className="h-8 w-48 bg-[#202c33] rounded-md" />
        <div className="flex-1 w-full bg-[#202c33]/30 rounded-xl" />
      </div>

      {/* Processing Indicator Overlay */}
      <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
        <div className="bg-[#0b141a]/80 backdrop-blur-lg p-8 rounded-3xl border border-[#00a884]/30 shadow-2xl flex flex-col items-center gap-4 text-white">
          <Sparkles className="w-8 h-8 text-yellow-500 animate-bounce" />
          <div className="text-xl font-bold flex items-center gap-2">
            Analisando sua história
            <span className="flex gap-1">
              <span className="w-1.5 h-1.5 bg-[#00a884] rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              <span className="w-1.5 h-1.5 bg-[#00a884] rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-1.5 h-1.5 bg-[#00a884] rounded-full animate-bounce"></span>
            </span>
          </div>
          <p className="text-gray-400 text-sm">Contando cada "te amo" e emoji...</p>
        </div>
      </div>
    </div>
  );
};

export default SkeletonLoader;
