import { useState, useMemo } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { enrichKursanmeldung, enrichKurse } from '@/lib/enrich';
import type { EnrichedKurse } from '@/types/enriched';
import type { Kursanmeldung, Kursteilnehmer, Kurse, Kursleiterinnen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import { formatDate, formatCurrency } from '@/lib/formatters';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Plus, Users, BookOpen, Clock, MapPin, Edit2, Trash2, UserPlus, ChevronRight, CheckCircle, XCircle, AlertTriangle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/StatCard';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { KurseDialog } from '@/components/dialogs/KurseDialog';
import { KursanmeldungDialog } from '@/components/dialogs/KursanmeldungDialog';
import { AI_PHOTO_SCAN } from '@/config/ai-features';

const WEEKDAYS = [
  { key: 'montag', label: 'Mo' },
  { key: 'dienstag', label: 'Di' },
  { key: 'mittwoch', label: 'Mi' },
  { key: 'donnerstag', label: 'Do' },
  { key: 'freitag', label: 'Fr' },
  { key: 'samstag', label: 'Sa' },
  { key: 'sonntag', label: 'So' },
];

const WEEKDAY_FULL: Record<string, string> = {
  montag: 'Montag', dienstag: 'Dienstag', mittwoch: 'Mittwoch',
  donnerstag: 'Donnerstag', freitag: 'Freitag', samstag: 'Samstag', sonntag: 'Sonntag',
};

const YOGA_STIL_COLORS: Record<string, string> = {
  vinyasa: 'bg-violet-100 text-violet-800 border-violet-200',
  ashtanga: 'bg-orange-100 text-orange-800 border-orange-200',
  yin: 'bg-sky-100 text-sky-800 border-sky-200',
  kundalini: 'bg-amber-100 text-amber-800 border-amber-200',
  hatha: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  bikram: 'bg-red-100 text-red-800 border-red-200',
  power: 'bg-rose-100 text-rose-800 border-rose-200',
  restorative: 'bg-teal-100 text-teal-800 border-teal-200',
  prenatal: 'bg-pink-100 text-pink-800 border-pink-200',
  meditation: 'bg-indigo-100 text-indigo-800 border-indigo-200',
};

function getStilColor(key?: string) {
  return YOGA_STIL_COLORS[key ?? ''] ?? 'bg-muted text-muted-foreground border-border';
}

export default function DashboardOverview() {
  const {
    kursanmeldung, kursteilnehmer, kurse, kursleiterinnen,
    kursteilnehmerMap, kurseMap, kursleiterinnenMap,
    loading, error, fetchAll,
  } = useDashboardData();

  const enrichedKursanmeldung = enrichKursanmeldung(kursanmeldung, { kurseMap, kursteilnehmerMap });
  const enrichedKurse = enrichKurse(kurse, { kursleiterinnenMap });

  // Dialogs
  const [kurseDialogOpen, setKurseDialogOpen] = useState(false);
  const [editKurs, setEditKurs] = useState<Kurse | null>(null);
  const [deleteKursTarget, setDeleteKursTarget] = useState<Kurse | null>(null);

  const [anmeldungDialogOpen, setAnmeldungDialogOpen] = useState(false);
  const [editAnmeldung, setEditAnmeldung] = useState<Kursanmeldung | null>(null);
  const [deleteAnmeldungTarget, setDeleteAnmeldungTarget] = useState<Kursanmeldung | null>(null);
  const [preselectedKursId, setPreselectedKursId] = useState<string | undefined>(undefined);

  // Selected course for detail panel
  const [selectedKursId, setSelectedKursId] = useState<string | null>(null);

  // KPI
  const totalKurse = kurse.length;
  const totalTeilnehmer = kursteilnehmer.length;
  const totalAnmeldungen = kursanmeldung.length;
  const bezahlt = kursanmeldung.filter(a => a.fields.zahlungsstatus?.key === 'bezahlt').length;
  const ausstehend = kursanmeldung.filter(a => a.fields.zahlungsstatus?.key === 'ausstehend').length;

  // Anmeldungen grouped by kurs
  const anmeldungenByKurs = useMemo(() => {
    const map: Record<string, Kursanmeldung[]> = {};
    for (const a of kursanmeldung) {
      const kursId = extractRecordId(a.fields.kurs);
      if (kursId) {
        if (!map[kursId]) map[kursId] = [];
        map[kursId].push(a);
      }
    }
    return map;
  }, [kursanmeldung]);

  // Weekly schedule
  const schedule = useMemo(() => {
    const byDay: Record<string, EnrichedKurse[]> = {};
    for (const day of WEEKDAYS) byDay[day.key] = [];
    for (const kurs of enrichedKurse) {
      const day = kurs.fields.wochentag?.key;
      if (day && byDay[day]) byDay[day].push(kurs);
    }
    for (const day of WEEKDAYS) {
      byDay[day.key].sort((a, b) => (a.fields.uhrzeit ?? '').localeCompare(b.fields.uhrzeit ?? ''));
    }
    return byDay;
  }, [enrichedKurse]);

  const selectedKurs = selectedKursId ? kurse.find(k => k.record_id === selectedKursId) : null;
  const selectedEnrichedKurs = selectedKursId ? enrichedKurse.find(k => k.record_id === selectedKursId) : null;
  const selectedAnmeldungen = selectedKursId ? (anmeldungenByKurs[selectedKursId] ?? []) : [];
  const enrichedSelectedAnmeldungen = selectedAnmeldungen.map(a => enrichedKursanmeldung.find(e => e.record_id === a.record_id) ?? a as any);

  // Handlers
  const handleCreateKurs = async (fields: any) => {
    await LivingAppsService.createKurseEntry(fields);
    fetchAll();
  };
  const handleUpdateKurs = async (fields: any) => {
    if (!editKurs) return;
    await LivingAppsService.updateKurseEntry(editKurs.record_id, fields);
    fetchAll();
  };
  const handleDeleteKurs = async () => {
    if (!deleteKursTarget) return;
    await LivingAppsService.deleteKurseEntry(deleteKursTarget.record_id);
    if (selectedKursId === deleteKursTarget.record_id) setSelectedKursId(null);
    fetchAll();
    setDeleteKursTarget(null);
  };

  const handleCreateAnmeldung = async (fields: any) => {
    await LivingAppsService.createKursanmeldungEntry(fields);
    fetchAll();
  };
  const handleUpdateAnmeldung = async (fields: any) => {
    if (!editAnmeldung) return;
    await LivingAppsService.updateKursanmeldungEntry(editAnmeldung.record_id, fields);
    fetchAll();
  };
  const handleDeleteAnmeldung = async () => {
    if (!deleteAnmeldungTarget) return;
    await LivingAppsService.deleteKursanmeldungEntry(deleteAnmeldungTarget.record_id);
    fetchAll();
    setDeleteAnmeldungTarget(null);
  };

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Kurse"
          value={String(totalKurse)}
          description="Aktive Kurse"
          icon={<BookOpen size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Teilnehmer"
          value={String(totalTeilnehmer)}
          description="Registriert"
          icon={<Users size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Anmeldungen"
          value={String(totalAnmeldungen)}
          description={`${bezahlt} bezahlt · ${ausstehend} ausstehend`}
          icon={<CheckCircle size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Kursleiterinnen"
          value={String(kursleiterinnen.length)}
          description="Im Team"
          icon={<UserPlus size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Main: Weekly Schedule + Detail Panel */}
      <div className="flex gap-4 items-start">
        {/* Schedule */}
        <div className="flex-1 min-w-0 bg-card border border-border rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <div>
              <h2 className="font-semibold text-foreground text-lg">Wochenplan</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Klick auf einen Kurs für Details & Anmeldungen</p>
            </div>
            <Button
              size="sm"
              onClick={() => { setEditKurs(null); setKurseDialogOpen(true); }}
              className="gap-1.5"
            >
              <Plus size={14} />
              Neuer Kurs
            </Button>
          </div>

          {/* Day columns — horizontal scroll on mobile */}
          <div className="overflow-x-auto">
            <div className="grid grid-cols-7 min-w-[700px]">
              {WEEKDAYS.map((day, idx) => {
                const dayCourses = schedule[day.key] ?? [];
                const isLast = idx === WEEKDAYS.length - 1;
                return (
                  <div key={day.key} className={`${!isLast ? 'border-r border-border' : ''}`}>
                    {/* Day header */}
                    <div className="px-2 py-2.5 border-b border-border bg-muted/30 text-center">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{day.label}</span>
                    </div>
                    {/* Courses */}
                    <div className="p-1.5 space-y-1.5 min-h-[280px]">
                      {dayCourses.length === 0 && (
                        <div className="flex items-center justify-center h-20 text-xs text-muted-foreground/40">—</div>
                      )}
                      {dayCourses.map(kurs => {
                        const count = (anmeldungenByKurs[kurs.record_id] ?? []).length;
                        const max = kurs.fields.max_teilnehmer ?? 0;
                        const isFull = max > 0 && count >= max;
                        const isSelected = selectedKursId === kurs.record_id;
                        const stilKey = kurs.fields.yoga_stil?.key;
                        const stilColor = getStilColor(stilKey);

                        return (
                          <button
                            key={kurs.record_id}
                            onClick={() => setSelectedKursId(isSelected ? null : kurs.record_id)}
                            className={`w-full text-left rounded-lg border p-1.5 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary
                              ${isSelected
                                ? 'ring-2 ring-primary bg-primary/5 border-primary/40 shadow-sm'
                                : 'hover:shadow-sm hover:border-primary/30 bg-background border-border'
                              }`}
                          >
                            <div className="flex items-start justify-between gap-0.5 mb-1">
                              <span className="text-[11px] font-semibold text-foreground leading-tight line-clamp-2 flex-1">{kurs.fields.kursname ?? 'Kurs'}</span>
                              {isFull && <span className="shrink-0 text-[9px] font-bold text-red-600 bg-red-50 border border-red-200 rounded px-1 py-0.5">VOLL</span>}
                            </div>
                            {kurs.fields.uhrzeit && (
                              <div className="flex items-center gap-0.5 text-[10px] text-muted-foreground mb-1">
                                <Clock size={9} />
                                <span>{kurs.fields.uhrzeit}{kurs.fields.dauer ? ` · ${kurs.fields.dauer}min` : ''}</span>
                              </div>
                            )}
                            <div className={`inline-block text-[9px] font-medium border rounded px-1 py-0.5 ${stilColor}`}>
                              {kurs.fields.yoga_stil?.label ?? ''}
                            </div>
                            {max > 0 && (
                              <div className="mt-1.5">
                                <div className="flex justify-between text-[9px] text-muted-foreground mb-0.5">
                                  <span>{count}/{max}</span>
                                </div>
                                <div className="h-1 rounded-full bg-muted overflow-hidden">
                                  <div
                                    className={`h-full rounded-full transition-all ${isFull ? 'bg-red-400' : count / max > 0.75 ? 'bg-amber-400' : 'bg-emerald-400'}`}
                                    style={{ width: `${Math.min(100, max > 0 ? (count / max) * 100 : 0)}%` }}
                                  />
                                </div>
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Detail Panel */}
        {selectedEnrichedKurs && (
          <div className="w-80 shrink-0 bg-card border border-border rounded-2xl overflow-hidden flex flex-col">
            {/* Header */}
            <div className={`px-4 py-3 border-b border-border`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground text-base leading-tight">{selectedEnrichedKurs.fields.kursname}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {WEEKDAY_FULL[selectedEnrichedKurs.fields.wochentag?.key ?? ''] ?? ''}{selectedEnrichedKurs.fields.uhrzeit ? ` · ${selectedEnrichedKurs.fields.uhrzeit}` : ''}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedKursId(null)}
                  className="shrink-0 p-1 rounded-lg hover:bg-muted transition-colors text-muted-foreground"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Course Info */}
            <div className="px-4 py-3 space-y-2 border-b border-border">
              {selectedEnrichedKurs.fields.yoga_stil && (
                <div className={`inline-flex items-center text-xs font-medium border rounded-full px-2.5 py-0.5 ${getStilColor(selectedEnrichedKurs.fields.yoga_stil.key)}`}>
                  {selectedEnrichedKurs.fields.yoga_stil.label}
                </div>
              )}
              <div className="grid grid-cols-2 gap-2 text-xs">
                {selectedEnrichedKurs.fields.schwierigkeitsgrad && (
                  <div>
                    <span className="text-muted-foreground block">Niveau</span>
                    <span className="font-medium text-foreground">{selectedEnrichedKurs.fields.schwierigkeitsgrad.label}</span>
                  </div>
                )}
                {selectedEnrichedKurs.fields.dauer && (
                  <div>
                    <span className="text-muted-foreground block">Dauer</span>
                    <span className="font-medium text-foreground">{selectedEnrichedKurs.fields.dauer} min</span>
                  </div>
                )}
                {selectedEnrichedKurs.fields.raum && (
                  <div>
                    <span className="text-muted-foreground block">Raum</span>
                    <span className="font-medium text-foreground">{selectedEnrichedKurs.fields.raum}</span>
                  </div>
                )}
                {selectedEnrichedKurs.fields.preis && (
                  <div>
                    <span className="text-muted-foreground block">Preis</span>
                    <span className="font-medium text-foreground">{formatCurrency(selectedEnrichedKurs.fields.preis)}</span>
                  </div>
                )}
                {selectedEnrichedKurs.kursleiterinName && (
                  <div className="col-span-2">
                    <span className="text-muted-foreground block">Kursleiterin</span>
                    <span className="font-medium text-foreground">{selectedEnrichedKurs.kursleiterinName}</span>
                  </div>
                )}
                {(selectedEnrichedKurs.fields.startdatum || selectedEnrichedKurs.fields.enddatum) && (
                  <div className="col-span-2">
                    <span className="text-muted-foreground block">Zeitraum</span>
                    <span className="font-medium text-foreground">
                      {formatDate(selectedEnrichedKurs.fields.startdatum)} – {formatDate(selectedEnrichedKurs.fields.enddatum)}
                    </span>
                  </div>
                )}
              </div>
              {/* Capacity bar */}
              {selectedEnrichedKurs.fields.max_teilnehmer && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">Auslastung</span>
                    <span className="font-medium text-foreground">
                      {selectedAnmeldungen.length}/{selectedEnrichedKurs.fields.max_teilnehmer} Plätze
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        selectedAnmeldungen.length >= selectedEnrichedKurs.fields.max_teilnehmer
                          ? 'bg-red-400' : selectedAnmeldungen.length / selectedEnrichedKurs.fields.max_teilnehmer > 0.75
                          ? 'bg-amber-400' : 'bg-emerald-400'
                      }`}
                      style={{ width: `${Math.min(100, (selectedAnmeldungen.length / selectedEnrichedKurs.fields.max_teilnehmer) * 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="px-4 py-2.5 flex gap-2 border-b border-border">
              <Button
                size="sm"
                variant="outline"
                className="flex-1 gap-1.5 text-xs"
                onClick={() => { setEditKurs(selectedKurs ?? null); setKurseDialogOpen(true); }}
              >
                <Edit2 size={12} />
                Bearbeiten
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1 gap-1.5 text-xs text-destructive hover:text-destructive"
                onClick={() => setDeleteKursTarget(selectedKurs ?? null)}
              >
                <Trash2 size={12} />
                Löschen
              </Button>
            </div>

            {/* Participants */}
            <div className="flex-1 overflow-y-auto">
              <div className="px-4 py-2.5 flex items-center justify-between border-b border-border/50">
                <span className="text-xs font-semibold text-foreground">Anmeldungen ({selectedAnmeldungen.length})</span>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 gap-1 text-xs"
                  onClick={() => {
                    setEditAnmeldung(null);
                    setPreselectedKursId(selectedKursId ?? undefined);
                    setAnmeldungDialogOpen(true);
                  }}
                >
                  <UserPlus size={12} />
                  Anmelden
                </Button>
              </div>
              <div className="divide-y divide-border/50">
                {enrichedSelectedAnmeldungen.length === 0 && (
                  <div className="px-4 py-6 text-center text-xs text-muted-foreground">
                    Noch keine Anmeldungen
                  </div>
                )}
                {enrichedSelectedAnmeldungen.map((a: any) => {
                  const status = a.fields.zahlungsstatus?.key;
                  return (
                    <div key={a.record_id} className="px-4 py-2.5 flex items-center gap-2 group hover:bg-muted/30 transition-colors">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-foreground truncate">{a.teilnehmerName || '–'}</p>
                        <p className="text-[10px] text-muted-foreground">{formatDate(a.fields.anmeldedatum)}</p>
                      </div>
                      <PaymentBadge status={status} />
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          className="p-1 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                          onClick={() => { setEditAnmeldung(a); setAnmeldungDialogOpen(true); }}
                        >
                          <Edit2 size={10} />
                        </button>
                        <button
                          className="p-1 rounded hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                          onClick={() => setDeleteAnmeldungTarget(a)}
                        >
                          <Trash2 size={10} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Kurs Dialog */}
      <KurseDialog
        open={kurseDialogOpen}
        onClose={() => { setKurseDialogOpen(false); setEditKurs(null); }}
        onSubmit={editKurs ? handleUpdateKurs : handleCreateKurs}
        defaultValues={editKurs?.fields}
        kursleiterinnenList={kursleiterinnen}
        enablePhotoScan={AI_PHOTO_SCAN['Kurse']}
      />

      {/* Anmeldung Dialog */}
      <KursanmeldungDialog
        open={anmeldungDialogOpen}
        onClose={() => { setAnmeldungDialogOpen(false); setEditAnmeldung(null); setPreselectedKursId(undefined); }}
        onSubmit={editAnmeldung ? handleUpdateAnmeldung : handleCreateAnmeldung}
        defaultValues={
          editAnmeldung
            ? editAnmeldung.fields
            : preselectedKursId
              ? { kurs: createRecordUrl(APP_IDS.KURSE, preselectedKursId) }
              : undefined
        }
        kurseList={kurse}
        kursteilnehmerList={kursteilnehmer}
        enablePhotoScan={AI_PHOTO_SCAN['Kursanmeldung']}
      />

      {/* Confirm Dialogs */}
      <ConfirmDialog
        open={!!deleteKursTarget}
        title="Kurs löschen"
        description={`"${deleteKursTarget?.fields.kursname ?? 'Kurs'}" wirklich löschen? Alle Anmeldungen bleiben erhalten.`}
        onConfirm={handleDeleteKurs}
        onClose={() => setDeleteKursTarget(null)}
      />
      <ConfirmDialog
        open={!!deleteAnmeldungTarget}
        title="Anmeldung löschen"
        description="Diese Anmeldung wirklich löschen?"
        onConfirm={handleDeleteAnmeldung}
        onClose={() => setDeleteAnmeldungTarget(null)}
      />
    </div>
  );
}

function PaymentBadge({ status }: { status?: string }) {
  if (!status) return null;
  const map: Record<string, { label: string; className: string }> = {
    bezahlt: { label: 'Bezahlt', className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    ausstehend: { label: 'Ausstehend', className: 'bg-amber-100 text-amber-700 border-amber-200' },
    teilweise_bezahlt: { label: 'Teilw.', className: 'bg-blue-100 text-blue-700 border-blue-200' },
    storniert: { label: 'Storniert', className: 'bg-red-100 text-red-700 border-red-200' },
  };
  const config = map[status];
  if (!config) return null;
  return (
    <span className={`text-[9px] font-semibold border rounded px-1.5 py-0.5 shrink-0 ${config.className}`}>
      {config.label}
    </span>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <Skeleton className="h-96 rounded-2xl" />
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <AlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">{error.message}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>Erneut versuchen</Button>
    </div>
  );
}
