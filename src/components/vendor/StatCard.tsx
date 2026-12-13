import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Skeleton } from './Skeleton';

export interface StatCardChange {
  value: number;
  label?: string;
}

export interface StatCardProps {
  label: string;
  value: string | number;
  change?: StatCardChange;
  icon?: React.ReactNode;
  subtext?: string;
  isLoading?: boolean;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  change,
  icon,
  subtext,
  isLoading = false,
  className = '',
}) => {
  if (isLoading) {
    return (
      <div className={`p-3.5 sm:p-6 bg-white rounded-2xl border border-[#EAE5DB] shadow-xs space-y-3 ${className}`}>
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-10 rounded-xl" />
        </div>
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-3 w-28" />
      </div>
    );
  }

  const renderTrend = () => {
    if (!change) return null;
    const isPositive = change.value > 0;
    const isNegative = change.value < 0;

    return (
      <div className="flex items-center gap-1.5 text-xs font-medium">
        <span
          className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md ${
            isPositive
              ? 'bg-[#F7F2E9] text-[#541B27]'
              : isNegative
              ? 'bg-[#FFF0F0] text-[#C53030]'
              : 'bg-[#F5F2EC] text-[#6A635B]'
          }`}
        >
          {isPositive && <TrendingUp className="w-3 h-3" />}
          {isNegative && <TrendingDown className="w-3 h-3" />}
          {!isPositive && !isNegative && <Minus className="w-3 h-3" />}
          <span>
            {change.value > 0 ? `+${change.value}%` : `${change.value}%`}
          </span>
        </span>
        {change.label && (
          <span className="text-[#8E9B90] text-[11px] truncate">
            {change.label}
          </span>
        )}
      </div>
    );
  };

  return (
    <div
      className={`min-w-0 p-3.5 sm:p-6 bg-white rounded-2xl border border-[#EAE5DB] shadow-xs hover:border-[#E5DAC8] transition-colors flex flex-col justify-between ${className}`}
    >
      <div className="flex items-start justify-between gap-2 sm:gap-3 mb-2">
        <span className="min-w-0 text-[11px] sm:text-sm font-medium text-[#6A635B] leading-snug">
          {label}
        </span>
        {icon && (
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#F7F2E9] text-[#541B27] flex items-center justify-center flex-shrink-0 [&>svg]:w-4 [&>svg]:h-4 sm:[&>svg]:w-5 sm:[&>svg]:h-5">
            {icon}
          </div>
        )}
      </div>

      <div className="space-y-1.5 sm:space-y-2">
        <div className="font-serif text-xl sm:text-3xl font-bold text-[#252321] tracking-tight break-words">
          {value}
        </div>

        <div className="flex items-center justify-between flex-wrap gap-x-2 gap-y-1">
          {renderTrend()}
          {subtext && (
            <span className="text-[10px] sm:text-[11px] text-[#8E9B90] leading-snug">{subtext}</span>
          )}
        </div>
      </div>
    </div>
  );
};
export default StatCard;
