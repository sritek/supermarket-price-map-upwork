'use client';

import { TooltipData } from '@/lib/types';

interface TooltipProps {
  data: TooltipData | null;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export default function Tooltip({ data, containerRef }: TooltipProps) {
  if (!data) return null;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const formatPrice = (price: number) => {
    return `€${price.toFixed(2)}`;
  };

  // Calculate position to keep tooltip within bounds
  const getPosition = () => {
    if (!containerRef.current) {
      return { left: data.x, top: data.y };
    }

    const container = containerRef.current.getBoundingClientRect();
    const tooltipWidth = 200;
    const tooltipHeight = 80;
    const offset = 12;

    let left = data.x + offset;
    let top = data.y - tooltipHeight / 2;

    // Check right boundary
    if (left + tooltipWidth > container.width) {
      left = data.x - tooltipWidth - offset;
    }

    // Check bottom boundary
    if (top + tooltipHeight > container.height) {
      top = container.height - tooltipHeight - offset;
    }

    // Check top boundary
    if (top < offset) {
      top = offset;
    }

    return { left, top };
  };

  const position = getPosition();

  return (
    <div
      className="tooltip-animate absolute z-50 pointer-events-none"
      style={{
        left: position.left,
        top: position.top,
      }}
    >
      <div className="bg-white rounded-lg shadow-lg border border-stone-200 px-4 py-3 min-w-[180px]">
        <h3 className="font-semibold text-stone-900 text-sm leading-tight mb-1.5">
          {data.name}
        </h3>
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-xl font-bold text-stone-800">
            {formatPrice(data.price)}
          </span>
          <span className="text-xs text-stone-500">
            Updated: {formatDate(data.updatedAt)}
          </span>
        </div>
      </div>
    </div>
  );
}
