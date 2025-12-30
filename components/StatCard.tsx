
import React from 'react';

interface StatCardProps {
  title: string;
  value: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, subtitle, icon, className = "" }) => {
  return (
    <div className={`bg-[#202c33] p-6 rounded-2xl shadow-xl flex flex-col items-center text-center transition-transform hover:scale-105 border border-gray-800 ${className}`}>
      {icon && <div className="mb-4 text-[#00a884]">{icon}</div>}
      <h3 className="text-gray-400 text-sm font-semibold uppercase tracking-wider mb-2">{title}</h3>
      <div className="text-2xl font-black text-white mb-2 w-full truncate px-2">
        {value}
      </div>
      {subtitle && <div className="text-[#00a884] font-medium leading-tight">{subtitle}</div>}
    </div>
  );
};

export default StatCard;
