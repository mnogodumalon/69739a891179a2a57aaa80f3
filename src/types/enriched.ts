import type { Kursanmeldung, Kurse } from './app';

export type EnrichedKursanmeldung = Kursanmeldung & {
  kursName: string;
  teilnehmerName: string;
};

export type EnrichedKurse = Kurse & {
  kursleiterinName: string;
};
