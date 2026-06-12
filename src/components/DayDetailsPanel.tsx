import { DayNote, ShiftType } from '../types';
import { CalendarDay, CHILEAN_HOLIDAYS, isChileanIrrenunciable } from '../utils/calendarUtils';
import { Sparkles, StickyNote, Calendar, Coffee, Sun, Moon, Trash2, Check, AlertCircle, Bookmark, ShieldAlert } from 'lucide-react';
import React, { useState, useEffect } from 'react';

interface DayDetailsPanelProps {
  selectedDay: CalendarDay;
  notes: DayNote[];
  holidays: string[];
  onSaveNote: (dateStr: string, text: string) => void;
  onDeleteNote: (dateStr: string) => void;
  onToggleHoliday: (dateStr: string) => void;
}

export default function DayDetailsPanel({
  selectedDay,
  notes,
  holidays,
  onSaveNote,
  onDeleteNote,
  onToggleHoliday,
}: DayDetailsPanelProps) {
  const { dateStr, date, shiftInfo } = selectedDay;
  const noteObj = notes.find((n) => n.dateStr === dateStr);
  const isHoliday = holidays.includes(dateStr);

  const [textareaValue, setTextareaValue] = useState('');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState(false);

  // Sync state with selected day
  useEffect(() => {
    setTextareaValue(noteObj ? noteObj.text : '');
    setSaveSuccessMsg(false);
  }, [selectedDay, noteObj]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveNote(dateStr, textareaValue);
    setSaveSuccessMsg(true);
    setTimeout(() => setSaveSuccessMsg(false), 2500);
  };

  const handleDelete = () => {
    onDeleteNote(dateStr);
    setTextareaValue('');
  };

  const getShiftDetailedDescription = (type: ShiftType) => {
    switch (type) {
      case 'dia':
        return 'Tienes asignado Turno de Día. Deberás presentarte en tu jornada laboral diurna estándar.';
      case 'noche':
        return 'Tienes asignado Turno de Noche. Deberás presentarte en la jornada laboral nocturna.';
      case 'descanso':
      default:
        return '¡Es tu Día Libre! No trabajas ni de día ni de noche. Disfruta y descansa.';
    }
  };

  const getHolidayClashMessage = () => {
    if (!isHoliday) return null;
    const holidayName = CHILEAN_HOLIDAYS[dateStr];
    const displayHolidayStr = holidayName ? ` (${holidayName})` : '';
    const isIrre = isChileanIrrenunciable(dateStr);
    const labelSufijo = isIrre ? ' (Feriado Irrenunciable)' : '';

    if (shiftInfo.type === 'descanso') {
      return (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 rounded-xl text-xs text-emerald-700 dark:text-emerald-400">
          <div className="flex gap-1.5 items-center font-bold mb-0.5">
            <Check className="w-4 h-4 shrink-0 text-emerald-500" />
            <span>Coincide con Descanso{labelSufijo}</span>
          </div>
          <p>Este día es feriado oficial<strong>{displayHolidayStr}</strong> y coincide con tu descanso o libre de guardia.</p>
        </div>
      );
    } else {
      return (
        <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 rounded-xl text-xs text-amber-700 dark:text-amber-450">
          <div className="flex gap-1.5 items-center font-bold mb-0.5">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-500" />
            <span>Turno en Día Feriado{labelSufijo}</span>
          </div>
          <p>Este día es feriado oficial<strong>{displayHolidayStr}</strong> pero te corresponde turno de <strong>{shiftInfo.label}</strong>.</p>
        </div>
      );
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-5">
      {/* Date Header */}
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
          <Calendar className="w-4 h-4" />
          <span className="text-xs font-bold tracking-widest uppercase">Detalles del Día</span>
        </div>
        <h3 className="text-lg font-bold text-slate-800 dark:text-white capitalize">
          {date.toLocaleDateString('es-ES', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </h3>
        <p className="text-xs text-slate-400">ID del Registro: {dateStr}</p>
      </div>

      {/* Shift status card banner */}
      <div className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${
        shiftInfo.type === 'dia' ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-200/50' :
        shiftInfo.type === 'noche' ? 'bg-indigo-50/60 dark:bg-indigo-950/20 border-indigo-200/50' :
        'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200/50'
      }`}>
        <div className="space-y-1 select-none">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Estado Programado</span>
          <div className="flex items-center gap-1.5">
            <span className={`text-base font-bold ${shiftInfo.textColorClass}`}>
              {shiftInfo.label} (Día {shiftInfo.subIndex})
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">
            {getShiftDetailedDescription(shiftInfo.type)}
          </p>
        </div>

        <div className={`p-3 rounded-lg ${
          shiftInfo.type === 'dia' ? 'bg-amber-200/30' :
          shiftInfo.type === 'noche' ? 'bg-indigo-200/30' : 'bg-emerald-200/30'
        }`}>
          {shiftInfo.type === 'dia' && <Sun className="w-6 h-6 text-amber-500 fill-amber-300/25" />}
          {shiftInfo.type === 'noche' && <Moon className="w-6 h-6 text-indigo-500 fill-indigo-300/25" />}
          {shiftInfo.type === 'descanso' && <Coffee className="w-6 h-6 text-emerald-600 fill-emerald-300/25" />}
        </div>
      </div>

      {/* Holiday Clash warnings */}
      {getHolidayClashMessage()}

      {/* Holiday Toggler */}
      <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-850/60 rounded-xl">
        <div className="flex items-center gap-2">
          <Bookmark className={`w-4.5 h-4.5 ${isHoliday ? 'text-red-500 fill-red-400/20' : 'text-slate-400'}`} />
          <div className="text-left font-sans space-y-0.5">
            <span className="text-xs font-semibold text-slate-800 dark:text-white flex items-center gap-1.5 flex-wrap">
              Día Feriado de Chile {isHoliday && CHILEAN_HOLIDAYS[dateStr] ? `[${CHILEAN_HOLIDAYS[dateStr]}]` : ''}
              {isChileanIrrenunciable(dateStr) && (
                <span className="px-1.5 py-0.5 text-[8.5px] font-black text-rose-50 hover:bg-rose-600 bg-red-600 rounded uppercase tracking-wider animate-pulse shadow-2xs">
                  Irrenunciable
                </span>
              )}
            </span>
            <span className="text-[10px] text-slate-400 block">Marca o desmarca festivos para simular su pago extra</span>
          </div>
        </div>
        <button
          onClick={() => onToggleHoliday(dateStr)}
          id={`toggle-holiday-btn-${dateStr}`}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
            isHoliday
              ? 'bg-red-50 hover:bg-red-100 dark:bg-red-950/30 dark:hover:bg-red-950/45 text-red-600 dark:text-red-400 border-red-200 dark:border-red-950'
              : 'bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-850 text-slate-600 dark:text-slate-350 border-slate-200 dark:border-slate-800'
          }`}
        >
          {isHoliday ? 'Quitar Feriado' : 'Marcar Feriado'}
        </button>
      </div>

      {/* Personal Notes Form */}
      <div className="space-y-2 border-t border-slate-100 dark:border-slate-800/60 pt-4">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <StickyNote className="w-4 h-4 text-indigo-500" />
            <span>Anotaciones Personales:</span>
          </div>
          {noteObj && (
            <button
              type="button"
              id="btn-delete-note"
              onClick={handleDelete}
              className="text-[10px] text-red-600 hover:text-red-700 dark:text-red-450 dark:hover:text-red-300 font-medium flex items-center gap-1 hover:underline cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Eliminar
            </button>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          <textarea
            value={textareaValue}
            onChange={(e) => setTextareaValue(e.target.value)}
            id="note-textarea-input"
            placeholder="Escribe notas aquí (p. ej. 'Médico las 15:00', 'Turno Extra', 'Cumpleaños de Mamá')"
            className="w-full h-24 p-3 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white resize-none"
          />

          <div className="flex items-center justify-between gap-2">
            {saveSuccessMsg ? (
              <span className="text-[11px] text-emerald-600 dark:text-emerald-450 font-bold flex items-center gap-1 animate-fade-in">
                <Check className="w-3.5 h-3.5" /> ¡Guardado con éxito!
              </span>
            ) : (
              <span className="text-[10px] text-slate-400">Presiona 'Guardar' para registrar en memoria</span>
            )}

            <button
              type="submit"
              id="btn-submit-note"
              disabled={!textareaValue.trim() && !noteObj}
              className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 rounded-xl transition-all shadow-xs cursor-pointer"
            >
              Guardar Nota
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
