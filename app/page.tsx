import { Supermarket } from '@/lib/types';
import { promises as fs } from 'fs';
import path from 'path';
import MapWrapper from '@/components/MapWrapper';
import CTA from '@/components/CTA';

async function getSupermarkets(): Promise<Supermarket[]> {
  try {
    const filePath = path.join(process.cwd(), 'data', 'supermarkets.json');
    const fileContent = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(fileContent);
  } catch (error) {
    console.error('Error loading supermarkets:', error);
    return [];
  }
}

export default async function Home() {
  const supermarkets = await getSupermarkets();
  const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || process.env.MAPBOX_ACCESS_TOKEN || '';

  // Calculate price stats for header
  const prices = supermarkets.map(s => s.price);
  const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
  const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;

  return (
    <main className="h-screen w-screen flex flex-col overflow-hidden">
      {/* Minimal header */}
      <header className="flex-shrink-0 bg-white/90 backdrop-blur-sm border-b border-stone-200 px-4 py-3 z-10">
        <div className="max-w-screen-xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
              <span className="text-white text-xs font-bold">J</span>
            </div>
            <div>
              <h1 className="text-sm font-semibold text-stone-900">
                Jupiler Price Map
              </h1>
              <p className="text-xs text-stone-500">
                24×25cl crate • Ghent supermarkets
              </p>
            </div>
          </div>
          
          {/* Price range indicator */}
          {prices.length > 0 && (
            <div className="hidden sm:flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="text-xs text-stone-600">€{minPrice.toFixed(2)}</span>
              </div>
              <div className="w-16 h-1.5 rounded-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500" />
              <div className="flex items-center gap-2">
                <span className="text-xs text-stone-600">€{maxPrice.toFixed(2)}</span>
                <div className="w-3 h-3 rounded-full bg-red-500" />
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Map container */}
      <div className="flex-1 relative">
        {supermarkets.length > 0 && mapboxToken ? (
          <MapWrapper supermarkets={supermarkets} accessToken={mapboxToken} />
        ) : (
          <div className="w-full h-full bg-stone-100 flex items-center justify-center">
            <div className="text-center p-8">
              {!mapboxToken ? (
                <>
                  <h2 className="text-lg font-semibold text-stone-700 mb-2">
                    Map configuration needed
                  </h2>
                  <p className="text-sm text-stone-500">
                    Please set MAPBOX_ACCESS_TOKEN in your environment variables.
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-lg font-semibold text-stone-700 mb-2">
                    No data available
                  </h2>
                  <p className="text-sm text-stone-500">
                    Upload supermarket data via the admin panel.
                  </p>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* CTA */}
      <CTA />

      {/* Mobile price legend */}
      {prices.length > 0 && (
        <div className="sm:hidden fixed bottom-20 left-4 right-4 z-30">
          <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-lg border border-stone-200 px-4 py-2">
            <div className="flex items-center justify-center gap-3">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                <span className="text-xs text-stone-600">€{minPrice.toFixed(2)}</span>
              </div>
              <div className="w-20 h-1 rounded-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500" />
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-stone-600">€{maxPrice.toFixed(2)}</span>
                <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
