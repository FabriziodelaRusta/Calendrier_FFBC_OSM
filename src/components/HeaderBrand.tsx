import React, { useState } from 'react';
import { RefreshCw, List } from 'lucide-react';

interface HeaderBrandProps {
  onRefresh: () => void;
  isLoading: boolean;
  onOpenList?: () => void;
  itemsCount: number;
  totalEventsCount: number;
}

const CLUB_STRIPES = [
  { name: 'Bleu ciel', color: '#009ee2', widthPx: 8 },
  { name: 'Blanc', color: '#ffffff', widthPx: 4 },
  { name: 'Vert', color: '#5daf32', widthPx: 4 },
];

const ClubTricolorStripe: React.FC<{ className?: string }> = ({ className = 'h-9 sm:h-12' }) => (
  <div
    aria-hidden="true"
    className={`flex flex-row shrink-0 rounded-xs overflow-hidden border border-slate-300/80 shadow-2xs select-none ${className}`}
    title="Couleurs du club"
  >
    {CLUB_STRIPES.map((stripe, idx) => (
      <div
        key={idx}
        style={{ backgroundColor: stripe.color, width: `${stripe.widthPx}px` }}
        className="h-full shrink-0"
      />
    ))}
  </div>
);

export const HeaderBrand: React.FC<HeaderBrandProps> = ({
  onRefresh,
  isLoading,
  onOpenList,
  itemsCount,
  totalEventsCount,
}) => {
  const [logoLoaded, setLogoLoaded] = useState(true);

  return (
    <div className="fixed top-2 left-2 sm:top-3 sm:left-3 z-[1005] select-none max-w-[56vw] sm:max-w-none">
      <div className="bg-white/95 backdrop-blur-md rounded-xl shadow-lg border border-slate-200/90 p-1.5 sm:p-2.5 flex items-center gap-1.5 sm:gap-2.5">
        {/* Tricolor stripe as in Callendrier_FFBC_Abonnement */}
        <ClubTricolorStripe className="h-8 sm:h-12" />

        {/* Club Logo */}
        <div className="w-8 h-10 sm:w-12 sm:h-14 shrink-0 flex items-center justify-center relative">
          {logoLoaded ? (
            <img
              src="https://fabriziodelarusta.github.io/icons/logo-RPA_bleu.png"
              alt="Logo Club RPA"
              referrerPolicy="no-referrer"
              onError={() => setLogoLoaded(false)}
              className="max-h-full max-w-full object-contain filter drop-shadow-sm"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-black text-[10px] flex items-center justify-center">
              RPA
            </div>
          )}
        </div>

        {/* Title & Subtitle (constrained to max half screen on mobile) */}
        <div className="min-w-0 flex-1 pr-1">
          <h1 className="text-xs sm:text-base font-bold text-slate-900 tracking-tight leading-tight truncate">
            Calendrier FFBC
          </h1>
          <p className="text-[10px] sm:text-xs font-semibold text-blue-600 leading-tight truncate">
            Où vais-je aller ?
          </p>
          <div className="text-[9px] sm:text-[11px] text-slate-500 mt-0.5 flex items-center gap-1 truncate">
            <span className="font-semibold text-slate-700">{itemsCount}</span>
            <span className="hidden xs:inline">rando{itemsCount > 1 ? 's' : ''} J</span>
            <span>·</span>
            <span>{totalEventsCount} tot.</span>
          </div>
        </div>

        {/* Action icons */}
        <div className="flex flex-col gap-1 border-l border-slate-100 pl-1.5 shrink-0">
          {onOpenList && (
            <button
              onClick={onOpenList}
              title="Afficher la liste des randonnées"
              className="p-1 rounded-md text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
            >
              <List className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </button>
          )}

          <button
            onClick={onRefresh}
            disabled={isLoading}
            title="Recharger le calendrier depuis GitHub"
            className="p-1 rounded-md text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer disabled:opacity-40"
          >
            <RefreshCw className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${isLoading ? 'animate-spin text-blue-600' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
};
