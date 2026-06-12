import { getMonthDays, MONTHS_ES, WEEKDAYS_ES, CHILEAN_HOLIDAYS, isChileanIrrenunciable } from '../utils/calendarUtils';
import { ShiftType } from '../types';
import { Calendar, ChevronRight, ArrowRight, Eye } from 'lucide-react';

interface YearGridProps {
  year: number;
  anchorDateStr: string;
  onSelectMonth: (index: number) => void;
  notes: { dateStr: string; text: string }[];
  holidays: string[];
}

export default function YearGrid({
  year,
  anchorDateStr,
  onSelectMonth,
  notes,
  holidays
}: YearGridProps) {
  
  // Quick weekday labels for very narrow columns starting on Monday
  const MINI_WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

  const getShiftColorClass = (type: ShiftType) => {
    switch (type) {
      case 'dia':
        return 'bg-amber-450 dark:bg-amber-500/80 hover:scale-105';
      case 'noche':
        return 'bg-indigo-500 dark:bg-indigo-600/80 hover:scale-105';
      case 'descanso':
      default:
        return 'bg-emerald-500 dark:bg-emerald-600/80 hover:scale-105';
    }
  };

  const getShiftTextColor = (type: ShiftType) => {
    switch (type) {
      case 'dia':
        return 'text-amber-950 font-bold';
      case 'noche':
        return 'text-indigo-50 font-bold';
      case 'descanso':
      default:
        return 'text-emerald-50 font-bold';
    }
  };

  return (
    <div className="space-y-6">
      {/* Year Banner indicator */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5 justify-center sm:justify-start">
            <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 text-[10px] font-bold rounded uppercase tracking-wider">
              Vista Anual Completa
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-center sm:text-left">Calendario Rotativo de Turnos {year}</h2>
          <p className="text-xs text-slate-300/80 text-center sm:text-left mt-1">
            Visualiza tu rotación completa de 16 días (4 Día, 4 Descanso, 4 Noche, 4 Descanso) para todo el año {year}
          </p>
        </div>
        
        <div className="flex items-center gap-4 bg-slate-850/60 p-3 rounded-xl border border-slate-800 shrink-0">
          <div className="flex flex-col items-center">
            <span className="w-4 h-4 rounded bg-amber-500 block mb-1"></span>
            <span className="text-[10px] text-slate-300 font-medium">4 Día</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="w-4 h-4 rounded bg-indigo-500 block mb-1"></span>
            <span className="text-[10px] text-slate-300 font-medium">4 Noche</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="w-4 h-4 rounded bg-emerald-500 block mb-1"></span>
            <span className="text-[10px] text-slate-300 font-medium">4 Descanso</span>
          </div>
        </div>
      </div>

      {/* Grid of 12 Months */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {MONTHS_ES.map((monthName, monthIdx) => {
          const days = getMonthDays(year, monthIdx, anchorDateStr);
          const hasNotesInMonth = days.some(d => d.isCurrentMonth && notes.some(n => n.dateStr === d.dateStr && n.text.trim()));

          return (
            <div
              key={monthName}
              id={`mini-month-${monthIdx}`}
              onClick={() => onSelectMonth(monthIdx)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-xs hover:shadow-md hover:border-slate-350 dark:hover:border-slate-700 transition-all duration-200 cursor-pointer flex flex-col group relative"
            >
              {/* Mini Month Title */}
              <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-sm font-bold text-slate-800 dark:text-white capitalize group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {monthName}
                </span>
                
                <div className="flex items-center gap-1">
                  {hasNotesInMonth && (
                    <span 
                      className="w-1.5 h-1.5 rounded-full bg-blue-500" 
                      title="Tiene anotaciones anotadas"
                    />
                  )}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity text-indigo-500 dark:text-indigo-400">
                    <Eye className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>

              {/* Tiny weekdays */}
              <div className="grid grid-cols-7 gap-1 text-center mb-1">
                {MINI_WEEKDAYS.map((day, idx) => (
                  <span
                    key={idx}
                    className={`text-[9px] font-bold text-slate-400 dark:text-slate-600 uppercase ${
                      idx >= 5 ? 'text-red-300 dark:text-red-950' : ''
                    }`}
                  >
                    {day}
                  </span>
                ))}
              </div>

              {/* Tiny Days Grid */}
              <div className="grid grid-cols-7 gap-1">
                {days.map((day) => {
                  const isNote = notes.some(n => n.dateStr === day.dateStr && n.text.trim());
                  const isFest = holidays.includes(day.dateStr);
                  const isIrre = isFest && isChileanIrrenunciable(day.dateStr);
                  const holidayName = CHILEAN_HOLIDAYS[day.dateStr];
                  const titleStr = isFest 
                    ? `${day.dateStr}: ${day.shiftInfo.label} (${isIrre ? 'Feriado Irrenunciable' : 'Feriado'}: ${holidayName || 'Feriado Oficial de Chile'})`
                    : `${day.dateStr}: ${day.shiftInfo.label} (${day.isCurrentMonth ? 'Este mes' : 'Mes continuo'})`;

                  return (
                    <div
                      key={day.dateStr}
                      title={titleStr}
                      className={`relative aspect-square text-center flex flex-col items-center justify-center rounded-sm text-[10px] transition-all ${
                        day.isCurrentMonth
                          ? `${getShiftColorClass(day.shiftInfo.type)} ${getShiftTextColor(day.shiftInfo.type)}`
                          : 'bg-slate-50 dark:bg-slate-950 text-slate-350 dark:text-slate-700 pointer-events-none'
                      } ${day.isToday ? 'outline-1 outline-black dark:outline-white scale-110 z-1 font-extrabold' : ''} ${
                        isIrre && day.isCurrentMonth ? 'ring-2 ring-red-500/90 dark:ring-red-500 scale-105 shadow-xs z-1 font-bold' : ''
                      }`}
                    >
                      {day.dayNumber}
                      
                      {/* Red line underneath if there is notes or holiday */}
                      {day.isCurrentMonth && (isNote || isFest) && (
                        <span className={`absolute bottom-0 w-1.5 h-1.5 rounded-full ${isIrre ? 'bg-red-600 w-1.5 h-1.5 ring-1 ring-red-300 animate-pulse' : isFest ? 'bg-red-500' : 'bg-blue-600'}`}></span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Quick Jump overlay for hover */}
              <div className="mt-2 text-center text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                <span>Ampliar Mes</span>
                <ArrowRight className="w-3 h-3" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
