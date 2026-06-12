import React, { useState } from 'react';
import { CalendarRange, RotateCcw, AlertTriangle, CalendarCheck } from 'lucide-react';

interface AnchorConfigProps {
  anchorDateStr: string;
  onAnchorChange: (newAnchor: string) => void;
}

export default function AnchorConfig({ anchorDateStr, onAnchorChange }: AnchorConfigProps) {
  const [inputValue, setInputValue] = useState(anchorDateStr);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue) {
      setErrorMsg('Por favor selecciona una fecha válida.');
      return;
    }
    setErrorMsg('');
    onAnchorChange(inputValue);
  };

  const handleReset = () => {
    setInputValue('2026-06-10');
    onAnchorChange('2026-06-10');
    setErrorMsg('');
  };

  // Convert "2026-06-10" to readably formatted Spanish date "10 de Junio, 2026"
  const getFormattedAnchorStr = (dateStr: string) => {
    try {
      const [y, m, d] = dateStr.split('-').map(Number);
      const date = new Date(y, m - 1, d);
      return date.toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl text-indigo-600 dark:text-indigo-400">
          <CalendarRange className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-semibold text-slate-800 dark:text-white leading-tight">Configurar Fecha de Inicio</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Punto de partida de tu rotación</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Día 1 de tu turno de NOCHE:
          </label>
          <div className="flex gap-2">
            <input
              type="date"
              id="anchor-picker-id"
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setErrorMsg('');
              }}
              className="px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 flex-1 cursor-pointer"
            />
            {inputValue !== anchorDateStr && (
              <button
                type="submit"
                id="btn-save-anchor"
                className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm transition-all cursor-pointer"
              >
                Aplicar
              </button>
            )}
          </div>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 rounded-xl text-xs text-red-600 dark:text-red-400 animate-fade-in">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="bg-slate-50 dark:bg-slate-950/40 rounded-xl p-3 text-xs text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-850/50 space-y-1">
          <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-350 font-medium">
            <CalendarCheck className="w-3.5 h-3.5 text-indigo-500" />
            <span>Configuración Activa:</span>
          </div>
          <p className="pl-5 text-indigo-600 dark:text-indigo-400 font-semibold text-[13px]">
            {getFormattedAnchorStr(anchorDateStr)}
          </p>
          <p className="pl-5 text-[11px] leading-normal text-slate-400">
            A partir de este día el ciclo es: 4 Noches ➔ 4 Descansos ➔ 4 Días ➔ 4 Descansos.
          </p>
        </div>

        {anchorDateStr !== '2026-06-10' && (
          <button
            type="button"
            id="btn-reset-anchor"
            onClick={handleReset}
            className="flex items-center justify-center gap-1.5 w-full py-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-450 dark:hover:text-white transition-colors border border-dashed border-slate-250 dark:border-slate-800 rounded-xl cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restablecer al 10/06/2026 original
          </button>
        )}
      </form>
    </div>
  );
}
