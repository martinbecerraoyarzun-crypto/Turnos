import { useState } from 'react';
import { Search, Sun, Moon, Coffee, AlertCircle } from 'lucide-react';
import { getShiftForDate, formatDateStr } from '../utils/calendarUtils';

interface DateLookupProps {
  anchorDateStr: string;
}

export default function DateLookup({ anchorDateStr }: DateLookupProps) {
  const [selectedDateStr, setSelectedDateStr] = useState(formatDateStr(new Date()));

  const targetDate = new Date(selectedDateStr + 'T00:00:00'); // Prevent timezone shift
  const shift = getShiftForDate(targetDate, anchorDateStr);

  const getShiftIcon = (type: string) => {
    switch (type) {
      case 'dia':
        return <Sun className="w-5 h-5 text-amber-500 fill-amber-100 dark:fill-amber-950/20" />;
      case 'noche':
        return <Moon className="w-5 h-5 text-indigo-500 fill-indigo-100 dark:fill-indigo-950/20" />;
      case 'descanso':
      default:
        return <Coffee className="w-5 h-5 text-emerald-500 fill-emerald-100 dark:fill-emerald-950/20" />;
    }
  };

  const getShiftDescription = () => {
    const weekday = targetDate.toLocaleDateString('es-ES', { weekday: 'long' });
    const capitalizedWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);
    
    const calendarString = targetDate.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    if (shift.type === 'dia') {
      return (
        <span className="text-slate-600 dark:text-slate-350">
          El {capitalizedWeekday}, {calendarString} estarás de <strong className="text-amber-500 font-semibold text-base">Turno de Día (Día {shift.subIndex})</strong>. Debes trabajar en la jornada diurna.
        </span>
      );
    } else if (shift.type === 'noche') {
      return (
        <span className="text-slate-600 dark:text-slate-350">
          El {capitalizedWeekday}, {calendarString} estarás de <strong className="text-indigo-500 font-semibold text-base">Turno de Noche (Noche {shift.subIndex})</strong>. Te corresponde trabajar la jornada nocturna.
        </span>
      );
    } else {
      return (
        <span className="text-slate-600 dark:text-slate-350">
          El {capitalizedWeekday}, {calendarString} estarás de <strong className="text-emerald-500 font-semibold text-base">Descanso (Descanso {shift.subIndex})</strong>. ¡Día libre!
        </span>
      );
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 bg-amber-50 dark:bg-amber-950/40 rounded-xl text-amber-600 dark:text-amber-450 font-semibold">
          <Search className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-semibold text-slate-800 dark:text-white leading-tight">Consultar Fecha Futura</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">¿Qué turno tengo en una fecha?</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            Selecciona una fecha para consultar:
          </label>
          <input
            type="date"
            id="picker-lookup-id"
            value={selectedDateStr}
            onChange={(e) => setSelectedDateStr(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
          />
        </div>

        <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-850 bg-slate-50 dark:bg-slate-950/30">
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-lg shrink-0 ${
              shift.type === 'dia' ? 'bg-amber-500/10' :
              shift.type === 'noche' ? 'bg-indigo-500/10' : 'bg-emerald-500/10'
            }`}>
              {getShiftIcon(shift.type)}
            </div>
            <div className="flex-1 text-xs leading-relaxed space-y-1">
              <span className="font-bold block uppercase tracking-wider text-[10px] text-slate-400">
                Resultado de Búsqueda
              </span>
              <p className="text-slate-700 dark:text-slate-300">
                {getShiftDescription()}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
          <AlertCircle className="w-3 h-3 text-slate-400 shrink-0" />
          <span>Calculado automáticamente en base al ciclo de 16 días.</span>
        </div>
      </div>
    </div>
  );
}
