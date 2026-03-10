import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Kursanmeldung, Kursteilnehmer, Kurse, Kursleiterinnen } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';

export function useDashboardData() {
  const [kursanmeldung, setKursanmeldung] = useState<Kursanmeldung[]>([]);
  const [kursteilnehmer, setKursteilnehmer] = useState<Kursteilnehmer[]>([]);
  const [kurse, setKurse] = useState<Kurse[]>([]);
  const [kursleiterinnen, setKursleiterinnen] = useState<Kursleiterinnen[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [kursanmeldungData, kursteilnehmerData, kurseData, kursleiterinnenData] = await Promise.all([
        LivingAppsService.getKursanmeldung(),
        LivingAppsService.getKursteilnehmer(),
        LivingAppsService.getKurse(),
        LivingAppsService.getKursleiterinnen(),
      ]);
      setKursanmeldung(kursanmeldungData);
      setKursteilnehmer(kursteilnehmerData);
      setKurse(kurseData);
      setKursleiterinnen(kursleiterinnenData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Fehler beim Laden der Daten'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const kursteilnehmerMap = useMemo(() => {
    const m = new Map<string, Kursteilnehmer>();
    kursteilnehmer.forEach(r => m.set(r.record_id, r));
    return m;
  }, [kursteilnehmer]);

  const kurseMap = useMemo(() => {
    const m = new Map<string, Kurse>();
    kurse.forEach(r => m.set(r.record_id, r));
    return m;
  }, [kurse]);

  const kursleiterinnenMap = useMemo(() => {
    const m = new Map<string, Kursleiterinnen>();
    kursleiterinnen.forEach(r => m.set(r.record_id, r));
    return m;
  }, [kursleiterinnen]);

  return { kursanmeldung, setKursanmeldung, kursteilnehmer, setKursteilnehmer, kurse, setKurse, kursleiterinnen, setKursleiterinnen, loading, error, fetchAll, kursteilnehmerMap, kurseMap, kursleiterinnenMap };
}