'use client';

import dynamic from 'next/dynamic';
import { Supermarket } from '@/lib/types';

const Map = dynamic(() => import('./Map'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-stone-100 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-3 border-stone-300 border-t-stone-600 rounded-full spinner" />
        <span className="text-sm text-stone-500">Loading map...</span>
      </div>
    </div>
  ),
});

interface MapWrapperProps {
  supermarkets: Supermarket[];
  accessToken: string;
}

export default function MapWrapper({ supermarkets, accessToken }: MapWrapperProps) {
  return <Map supermarkets={supermarkets} accessToken={accessToken} />;
}
