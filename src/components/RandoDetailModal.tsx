import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Clock,
  Download,
  ExternalLink,
  MapPin,
  Navigation,
  Route,
  Tag,
  X,
} from 'lucide-react';
import { FFBCRando } from '../types';
import { getDisciplineBadges } from '../utils/dataLoader';
import { downloadRandoIcs } from '../utils/icsGenerator';

interface RandoDetailModalProps {
  randos: FFBCRando[];
  initialRandoId?: string | null;
  onClose: () => void;
}

function formatModalDate(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const date = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

const DisciplineIcon: React.FC<{ discipline: 'ROUTE' | 'GRAVEL' | 'VTT' | 'MARCHE'; size?: number; className?: string }> = ({
  discipline,
  size = 13,
  className = '',
}) => {
  switch (discipline) {
    case 'ROUTE':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-label="Vélo Route">
          <circle cx="5" cy="17" r="3.5" />
          <circle cx="19" cy="17" r="3.5" />
          <circle cx="11.5" cy="17" r="1" />
          <path d="M5 17l6.5 0" />
          <path d="M5 17l4.5-9" />
          <path d="M11.5 17l-2-9" />
          <path d="M8 8h3" strokeWidth="2.2" />
          <path d="M11.5 17l4-9" />
          <path d="M9.5 8h6" />
          <path d="M19 17l-3.5-9" />
          <path d="M14.5 8h1.8c.8 0 1.2.6 1.2 1.3 0 .8-.5 1.4-1.2 1.4h-.6" strokeWidth="2" />
        </svg>
      );
    case 'GRAVEL':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-label="Vélo Gravel">
          <circle cx="5" cy="16.5" r="3.8" strokeDasharray="3 1.5" />
          <circle cx="5" cy="16.5" r="1.5" />
          <circle cx="19" cy="16.5" r="3.8" strokeDasharray="3 1.5" />
          <circle cx="19" cy="16.5" r="1.5" />
          <circle cx="11.5" cy="16.5" r="1.2" fill="currentColor" fillOpacity="0.2" />
          <path d="M5 16.5l6.5 0" />
          <path d="M5 16.5l4.5-8.5" />
          <path d="M11.5 16.5l-2-8.5" />
          <path d="M8 8h3.2" strokeWidth="2.2" />
          <path d="M9.5 8l6 1.2" />
          <path d="M11.5 16.5l4-7.3" />
          <path d="M19 16.5l-3.5-7.3" />
          <path d="M14.5 8.5h1.5c.7 0 1.3.4 1.5 1 .3.8-.2 1.6-1 1.7l-1 .2" strokeWidth="2" />
          <path d="M2 21.5h20" strokeWidth="1.2" strokeDasharray="1.5 2" opacity="0.6" />
        </svg>
      );
    case 'VTT':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-label="VTT Mountain Bike">
          <circle cx="5" cy="16" r="4" strokeWidth="2.2" strokeDasharray="2 1.5" />
          <circle cx="5" cy="16" r="1.5" />
          <circle cx="19" cy="16" r="4" strokeWidth="2.2" strokeDasharray="2 1.5" />
          <circle cx="19" cy="16" r="1.5" />
          <circle cx="11.5" cy="16" r="1.2" fill="currentColor" fillOpacity="0.3" />
          <path d="M5 16l6.5 0" />
          <path d="M5 16l4.5-8.5" />
          <path d="M11.5 16l-2-8.5" />
          <path d="M8 7.5h3.5" strokeWidth="2.4" />
          <path d="M9.5 7.5l5.5 2" />
          <path d="M11.5 16l3.5-6.5" />
          <path d="M19 16l-4-6.5" strokeWidth="2.2" />
          <path d="M13.5 8.5h4" strokeWidth="2.5" />
          <path d="M16 21l2-2.5 2 2.5" strokeWidth="1.5" strokeLinejoin="miter" opacity="0.7" />
        </svg>
      );
    case 'MARCHE':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-label="Marche Randonnée">
          <circle cx="13.5" cy="4.5" r="2" />
          <path d="M13 6.5l-2 5.5 3 2.5-1 6.5" />
          <path d="M10 8.5l-3 1.5" strokeWidth="2.5" opacity="0.6" />
          <path d="M14 14.5l2 3.5 2.5.5" />
          <path d="M16 8l-2 13" strokeWidth="1.6" />
        </svg>
      );
  }
};

export const RandoDetailModal: React.FC<RandoDetailModalProps> = ({
  randos,
  initialRandoId,
  onClose,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!randos || randos.length === 0) return;
    if (initialRandoId) {
      const idx = randos.findIndex((r) => r.id === initialRandoId);
      setActiveIndex(idx >= 0 ? idx : 0);
    } else {
      setActiveIndex(0);
    }
  }, [randos, initialRandoId]);

  useEffect(() => {
    if (!randos || randos.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [randos, onClose]);

  if (!randos || randos.length === 0) return null;

  const rando = randos[activeIndex] || randos[0];
  const badges = getDisciplineBadges(rando);
  const itineraryUrl =
    rando.lien_itineraire ||
    (rando.adresse
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(rando.adresse)}`
      : null);

  const validLinks = (rando.liens_externes || []).filter((l) => l.url && l.url.length > 7);

  return (
    <div
      className="fixed inset-0 z-[1100] flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rando-modal-title"
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col select-text"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Multi-event switcher bar when multiple randos share the same location */}
        {randos.length > 1 && (
          <div className="bg-slate-900 px-4 py-2.5 border-b border-slate-800 flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-slate-300 font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-sky-400" />
                <span>{randos.length} randonnées au même lieu</span>
              </span>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {activeIndex + 1} / {randos.length}
              </span>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {randos.map((item, idx) => {
                const active = idx === activeIndex;
                const itemBadges = getDisciplineBadges(item);
                const mainDisc = itemBadges.isMarche && !itemBadges.isRoute && !itemBadges.isVtt && !itemBadges.isGravel
                  ? 'MARCHE'
                  : itemBadges.isGravel
                  ? 'GRAVEL'
                  : itemBadges.isVtt
                  ? 'VTT'
                  : 'ROUTE';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                    }`}
                  >
                    <DisciplineIcon discipline={mainDisc} size={13} />
                    <span className="max-w-[200px] truncate">{item.nom}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Header matching Calendrier FFBC - Abonnement */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white flex items-start justify-between gap-3 shrink-0">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-500/30 text-blue-200 border border-blue-400/30">
                {rando.province || 'Belgique'}
              </span>
              {badges.isRoute && (
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-400/20 text-blue-100 inline-flex items-center gap-1">
                  <DisciplineIcon discipline="ROUTE" size={13} />
                  <span>Route</span>
                </span>
              )}
              {badges.isGravel && (
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-200 inline-flex items-center gap-1">
                  <DisciplineIcon discipline="GRAVEL" size={13} />
                  <span>Gravel</span>
                </span>
              )}
              {badges.isMarche && (
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 inline-flex items-center gap-1">
                  <DisciplineIcon discipline="MARCHE" size={13} />
                  <span>Marche</span>
                </span>
              )}
              {badges.isVtt && (
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-400/20 text-teal-200 inline-flex items-center gap-1">
                  <DisciplineIcon discipline="VTT" size={13} />
                  <span>VTT</span>
                </span>
              )}
            </div>

            <h2 id="rando-modal-title" className="text-lg sm:text-xl font-black leading-snug text-balance">
              {rando.nom}
            </h2>

            <div className="flex items-center gap-1.5 text-xs text-blue-200 font-semibold">
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span>{formatModalDate(rando.date)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0 min-w-[40px] min-h-[40px] flex items-center justify-center"
            aria-label="Fermer les détails"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body matching Calendrier FFBC - Abonnement */}
        <div className="p-4 sm:p-6 space-y-5 overflow-y-auto text-slate-700 text-sm flex-1">
          {/* Organisateur & Lieu */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <div className="text-[11px] font-bold text-slate-500 uppercase">Club Organisateur</div>
              <div className="font-bold text-slate-900 mt-0.5">{rando.club || 'Club affilié FFBC'}</div>
            </div>
            <div>
              <div className="text-[11px] font-bold text-slate-500 uppercase">Localité &amp; Province</div>
              <div className="font-semibold text-slate-800 mt-0.5">
                {rando.code_postal || ''} {rando.localite || ''}{' '}
                {rando.province ? `(${rando.province})` : ''}
              </div>
            </div>
            {rando.lieu_depart && (
              <div className="sm:col-span-2">
                <div className="text-[11px] font-bold text-slate-500 uppercase">Lieu de départ</div>
                <div className="text-slate-800 font-medium mt-0.5">{rando.lieu_depart}</div>
              </div>
            )}
            {rando.adresse && (
              <div className="sm:col-span-2">
                <div className="text-[11px] font-bold text-slate-500 uppercase">Adresse exacte</div>
                <div className="text-slate-800 font-medium mt-0.5">{rando.adresse}</div>
              </div>
            )}
          </div>

          {/* Distances & Parcours */}
          {rando.parcours && rando.parcours.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Route className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Distances &amp; Parcours proposés ({rando.parcours.length})</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {rando.parcours.map((p, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-blue-300 transition-colors space-y-2 shadow-2xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700">
                        {p.type || 'Circuit'}
                      </span>
                      {p.distance_km && (
                        <span className="text-sm font-black text-slate-900 tabular-nums">
                          {p.distance_km} km
                        </span>
                      )}
                    </div>
                    <div className="space-y-1 text-xs text-slate-600 tabular-nums">
                      {p.denivele !== null && p.denivele !== undefined && String(p.denivele).trim() !== '' && (
                        <div>
                          <strong>Dénivelé :</strong>{' '}
                          {typeof p.denivele === 'number' ? `${p.denivele} m D+` : p.denivele}
                        </div>
                      )}
                      {p.horaires && (
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>
                            <strong>Départ :</strong> {p.horaires}
                          </span>
                        </div>
                      )}
                      {p.ravitaillement && (
                        <div>
                          <strong>Ravitaillement :</strong> {p.ravitaillement}
                        </div>
                      )}
                      {p.tarif && (
                        <div className="flex items-center gap-1">
                          <Tag className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>
                            <strong>Tarif :</strong> {p.tarif}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Remarques */}
          {rando.remarque && (
            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3.5 space-y-1">
              <div className="text-xs font-bold text-amber-900">ℹ️ Informations &amp; Remarques :</div>
              <p className="text-xs text-amber-800 leading-relaxed whitespace-pre-line">{rando.remarque}</p>
            </div>
          )}

          {/* Liens utiles */}
          {validLinks.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-700">Liens utiles :</div>
              <div className="flex flex-wrap gap-2">
                {validLinks.map((l, idx) => (
                  <a
                    key={idx}
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-blue-700 transition-colors"
                  >
                    <span>{l.libelle || 'Lien'}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer matching Calendrier FFBC - Abonnement */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          {itineraryUrl && (
            <a
              href={itineraryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 transition-colors"
            >
              <Navigation className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>Itinéraire Google Maps</span>
            </a>
          )}

          <div className="flex items-center gap-2 ml-auto flex-wrap">
            <button
              type="button"
              onClick={() => downloadRandoIcs(rando)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>Ajouter cette rando à mon calendrier (.ics)</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
