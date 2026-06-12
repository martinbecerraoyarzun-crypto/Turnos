import { CalendarDay, MONTHS_ES, WEEKDAYS_ES, CHILEAN_HOLIDAYS, isChileanIrrenunciable } from '../utils/calendarUtils';
import { ShiftType, DayNote } from '../types';
import { Sun, Moon, Coffee, StickyNote, HelpCircle, CalendarCheck, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';

interface MonthGridProps {
  year: number;
  monthIndex: number;
  monthDays: CalendarDay[];
  selectedDateStr: string | null;
  onSelectDay: (day: CalendarDay) => void;
  notes: DayNote[];
  holidays: string[]; // YYYY-MM-DD
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

export default function MonthGrid({
  year,
  monthIndex,
  monthDays,
  selectedDateStr,
  onSelectDay,
  notes,
  holidays,
  onPrevMonth,
  onNextMonth,
}: MonthGridProps) {

  // Finder helpers
  const getNoteForDate = (dateStr: string) => {
    return notes.find((n) => n.dateStr === dateStr);
  };

  const isHolidayDate = (dateStr: string) => {
    return holidays.includes(dateStr);
  };

  const getShiftIcon = (type: ShiftType, isCompact = false) => {
    const sizeClass = isCompact ? "w-3 h-3" : "w-4 h-4";
    switch (type) {
      case 'dia':
        return <Sun className={`${sizeClass} text-amber-500`} />;
      case 'noche':
        return <Moon className={`${sizeClass} text-indigo-500`} />;
      case 'descanso':
        return <Coffee className={`${sizeClass} text-emerald-500`} />;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-4 md:p-6">
      {/* Month Navigation Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <CalendarCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-baseline gap-2">
            <span>{MONTHS_ES[monthIndex]}</span>
            <span className="text-slate-400 dark:text-slate-500 text-sm font-medium">{year}</span>
          </h2>
        </div>
        
        <div className="flex items-center gap-1.5 no-print">
          <button
            onClick={onPrevMonth}
            id="btn-prev-month"
            className="p-2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-slate-50 dark:bg-slate-850 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            title="Mes Anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={onNextMonth}
            id="btn-next-month"
            className="p-2 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-slate-50 dark:bg-slate-850 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            title="Mes Siguiente"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Weekday labels */}
      <div className="grid grid-cols-7 gap-1 md:gap-2 mb-2 text-center">
        {WEEKDAYS_ES.map((day, idx) => (
          <div
            key={day}
            className={`text-xs font-semibold py-2 text-slate-400 dark:text-slate-500 uppercase tracking-wider ${
              idx >= 5 ? 'text-red-400 dark:text-red-500/80' : ''
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Grid of days */}
      <div className="grid grid-cols-7 gap-1 md:gap-2">
        {monthDays.map((day) => {
          const isSelected = selectedDateStr === day.dateStr;
          const noteObj = getNoteForDate(day.dateStr);
          const isHoliday = isHolidayDate(day.dateStr);
          const hasNote = !!noteObj && noteObj.text.trim().length > 0;

          // Theme values based on shift type
          let shiftBg = '';
          let textAccent = '';
          let badgeLabel = '';
          let badgeColor = '';

          if (day.shiftInfo.type === 'dia') {
            shiftBg = day.isCurrentMonth
              ? 'bg-amber-500/10 hover:bg-amber-500/15 border-amber-500/20 text-slate-800 dark:text-slate-100'
              : 'bg-amber-500/[0.03] text-slate-400 border-amber-500/10';
            textAccent = 'text-amber-500';
            badgeLabel = `Día ${day.shiftInfo.subIndex}`;
            badgeColor = 'bg-amber-500/15 text-amber-700 dark:text-amber-400';
          } else if (day.shiftInfo.type === 'noche') {
            shiftBg = day.isCurrentMonth
              ? 'bg-indigo-500/10 hover:bg-indigo-500/15 border-indigo-500/20 text-slate-800 dark:text-slate-100'
              : 'bg-indigo-500/[0.03] text-slate-400 border-indigo-500/10';
            textAccent = 'text-indigo-500';
            badgeLabel = `Noche ${day.shiftInfo.subIndex}`;
            badgeColor = 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-400';
          } else {
            shiftBg = day.isCurrentMonth
              ? 'bg-emerald-500/10 hover:bg-emerald-500/15 border-emerald-500/20 text-slate-800 dark:text-slate-100'
              : 'bg-emerald-500/[0.03] text-slate-400 border-emerald-500/10';
            textAccent = 'text-emerald-500';
            badgeLabel = `Descanso ${day.shiftInfo.subIndex}`;
            badgeColor = 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400';
          }

          const dayOfWeek = day.date.getDay(); // 0 Sunday, 6 Saturday
          const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

          const holidayName = CHILEAN_HOLIDAYS[day.dateStr];
          const isIrrenunciable = isHoliday && isChileanIrrenunciable(day.dateStr);

          // Custom styles for irrenunciable days
          const irrenunciableClasses = '';

          return (
            <button
              onClick={() => onSelectDay(day)}
              key={day.dateStr}
              id={`day-btn-${day.dateStr}`}
              title={isHoliday ? `${isIrrenunciable ? 'Feriado Irrenunciable: ' : 'Feriado: '}${holidayName || 'Feriado Oficial de Chile'}` : undefined}
              className={`relative min-h-[75px] md:min-h-[92px] p-2 rounded-xl text-left border flex flex-col justify-between transition-all duration-200 cursor-pointer ${shiftBg} ${irrenunciableClasses} ${
                isSelected
                  ? 'ring-2 ring-indigo-600 dark:ring-indigo-400 ring-offset-2 dark:ring-offset-slate-900 scale-[0.98] z-10 shadow-md'
                  : ''
              } ${day.isToday ? 'ring-2 ring-slate-800 dark:ring-slate-300' : ''}`}
            >
              {/* Header inside block: Day number, markers */}
              <div className="flex items-center justify-between w-full">
                <div className="flex items-baseline gap-1">
                  <span
                    className={`text-sm font-bold ${
                      day.isToday
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 w-6 h-6 rounded-full flex items-center justify-center -ml-0.5'
                        : isWeekend && day.isCurrentMonth
                        ? 'text-red-500 font-extrabold'
                        : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {day.dayNumber}
                  </span>
                  {isIrrenunciable && (
                    <span className="text-[7.5px] font-black uppercase text-red-600 dark:text-red-405 leading-none px-1 py-0.5 bg-red-100/80 dark:bg-red-950/60 rounded">
                      Ley
                    </span>
                  )}
                </div>

                {/* Markers: Notes & Holidays */}
                <div className="flex gap-1 items-center">
                  {isHoliday && (
                    <span 
                      className={`w-1.5 h-1.5 rounded-full ${isIrrenunciable ? 'bg-red-600 ring-2 ring-red-400/50 scale-125 animate-pulse' : 'bg-red-500'}`} 
                      title={holidayName || "Feriado / Festivo de Chile"} 
                    />
                  )}
                  {hasNote && (
                    <StickyNote 
                      className="w-3.5 h-3.5 text-blue-500 animate-pulse" 
                      title="Tiene anotaciones" 
                    />
                  )}
                </div>
              </div>

              {/* Middle/Bottom inside block: Shift label & Sub-index */}
              <div className="mt-2 space-y-1 w-full">
                {/* Visual Shift Icon & Label */}
                <div className="flex items-center justify-between gap-1 w-full flex-wrap">
                  <div className="flex items-center gap-1">
                    {getShiftIcon(day.shiftInfo.type)}
                    <span className={`text-[10px] md:text-xs font-bold capitalize ${textAccent}`}>
                      {day.shiftInfo.label}
                    </span>
                  </div>
                  {/* Removed redundant label */}
                </div>

                {/* Shift sub-index tag */}
                <div className="flex items-center justify-between">
                  <span className={`text-[9px] md:text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${badgeColor}`}>
                    {badgeLabel}
                  </span>
                  
                  {isHoliday && (
                    <span className="text-[8px] md:text-[9.5px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/30">
                      {isIrrenunciable ? 'Feriado Irre' : 'Feriado'}
                    </span>
                  )}
                </div>
              </div>

              {/* Render a tiny note preview block if exists and space allows */}
              {hasNote && (
                <div className="hidden md:block w-full mt-1 px-1 py-0.5 bg-white/55 dark:bg-slate-950/50 rounded text-[9px] text-slate-500 overflow-hidden text-ellipsis whitespace-nowrap">
                  {noteObj.text}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Extra helper message */}
      <div className="mt-4 flex items-center gap-2 p-3 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/50 dark:border-indigo-950/50 rounded-xl text-xs text-indigo-700 dark:text-indigo-400">
        <Sparkles className="w-4 h-4 shrink-0 text-indigo-500" />
        <span className="leading-normal">
          <strong>Tip:</strong> Haz clic en cualquier día para registrar una anotación personal, marcarlo como día festivo o ver detalles de tu guardia.
        </span>
      </div>
    </div>
  );
}
