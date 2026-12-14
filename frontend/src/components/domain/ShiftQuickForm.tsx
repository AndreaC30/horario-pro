import { FormEvent, useEffect, useMemo, useState } from "react";

import { useOnlineStatus } from "../../hooks/useOnlineStatus";
import { getLastShift } from "../../services/shiftService";
import type { Client, ShiftInput } from "../../types/api";
import { OFFLINE_MESSAGE } from "../../utils/network";
import { previewShift, validateShiftFields } from "../../utils/shiftForm";
import { formatEstimatedPay, formatMoney } from "../../utils/money";
import {
  defaultShiftTimes,
  formatHours,
  fromDatetimeLocalValue,
  getLastClientId,
  replayLastShiftOntoToday,
  setDurationEndingNow,
  setEndToNow,
  setLastClientId,
  setStartHoursAgo,
  toDatetimeLocalValue,
} from "../../utils/time";
import { Button } from "../ui/Button";
import { Collapsible } from "../ui/Collapsible";
import { Input } from "../ui/Input";
import { Label } from "../ui/Label";
import { ClientSelect } from "./ClientSelect";

type ShiftQuickFormProps = {
  clients: Client[];
  initial?: Partial<ShiftInput> & { id?: number };
  preferredClientId?: number;
  onSubmit: (data: ShiftInput) => Promise<void>;
  onDirtyChange?: (dirty: boolean) => void;
  onRequestNewClient?: () => void;
  /** Hide repeat/time chips when editing an existing shift. */
  showQuickActions?: boolean;
};

export function ShiftQuickForm({
  clients,
  initial,
  preferredClientId,
  onSubmit,
  onDirtyChange,
  onRequestNewClient,
  showQuickActions = true,
}: ShiftQuickFormProps) {
  const defaults = defaultShiftTimes();
  const [clientId, setClientId] = useState<number | "">(
    initial?.client_id ?? getLastClientId() ?? (clients[0]?.id ?? ""),
  );
  const [startTime, setStartTime] = useState(
    initial?.start_time ? toDatetimeLocalValue(initial.start_time) : toDatetimeLocalValue(defaults.start),
  );
  const [endTime, setEndTime] = useState(
    initial?.end_time ? toDatetimeLocalValue(initial.end_time) : toDatetimeLocalValue(defaults.end),
  );
  const [breakMinutes, setBreakMinutes] = useState(String(initial?.break_minutes ?? 0));
  const initialDriving = Number(initial?.driving_extra ?? 0);
  const [drivingEnabled, setDrivingEnabled] = useState(initialDriving > 0);
  const [drivingExtra, setDrivingExtra] = useState(String(initialDriving || ""));
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState(false);
  const [repeatBusy, setRepeatBusy] = useState(false);
  const [repeatHint, setRepeatHint] = useState<string | null>(null);
  const online = useOnlineStatus();

  useEffect(() => {
    if (preferredClientId) {
      setClientId(preferredClientId);
    }
  }, [preferredClientId]);

  useEffect(() => {
    if (!initial) return;
    if (initial.client_id) setClientId(initial.client_id);
    if (initial.start_time) setStartTime(toDatetimeLocalValue(initial.start_time));
    if (initial.end_time) setEndTime(toDatetimeLocalValue(initial.end_time));
    if (initial.break_minutes !== undefined) setBreakMinutes(String(initial.break_minutes));
    if (initial.driving_extra !== undefined) {
      const d = Number(initial.driving_extra);
      setDrivingEnabled(d > 0);
      setDrivingExtra(d > 0 ? String(d) : "");
    }
    if (initial.notes !== undefined) setNotes(initial.notes ?? "");
  }, [initial]);

  const markDirty = () => onDirtyChange?.(true);

  const selectedClient = clients.find((client) => client.id === clientId);
  const breakNum = Number(breakMinutes) || 0;
  const drivingNum = drivingEnabled ? Number(drivingExtra) || 0 : 0;

  const fieldErrors = useMemo(
    () => (touched ? validateShiftFields(clientId, startTime, endTime, breakNum) : {}),
    [touched, clientId, startTime, endTime, breakNum],
  );

  const preview = useMemo(
    () => previewShift(selectedClient, startTime, endTime, breakNum, drivingNum),
    [selectedClient, startTime, endTime, breakNum, drivingNum],
  );

  const applyDuration = (hours: number) => {
    const range = setDurationEndingNow(hours);
    setStartTime(range.start);
    setEndTime(range.end);
    markDirty();
  };

  const [hasLastShift, setHasLastShift] = useState(false);
  useEffect(() => {
    if (!showQuickActions) return;
    let cancelled = false;
    getLastShift()
      .then((last) => !cancelled && setHasLastShift(Boolean(last)))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [showQuickActions]);

  const handleRepeatLast = async () => {
    setRepeatBusy(true);
    setRepeatHint(null);
    try {
      const last = await getLastShift();
      if (!last) {
        setRepeatHint("Aún no tienes jornadas para repetir.");
        return;
      }
      const times = replayLastShiftOntoToday(last.start_time, last.end_time);
      setClientId(last.client_id);
      setStartTime(times.start);
      setEndTime(times.end);
      setBreakMinutes(String(last.break_minutes ?? 0));
      const driving = Number(last.driving_extra);
      setDrivingEnabled(driving > 0);
      setDrivingExtra(driving > 0 ? String(driving) : "");
      setNotes(last.notes ?? "");
      markDirty();
      setRepeatHint(`Repetida: ${last.client.name}`);
    } catch (err) {
      setRepeatHint(err instanceof Error ? err.message : "No se pudo cargar la última jornada");
    } finally {
      setRepeatBusy(false);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setTouched(true);
    const errors = validateShiftFields(clientId, startTime, endTime, breakNum);
    if (Object.keys(errors).length > 0) {
      return;
    }
    if (!clientId) {
      return;
    }

    setSubmitError(null);
    setLoading(true);
    try {
      const payload: ShiftInput = {
        client_id: clientId,
        start_time: fromDatetimeLocalValue(startTime),
        end_time: fromDatetimeLocalValue(endTime),
        break_minutes: breakNum,
        driving_extra: drivingNum,
        notes: notes.trim() || null,
      };
      await onSubmit(payload);
      setLastClientId(clientId);
      onDirtyChange?.(false);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "No se pudo guardar la jornada");
    } finally {
      setLoading(false);
    }
  };

  const chipClass =
    "min-h-touch rounded-lg bg-[var(--bg-soft)] px-3 text-sm font-medium text-text-primary transition hover:bg-[var(--bg-surface-elevated)] disabled:opacity-50";

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      {showQuickActions && hasLastShift ? (
        <div className="space-y-2">
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            loading={repeatBusy}
            disabled={!online}
            onClick={() => void handleRepeatLast()}
          >
            Repetir última jornada
          </Button>
          {repeatHint ? <p className="text-xs text-text-secondary">{repeatHint}</p> : null}
        </div>
      ) : null}

      <ClientSelect
        clients={clients}
        value={clientId}
        onChange={(id) => {
          setClientId(id);
          markDirty();
        }}
        error={fieldErrors.client}
        onNewClient={onRequestNewClient}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <Label htmlFor="start_time">Hora inicio</Label>
          <Input
            id="start_time"
            type="datetime-local"
            value={startTime}
            onChange={(e) => {
              setStartTime(e.target.value);
              markDirty();
            }}
            required
            aria-invalid={Boolean(fieldErrors.start)}
            aria-describedby={fieldErrors.start ? "start_time_error" : undefined}
          />
          {fieldErrors.start ? (
            <p id="start_time_error" className="mt-1 text-sm text-danger">
              {fieldErrors.start}
            </p>
          ) : null}
        </div>
        <div>
          <Label htmlFor="end_time">Hora fin</Label>
          <Input
            id="end_time"
            type="datetime-local"
            value={endTime}
            onChange={(e) => {
              setEndTime(e.target.value);
              markDirty();
            }}
            required
            aria-invalid={Boolean(fieldErrors.end)}
            aria-describedby={fieldErrors.end ? "end_time_error" : undefined}
          />
          {fieldErrors.end ? (
            <p id="end_time_error" className="mt-1 text-sm text-danger">
              {fieldErrors.end}
            </p>
          ) : null}
        </div>
      </div>

      {showQuickActions ? (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={chipClass} onClick={() => applyDuration(8)}>
            8 h
          </button>
          <button type="button" className={chipClass} onClick={() => applyDuration(4)}>
            4 h
          </button>
          <button
            type="button"
            className={chipClass}
            onClick={() => {
              setEndTime(setEndToNow());
              markDirty();
            }}
          >
            Fin = ahora
          </button>
          <button
            type="button"
            className={chipClass}
            onClick={() => {
              setStartTime(setStartHoursAgo(8));
              markDirty();
            }}
          >
            Inicio = ahora − 8 h
          </button>
        </div>
      ) : null}

      {preview ? (
        <p className="rounded-xl bg-[var(--bg-soft)] px-3 py-2.5 text-sm text-text-secondary">
          {drivingEnabled ? (
            <>
              Conducción:{" "}
              <strong className="text-text-primary">
                {drivingNum > 0 ? formatMoney(drivingNum) : "indica el importe"}
              </strong>
            </>
          ) : (
            <>
              Vista previa:{" "}
              <strong className="tabular-nums text-text-primary">{formatHours(preview.hours)}</strong>
              {" · "}
              <strong className="tabular-nums text-text-primary">
                {preview.pay !== null
                  ? formatEstimatedPay(preview.pay, selectedClient?.hourly_rate)
                  : "sin tarifa"}
              </strong>
            </>
          )}
        </p>
      ) : null}

      <Collapsible label="Opciones (descanso, notas, conducción)">
        <div>
          <Label htmlFor="break_minutes">Descanso (min)</Label>
          <Input
            id="break_minutes"
            type="number"
            min={0}
            inputMode="numeric"
            value={breakMinutes}
            onChange={(e) => {
              setBreakMinutes(e.target.value);
              markDirty();
            }}
            onBlur={() => {
              if (Number(breakMinutes) < 0) {
                setBreakMinutes("0");
              }
            }}
            aria-invalid={Boolean(fieldErrors.break)}
            aria-describedby={fieldErrors.break ? "break_minutes_error" : undefined}
          />
          {fieldErrors.break ? (
            <p id="break_minutes_error" className="mt-1 text-sm text-danger">
              {fieldErrors.break}
            </p>
          ) : null}
        </div>

        <label className="flex min-h-touch cursor-pointer items-center gap-2 text-sm font-medium text-text-primary">
          <input
            type="checkbox"
            className="h-5 w-5 rounded border-border accent-primary"
            checked={drivingEnabled}
            onChange={(e) => {
              setDrivingEnabled(e.target.checked);
              if (!e.target.checked) {
                setDrivingExtra("");
              }
              markDirty();
            }}
          />
          Conducción
        </label>

        {drivingEnabled ? (
          <div>
            <Label htmlFor="driving_extra">Extra conducción (€)</Label>
            <Input
              id="driving_extra"
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              value={drivingExtra}
              onChange={(e) => {
                setDrivingExtra(e.target.value);
                markDirty();
              }}
            />
          </div>
        ) : null}

        <div>
          <Label htmlFor="notes">Notas</Label>
          <Input
            id="notes"
            value={notes}
            placeholder="Añadir nota (opcional)"
            onChange={(e) => {
              setNotes(e.target.value);
              markDirty();
            }}
          />
        </div>
      </Collapsible>

      {!online ? <p className="text-sm text-warning">{OFFLINE_MESSAGE}</p> : null}
      {submitError ? (
        <p className="text-sm text-danger" role="alert">
          {submitError}
        </p>
      ) : null}

      <Button type="submit" className="w-full" loading={loading} disabled={!online}>
        Guardar jornada
      </Button>
    </form>
  );
}
