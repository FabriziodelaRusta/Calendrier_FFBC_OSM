import { FFBCRando } from '../types';
import { getDisciplineBadges } from './dataLoader';

function escapeIcsText(str: string | null | undefined): string {
  if (!str) return '';
  return str
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\n|\r/g, '\\n');
}

function foldIcsLine(line: string): string {
  if (line.length <= 75) return line;
  let result = '';
  let remaining = line;
  while (remaining.length > 75) {
    result += remaining.substring(0, 75) + '\r\n ';
    remaining = remaining.substring(75);
  }
  return result + remaining;
}

function parseStartTime(horaires: string | null | undefined): { hour: number; minute: number } | null {
  if (!horaires) return null;
  const match = horaires.match(/(\d{1,2})[h:](\d{2})/i);
  if (match) {
    const hour = parseInt(match[1], 10);
    const minute = parseInt(match[2], 10);
    if (hour >= 0 && hour < 24 && minute >= 0 && minute < 60) {
      return { hour, minute };
    }
  }
  return null;
}

function formatUtcStamp(date: Date): string {
  return `${date.getUTCFullYear()}${String(date.getUTCMonth() + 1).padStart(2, '0')}${String(
    date.getUTCDate()
  ).padStart(2, '0')}T${String(date.getUTCHours()).padStart(2, '0')}${String(
    date.getUTCMinutes()
  ).padStart(2, '0')}${String(date.getUTCSeconds()).padStart(2, '0')}Z`;
}

function getNextDateCompact(dateStr: string): string {
  const parts = dateStr.split('-');
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  const next = new Date(year, month, day + 1);
  return `${next.getFullYear()}${String(next.getMonth() + 1).padStart(2, '0')}${String(
    next.getDate()
  ).padStart(2, '0')}`;
}

export function generateSingleRandoIcs(rando: FFBCRando): string {
  const calendarName = rando.nom || 'Calendrier FFBC';
  const calendarDesc = `${rando.nom} (${rando.club || 'FFBC'})`;
  const dtStamp = formatUtcStamp(new Date());

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Fabrizio de la Rusta//Calendrier FFBC//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(calendarName)}`,
    `X-WR-CALDESC:${escapeIcsText(calendarDesc)}`,
    'X-WR-TIMEZONE:Europe/Brussels',
    'BEGIN:VTIMEZONE',
    'TZID:Europe/Brussels',
    'X-LIC-LOCATION:Europe/Brussels',
    'BEGIN:DAYLIGHT',
    'TZOFFSETFROM:+0100',
    'TZOFFSETTO:+0200',
    'TZNAME:CEST',
    'DTSTART:19700329T020000',
    'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
    'END:DAYLIGHT',
    'BEGIN:STANDARD',
    'TZOFFSETFROM:+0200',
    'TZOFFSETTO:+0100',
    'TZNAME:CET',
    'DTSTART:19701025T030000',
    'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU',
    'END:STANDARD',
    'END:VTIMEZONE',
  ];

  if (rando.date) {
    const compactDate = rando.date.replace(/-/g, '');
    const badges = getDisciplineBadges(rando);
    let emoji = '🚴';
    let primaryLabel = 'Route';

    if (badges.isMarche && !badges.isRoute && !badges.isVtt && !badges.isGravel) {
      emoji = '🥾';
      primaryLabel = 'Marche';
    } else if (badges.isGravel) {
      emoji = '🪨';
      primaryLabel = 'Gravel';
    } else if (badges.isVtt) {
      emoji = '🌲';
      primaryLabel = 'VTT';
    }

    let startTime: { hour: number; minute: number } | null = null;
    if (rando.parcours && rando.parcours.length > 0) {
      for (const p of rando.parcours) {
        startTime = parseStartTime(p.horaires);
        if (startTime) break;
      }
    }

    const eventLines: string[] = [
      'BEGIN:VEVENT',
      `UID:ffbc-${rando.id}-${compactDate}@velo-liberte.be`,
      `DTSTAMP:${dtStamp}`,
    ];

    if (startTime) {
      const hh = String(startTime.hour).padStart(2, '0');
      const mm = String(startTime.minute).padStart(2, '0');
      const endHh = String(Math.min(23, startTime.hour + 4)).padStart(2, '0');
      eventLines.push(`DTSTART;TZID=Europe/Brussels:${compactDate}T${hh}${mm}00`);
      eventLines.push(`DTEND;TZID=Europe/Brussels:${compactDate}T${endHh}${mm}00`);
    } else {
      const nextDate = getNextDateCompact(rando.date);
      eventLines.push(`DTSTART;VALUE=DATE:${compactDate}`);
      eventLines.push(`DTEND;VALUE=DATE:${nextDate}`);
    }

    const summary = `${emoji} [${primaryLabel}] ${rando.nom}${rando.localite ? ` - ${rando.localite}` : ''}`;
    eventLines.push(`SUMMARY:${escapeIcsText(summary)}`);

    const locationParts: string[] = [];
    if (rando.lieu_depart) locationParts.push(rando.lieu_depart);
    if (rando.adresse) {
      locationParts.push(rando.adresse);
    } else if (rando.code_postal || rando.localite) {
      locationParts.push(`${rando.code_postal || ''} ${rando.localite || ''}`.trim());
    }
    if (rando.province) locationParts.push(rando.province);
    const location = locationParts.join(', ');
    if (location) {
      eventLines.push(`LOCATION:${escapeIcsText(location)}`);
    }

    const descParts: string[] = [`📌 ÉVÉNEMENT : ${rando.nom}`];
    if (rando.club) descParts.push(`🚴 Club organisateur : ${rando.club}`);
    if (rando.lieu_depart) descParts.push(`📍 Lieu de départ : ${rando.lieu_depart}`);
    if (rando.adresse) descParts.push(`🏠 Adresse : ${rando.adresse}`);
    if (rando.province) descParts.push(`🗺️ Province : ${rando.province}`);

    if (rando.parcours && rando.parcours.length > 0) {
      descParts.push('--- PARCOURS & CIRCUITS ---');
      for (const p of rando.parcours) {
        const details: string[] = [];
        if (p.distance_km) details.push(`${p.distance_km} km`);
        if (p.denivele !== null && p.denivele !== undefined && String(p.denivele).trim() !== '') {
          details.push(typeof p.denivele === 'number' ? `${p.denivele} m D+` : String(p.denivele));
        }
        if (p.horaires) details.push(`Départ: ${p.horaires}`);
        if (p.ravitaillement) details.push(`Ravitaillement: ${p.ravitaillement}`);
        if (p.tarif) details.push(`Tarif: ${p.tarif}`);
        descParts.push(`• ${p.type || 'Circuit'}: ${details.join(' | ')}`);
      }
    }

    if (rando.remarque) descParts.push(`\nℹ️ Remarque : ${rando.remarque}`);
    if (rando.lien_itineraire) {
      descParts.push(`\n🗺️ Itinéraire Google Maps : ${rando.lien_itineraire}`);
      eventLines.push(`URL:${escapeIcsText(rando.lien_itineraire)}`);
    }
    descParts.push('🔗 Source : Fédération Francophone Belge du Cyclotourisme (FFBC / Vélo Liberté)');
    descParts.push('📱 Calendrier préparé par Fabrizio de la Rusta (RPA)');

    eventLines.push(`DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`);

    const categories: string[] = ['FFBC', 'CYCLOTOURISME'];
    if (badges.isRoute) categories.push('ROUTE');
    if (badges.isGravel) categories.push('GRAVEL');
    if (badges.isVtt) categories.push('VTT');
    if (badges.isMarche) categories.push('MARCHE');
    if (rando.province) categories.push(rando.province.toUpperCase());

    eventLines.push(`CATEGORIES:${escapeIcsText(categories.join(','))}`);
    eventLines.push('STATUS:CONFIRMED');
    eventLines.push('TRANSP:TRANSPARENT');
    eventLines.push('END:VEVENT');

    for (const l of eventLines) {
      lines.push(foldIcsLine(l));
    }
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

export function downloadRandoIcs(rando: FFBCRando): void {
  const icsContent = generateSingleRandoIcs(rando);
  const safeName = (rando.nom || 'rando').replace(/[^a-zA-Z0-9]/g, '_').substring(0, 30);
  const fileName = `FFBC_${rando.date}_${safeName}.ics`;
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 100);
}
