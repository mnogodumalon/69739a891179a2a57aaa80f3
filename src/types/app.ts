// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export interface Kursanmeldung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    kurs?: string; // applookup -> URL zu 'Kurse' Record
    teilnehmer?: string; // applookup -> URL zu 'Kursteilnehmer' Record
    anmeldedatum?: string; // Format: YYYY-MM-DD oder ISO String
    zahlungsstatus?: LookupValue;
    anwesenheitsnotizen?: string;
  };
}

export interface Kursteilnehmer {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    vorname?: string;
    nachname?: string;
    email?: string;
    telefon?: string;
    geburtsdatum?: string; // Format: YYYY-MM-DD oder ISO String
    strasse?: string;
    hausnummer?: string;
    postleitzahl?: string;
    stadt?: string;
    notfallkontakt_name?: string;
    notfallkontakt_telefon?: string;
    medizinische_hinweise?: string;
    mitgliedschaftsstatus?: LookupValue;
  };
}

export interface Kurse {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    kursname?: string;
    beschreibung?: string;
    yoga_stil?: LookupValue;
    schwierigkeitsgrad?: LookupValue;
    kursleiterin?: string; // applookup -> URL zu 'Kursleiterinnen' Record
    startdatum?: string; // Format: YYYY-MM-DD oder ISO String
    enddatum?: string; // Format: YYYY-MM-DD oder ISO String
    wochentag?: LookupValue;
    uhrzeit?: string;
    dauer?: number;
    raum?: string;
    max_teilnehmer?: number;
    preis?: number;
  };
}

export interface Kursleiterinnen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    vorname?: string;
    nachname?: string;
    email?: string;
    telefon?: string;
    spezialisierungen?: LookupValue[];
    zertifikate?: string;
    biografie?: string;
    verfuegbarkeit?: string;
  };
}

export const APP_IDS = {
  KURSANMELDUNG: '69739a5f54e6f38323057895',
  KURSTEILNEHMER: '69739a5f63daeca8e96c6835',
  KURSE: '69739a5e154372b25b16d24c',
  KURSLEITERINNEN: '69739a56c2778fad6d120804',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  kursanmeldung: {
    zahlungsstatus: [{ key: "bezahlt", label: "Bezahlt" }, { key: "ausstehend", label: "Ausstehend" }, { key: "teilweise_bezahlt", label: "Teilweise bezahlt" }, { key: "storniert", label: "Storniert" }],
  },
  kursteilnehmer: {
    mitgliedschaftsstatus: [{ key: "aktiv", label: "Aktiv" }, { key: "inaktiv", label: "Inaktiv" }, { key: "probestunde", label: "Probestunde" }, { key: "zehnerkarte", label: "10er-Karte" }, { key: "monatskarte", label: "Monatskarte" }, { key: "jahreskarte", label: "Jahreskarte" }],
  },
  kurse: {
    yoga_stil: [{ key: "vinyasa", label: "Vinyasa Yoga" }, { key: "ashtanga", label: "Ashtanga Yoga" }, { key: "yin", label: "Yin Yoga" }, { key: "kundalini", label: "Kundalini Yoga" }, { key: "hatha", label: "Hatha Yoga" }, { key: "bikram", label: "Bikram Yoga" }, { key: "power", label: "Power Yoga" }, { key: "restorative", label: "Restorative Yoga" }, { key: "prenatal", label: "Prenatal Yoga" }, { key: "meditation", label: "Meditation" }],
    schwierigkeitsgrad: [{ key: "anfaenger", label: "Anfänger" }, { key: "fortgeschritten", label: "Fortgeschritten" }, { key: "alle_levels", label: "Alle Levels" }, { key: "experten", label: "Experten" }],
    wochentag: [{ key: "montag", label: "Montag" }, { key: "dienstag", label: "Dienstag" }, { key: "mittwoch", label: "Mittwoch" }, { key: "donnerstag", label: "Donnerstag" }, { key: "freitag", label: "Freitag" }, { key: "samstag", label: "Samstag" }, { key: "sonntag", label: "Sonntag" }],
  },
  kursleiterinnen: {
    spezialisierungen: [{ key: "hatha", label: "Hatha Yoga" }, { key: "vinyasa", label: "Vinyasa Yoga" }, { key: "ashtanga", label: "Ashtanga Yoga" }, { key: "yin", label: "Yin Yoga" }, { key: "kundalini", label: "Kundalini Yoga" }, { key: "bikram", label: "Bikram Yoga" }, { key: "power", label: "Power Yoga" }, { key: "restorative", label: "Restorative Yoga" }, { key: "prenatal", label: "Prenatal Yoga" }, { key: "meditation", label: "Meditation" }],
  },
};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'kursanmeldung': {
    'kurs': 'applookup/select',
    'teilnehmer': 'applookup/select',
    'anmeldedatum': 'date/date',
    'zahlungsstatus': 'lookup/select',
    'anwesenheitsnotizen': 'string/textarea',
  },
  'kursteilnehmer': {
    'vorname': 'string/text',
    'nachname': 'string/text',
    'email': 'string/email',
    'telefon': 'string/tel',
    'geburtsdatum': 'date/date',
    'strasse': 'string/text',
    'hausnummer': 'string/text',
    'postleitzahl': 'string/text',
    'stadt': 'string/text',
    'notfallkontakt_name': 'string/text',
    'notfallkontakt_telefon': 'string/tel',
    'medizinische_hinweise': 'string/textarea',
    'mitgliedschaftsstatus': 'lookup/select',
  },
  'kurse': {
    'kursname': 'string/text',
    'beschreibung': 'string/textarea',
    'yoga_stil': 'lookup/select',
    'schwierigkeitsgrad': 'lookup/select',
    'kursleiterin': 'applookup/select',
    'startdatum': 'date/date',
    'enddatum': 'date/date',
    'wochentag': 'lookup/select',
    'uhrzeit': 'string/text',
    'dauer': 'number',
    'raum': 'string/text',
    'max_teilnehmer': 'number',
    'preis': 'number',
  },
  'kursleiterinnen': {
    'vorname': 'string/text',
    'nachname': 'string/text',
    'email': 'string/email',
    'telefon': 'string/tel',
    'spezialisierungen': 'multiplelookup/checkbox',
    'zertifikate': 'string/textarea',
    'biografie': 'string/textarea',
    'verfuegbarkeit': 'string/textarea',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateKursanmeldung = StripLookup<Kursanmeldung['fields']>;
export type CreateKursteilnehmer = StripLookup<Kursteilnehmer['fields']>;
export type CreateKurse = StripLookup<Kurse['fields']>;
export type CreateKursleiterinnen = StripLookup<Kursleiterinnen['fields']>;