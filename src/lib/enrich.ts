import type { EnrichedKursanmeldung, EnrichedKurse } from '@/types/enriched';
import type { Kursanmeldung, Kurse, Kursleiterinnen, Kursteilnehmer } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => String(r.fields[f] ?? '')).join(' ').trim();
}

interface KursanmeldungMaps {
  kurseMap: Map<string, Kurse>;
  kursteilnehmerMap: Map<string, Kursteilnehmer>;
}

export function enrichKursanmeldung(
  kursanmeldung: Kursanmeldung[],
  maps: KursanmeldungMaps
): EnrichedKursanmeldung[] {
  return kursanmeldung.map(r => ({
    ...r,
    kursName: resolveDisplay(r.fields.kurs, maps.kurseMap, 'kursname'),
    teilnehmerName: resolveDisplay(r.fields.teilnehmer, maps.kursteilnehmerMap, 'vorname', 'nachname'),
  }));
}

interface KurseMaps {
  kursleiterinnenMap: Map<string, Kursleiterinnen>;
}

export function enrichKurse(
  kurse: Kurse[],
  maps: KurseMaps
): EnrichedKurse[] {
  return kurse.map(r => ({
    ...r,
    kursleiterinName: resolveDisplay(r.fields.kursleiterin, maps.kursleiterinnenMap, 'vorname', 'nachname'),
  }));
}
