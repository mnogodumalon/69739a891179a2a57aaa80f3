// AUTOMATICALLY GENERATED SERVICE
import { APP_IDS, LOOKUP_OPTIONS, FIELD_TYPES } from '@/types/app';
import type { Kursanmeldung, Kursteilnehmer, Kurse, Kursleiterinnen } from '@/types/app';

// Base Configuration
const API_BASE_URL = 'https://my.living-apps.de/rest';

// --- HELPER FUNCTIONS ---
export function extractRecordId(url: unknown): string | null {
  if (!url) return null;
  if (typeof url !== 'string') return null;
  const match = url.match(/([a-f0-9]{24})$/i);
  return match ? match[1] : null;
}

export function createRecordUrl(appId: string, recordId: string): string {
  return `https://my.living-apps.de/rest/apps/${appId}/records/${recordId}`;
}

async function callApi(method: string, endpoint: string, data?: any) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',  // Nutze Session Cookies für Auth
    body: data ? JSON.stringify(data) : undefined
  });
  if (!response.ok) throw new Error(await response.text());
  // DELETE returns often empty body or simple status
  if (method === 'DELETE') return true;
  return response.json();
}

/** Upload a file to LivingApps. Returns the file URL for use in record fields. */
export async function uploadFile(file: File | Blob, filename?: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', file, filename ?? (file instanceof File ? file.name : 'upload'));
  const res = await fetch(`${API_BASE_URL}/files`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });
  if (!res.ok) throw new Error(`File upload failed: ${res.status}`);
  const data = await res.json();
  return data.url;
}

function enrichLookupFields<T extends { fields: Record<string, unknown> }>(
  records: T[], entityKey: string
): T[] {
  const opts = LOOKUP_OPTIONS[entityKey];
  if (!opts) return records;
  return records.map(r => {
    const fields = { ...r.fields };
    for (const [fieldKey, options] of Object.entries(opts)) {
      const val = fields[fieldKey];
      if (typeof val === 'string') {
        const m = options.find(o => o.key === val);
        fields[fieldKey] = m ?? { key: val, label: val };
      } else if (Array.isArray(val)) {
        fields[fieldKey] = val.map(v => {
          if (typeof v === 'string') {
            const m = options.find(o => o.key === v);
            return m ?? { key: v, label: v };
          }
          return v;
        });
      }
    }
    return { ...r, fields } as T;
  });
}

/** Normalize fields for API writes: strip lookup objects to keys, fix date formats. */
export function cleanFieldsForApi(
  fields: Record<string, unknown>,
  entityKey: string
): Record<string, unknown> {
  const clean: Record<string, unknown> = { ...fields };
  for (const [k, v] of Object.entries(clean)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && 'key' in v) clean[k] = (v as any).key;
    if (Array.isArray(v)) clean[k] = v.map((item: any) => item && typeof item === 'object' && 'key' in item ? item.key : item);
  }
  const types = FIELD_TYPES[entityKey];
  if (types) {
    for (const [k, ft] of Object.entries(types)) {
      const val = clean[k];
      if (typeof val !== 'string' || !val) continue;
      if (ft === 'date/datetimeminute') clean[k] = val.slice(0, 16);
      else if (ft === 'date/date') clean[k] = val.slice(0, 10);
    }
  }
  return clean;
}

let _cachedUserProfile: Record<string, unknown> | null = null;

export async function getUserProfile(): Promise<Record<string, unknown>> {
  if (_cachedUserProfile) return _cachedUserProfile;
  const raw = await callApi('GET', '/user');
  const skip = new Set(['id', 'image', 'lang', 'gender', 'title', 'fax', 'menus', 'initials']);
  const data: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (v != null && !skip.has(k)) data[k] = v;
  }
  _cachedUserProfile = data;
  return data;
}

export class LivingAppsService {
  // --- KURSANMELDUNG ---
  static async getKursanmeldung(): Promise<Kursanmeldung[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.KURSANMELDUNG}/records`);
    const records = Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    })) as Kursanmeldung[];
    return enrichLookupFields(records, 'kursanmeldung');
  }
  static async getKursanmeldungEntry(id: string): Promise<Kursanmeldung | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.KURSANMELDUNG}/records/${id}`);
    const record = { record_id: data.id, ...data } as Kursanmeldung;
    return enrichLookupFields([record], 'kursanmeldung')[0];
  }
  static async createKursanmeldungEntry(fields: Kursanmeldung['fields']) {
    return callApi('POST', `/apps/${APP_IDS.KURSANMELDUNG}/records`, { fields });
  }
  static async updateKursanmeldungEntry(id: string, fields: Partial<Kursanmeldung['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.KURSANMELDUNG}/records/${id}`, { fields });
  }
  static async deleteKursanmeldungEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.KURSANMELDUNG}/records/${id}`);
  }

  // --- KURSTEILNEHMER ---
  static async getKursteilnehmer(): Promise<Kursteilnehmer[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.KURSTEILNEHMER}/records`);
    const records = Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    })) as Kursteilnehmer[];
    return enrichLookupFields(records, 'kursteilnehmer');
  }
  static async getKursteilnehmerEntry(id: string): Promise<Kursteilnehmer | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.KURSTEILNEHMER}/records/${id}`);
    const record = { record_id: data.id, ...data } as Kursteilnehmer;
    return enrichLookupFields([record], 'kursteilnehmer')[0];
  }
  static async createKursteilnehmerEntry(fields: Kursteilnehmer['fields']) {
    return callApi('POST', `/apps/${APP_IDS.KURSTEILNEHMER}/records`, { fields });
  }
  static async updateKursteilnehmerEntry(id: string, fields: Partial<Kursteilnehmer['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.KURSTEILNEHMER}/records/${id}`, { fields });
  }
  static async deleteKursteilnehmerEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.KURSTEILNEHMER}/records/${id}`);
  }

  // --- KURSE ---
  static async getKurse(): Promise<Kurse[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.KURSE}/records`);
    const records = Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    })) as Kurse[];
    return enrichLookupFields(records, 'kurse');
  }
  static async getKurseEntry(id: string): Promise<Kurse | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.KURSE}/records/${id}`);
    const record = { record_id: data.id, ...data } as Kurse;
    return enrichLookupFields([record], 'kurse')[0];
  }
  static async createKurseEntry(fields: Kurse['fields']) {
    return callApi('POST', `/apps/${APP_IDS.KURSE}/records`, { fields });
  }
  static async updateKurseEntry(id: string, fields: Partial<Kurse['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.KURSE}/records/${id}`, { fields });
  }
  static async deleteKurseEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.KURSE}/records/${id}`);
  }

  // --- KURSLEITERINNEN ---
  static async getKursleiterinnen(): Promise<Kursleiterinnen[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.KURSLEITERINNEN}/records`);
    const records = Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    })) as Kursleiterinnen[];
    return enrichLookupFields(records, 'kursleiterinnen');
  }
  static async getKursleiterinnenEntry(id: string): Promise<Kursleiterinnen | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.KURSLEITERINNEN}/records/${id}`);
    const record = { record_id: data.id, ...data } as Kursleiterinnen;
    return enrichLookupFields([record], 'kursleiterinnen')[0];
  }
  static async createKursleiterinnenEntry(fields: Kursleiterinnen['fields']) {
    return callApi('POST', `/apps/${APP_IDS.KURSLEITERINNEN}/records`, { fields });
  }
  static async updateKursleiterinnenEntry(id: string, fields: Partial<Kursleiterinnen['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.KURSLEITERINNEN}/records/${id}`, { fields });
  }
  static async deleteKursleiterinnenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.KURSLEITERINNEN}/records/${id}`);
  }

}