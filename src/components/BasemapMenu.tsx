import React, { useState } from 'react';
import { Layers } from 'lucide-react';
import { BasemapType } from '../types';

interface BasemapMenuProps {
  currentBasemap: BasemapType;
  onBasemapChange: (type: BasemapType) => void;
}

interface BasemapOption {
  id: BasemapType;
  label: string;
  iconUrl?: string;
}

const OpenTopoIcon: React.FC = () => (
  <svg
    viewBox="0 0 24 24"
    className="w-6 h-6 rounded border border-slate-200 shrink-0"
    aria-label="OpenTopoMap"
  >
    {/* Warm topographic parchment base */}
    <rect width="24" height="24" rx="3" fill="#f3efe0" />
    {/* Forested valley green tint */}
    <path d="M0 15 Q7 12 13 15 T24 14 L24 24 L0 24 Z" fill="#cde5b5" />
    {/* Elevation contour lines */}
    <path d="M1 19 Q8 14 14 18 T23 16" fill="none" stroke="#8c6d46" strokeWidth="0.9" opacity="0.75" />
    <path d="M2 14 Q9 9 15 13 T23 11" fill="none" stroke="#8c6d46" strokeWidth="0.9" opacity="0.85" />
    <path d="M4 9 Q10 4 16 8 T22 6" fill="none" stroke="#a17c4c" strokeWidth="0.9" opacity="0.85" />
    {/* Mountain relief silhouette */}
    <path d="M3 18 L9.5 8.5 L14 14 L17.5 10 L22 18 Z" fill="#d9cbb3" stroke="#5d462b" strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M9.5 8.5 L11.5 11.5 L9.8 11 L8 12 Z" fill="#ffffff" opacity="0.9" />
    {/* Summit elevation marker */}
    <circle cx="9.5" cy="8.5" r="1.1" fill="#b45309" />
  </svg>
);

const BASEMAP_OPTIONS: BasemapOption[] = [
  {
    id: 'osm',
    label: 'OSM Standard',
    iconUrl: 'https://fabriziodelarusta.github.io/icons/OSM.png',
  },
  {
    id: 'opentopo',
    label: 'OpenTopoMap',
  },
  {
    id: 'cycle',
    label: 'CyclOSM (Vélo)',
    iconUrl: 'https://fabriziodelarusta.github.io/icons/velo_1.png',
  },
  {
    id: 'esri',
    label: 'Satellite',
    iconUrl: 'https://fabriziodelarusta.github.io/icons/sat.png',
  },
];

export const BasemapMenu: React.FC<BasemapMenuProps> = ({
  currentBasemap,
  onBasemapChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-[100px] sm:bottom-[150px] right-[14px] z-[1002] select-none font-sans">
      <div className="relative">
        {/* Floating single icon button at bottom right, aligned on right edge with zoom buttons above it */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`w-[36px] h-[36px] rounded-lg bg-white/95 backdrop-blur-md shadow-lg border flex items-center justify-center transition-all cursor-pointer ${
            isOpen
              ? 'border-blue-500 text-blue-600 ring-2 ring-blue-400'
              : 'border-slate-200/90 text-slate-700 hover:text-blue-600 hover:bg-slate-50'
          }`}
          title="Changer le fond de carte"
        >
          <Layers className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Dropdown menu appearing to the left of the button */}
        {isOpen && (
          <div className="absolute bottom-0 right-11 bg-white/98 backdrop-blur-md rounded-xl shadow-2xl border border-slate-200/90 p-2 w-44 flex flex-col gap-1 z-50">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-2 py-0.5">
              Fonds de carte
            </div>

            {BASEMAP_OPTIONS.map((opt) => {
              const isActive = currentBasemap === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onBasemapChange(opt.id);
                    setIsOpen(false);
                  }}
                  className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer text-left ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {opt.id === 'opentopo' ? (
                    <OpenTopoIcon />
                  ) : (
                    <img
                      src={opt.iconUrl}
                      alt={opt.label}
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                      className="w-6 h-6 rounded object-cover border border-slate-200 shrink-0"
                    />
                  )}
                  <span className="truncate">{opt.label}</span>
                  {isActive && <span className="ml-auto text-blue-600 text-xs">✓</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
