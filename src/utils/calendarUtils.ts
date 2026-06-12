import { ShiftInfo, ShiftType } from '../types';

/**
 * Calculates the number of full days between two Date objects, completely safe from DST and timezones.
 */
export function getDaysBetween(d1: Date, d2: Date): number {
  const utc1 = Date.UTC(d1.getFullYear(), d1.getMonth(), d1.getDate());
  const utc2 = Date.UTC(d2.getFullYear(), d2.getMonth(), d2.getDate());
  return Math.floor((utc2 - utc1) / (1000 * 60 * 60 * 24));
}

/**
 * Normalizes a Date to a YYYY-MM-DD string
 */
export function formatDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Parses YYYY-MM-DD back into local Date midnight
 */
export function parseDateStr(str: string): Date {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * The standard Spanish months list
 */
export const MONTHS_ES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

/**
 * Standard Spanish week days abbreviation starting on Monday
 */
export const WEEKDAYS_ES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

/**
 * Gets shift details for a specific date given the anchor 10/06/2026
 */
export function getShiftForDate(date: Date, anchorDateStr = '2026-06-10'): ShiftInfo {
  // Anchor points:
  // Date of 10/06/2026 (June 10, 2026) is Day 0 of the rotation
  // Rotation details:
  // Days 0, 1, 2, 3: Noche (4 days)
  // Days 4, 5, 6, 7: Descanso (4 days)
  // Days 8, 9, 10, 11: Día (4 days)
  // Days 12, 13, 14, 15: Descanso (4 days)
  
  const anchor = parseDateStr(anchorDateStr);
  const diffDays = getDaysBetween(anchor, date);
  
  // Modulo calculation that handles negative results correctly
  let mod = diffDays % 16;
  if (mod < 0) {
    mod += 16;
  }

  // Determine actual shift
  let type: ShiftType;
  let subIndex: number;
  let label: string;
  let color: string; // Tailwind bg color
  let bgLightClass: string;
  let bgDarkClass: string;
  let borderClass: string;
  let textColorClass: string;

  if (mod >= 0 && mod < 4) {
    type = 'noche';
    subIndex = mod + 1;
    label = 'Noche';
    color = 'bg-indigo-600 hover:bg-indigo-700 text-white';
    bgLightClass = 'bg-indigo-50 hover:bg-indigo-100 border-indigo-200';
    bgDarkClass = 'bg-indigo-950/40 hover:bg-indigo-950/60 border-indigo-900/50';
    borderClass = 'border-indigo-400';
    textColorClass = 'text-indigo-600 dark:text-indigo-400';
  } else if (mod >= 4 && mod < 8) {
    type = 'descanso';
    subIndex = mod - 3;
    label = 'Descanso';
    color = 'bg-emerald-600 hover:bg-emerald-700 text-white';
    bgLightClass = 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200';
    bgDarkClass = 'bg-emerald-950/40 hover:bg-emerald-950/60 border-emerald-900/50';
    borderClass = 'border-emerald-400';
    textColorClass = 'text-emerald-600 dark:text-emerald-400';
  } else if (mod >= 8 && mod < 12) {
    type = 'dia';
    subIndex = mod - 7;
    label = 'Día';
    color = 'bg-amber-500 hover:bg-amber-600 text-slate-900';
    bgLightClass = 'bg-amber-50 hover:bg-amber-100 border-amber-200';
    bgDarkClass = 'bg-amber-950/30 hover:bg-amber-950/50 border-amber-900/40';
    borderClass = 'border-amber-400';
    textColorClass = 'text-amber-600 dark:text-amber-400';
  } else {
    type = 'descanso';
    subIndex = mod - 11;
    label = 'Descanso';
    color = 'bg-emerald-600 hover:bg-emerald-700 text-white';
    bgLightClass = 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200';
    bgDarkClass = 'bg-emerald-950/40 hover:bg-emerald-950/60 border-emerald-900/50';
    borderClass = 'border-emerald-400';
    textColorClass = 'text-emerald-600 dark:text-emerald-400';
  }

  return {
    type,
    label,
    subIndex,
    color,
    bgLightClass,
    bgDarkClass,
    borderClass,
    textColorClass
  };
}

/**
 * Return grid structures for rendering calendars
 */
export interface CalendarDay {
  date: Date;
  dateStr: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  shiftInfo: ShiftInfo;
  isToday: boolean;
}

export function getMonthDays(year: number, monthIndex: number, anchorDateStr: string): CalendarDay[] {
  // First day of target month
  const firstDay = new Date(year, monthIndex, 1);
  
  // Day of week of first day (0 = Sunday, 1 = Monday ...)
  // We want Monday (1) to be index 0:
  // (firstDay.getDay() + 6) % 7
  let startingDayOfWeek = firstDay.getDay() - 1;
  if (startingDayOfWeek < 0) {
    startingDayOfWeek = 6; // Sunday is 6
  }

  const days: CalendarDay[] = [];
  const today = new Date();
  const todayStr = formatDateStr(today);

  // Buffer days from previous month
  const prevMonth = new Date(year, monthIndex, 0);
  const prevMonthDaysCount = prevMonth.getDate();
  for (let i = startingDayOfWeek - 1; i >= 0; i--) {
    const dNum = prevMonthDaysCount - i;
    const dateObj = new Date(year, monthIndex - 1, dNum);
    const dStr = formatDateStr(dateObj);
    days.push({
      date: dateObj,
      dateStr: dStr,
      dayNumber: dNum,
      isCurrentMonth: false,
      shiftInfo: getShiftForDate(dateObj, anchorDateStr),
      isToday: dStr === todayStr
    });
  }

  // Days of current month
  const currentMonthDaysCount = new Date(year, monthIndex + 1, 0).getDate();
  for (let i = 1; i <= currentMonthDaysCount; i++) {
    const dateObj = new Date(year, monthIndex, i);
    const dStr = formatDateStr(dateObj);
    days.push({
      date: dateObj,
      dateStr: dStr,
      dayNumber: i,
      isCurrentMonth: true,
      shiftInfo: getShiftForDate(dateObj, anchorDateStr),
      isToday: dStr === todayStr
    });
  }

  // Buffer days for next month to complete standard weeks (6 rows = 42 blocks, or remaining)
  const totalDaysSoFar = days.length;
  const remainingCells = totalDaysSoFar % 7 === 0 ? 0 : 7 - (totalDaysSoFar % 7);
  // Optional: pad to 42 cells for grid uniformity across different months
  // Let's just complete the last week grid row (which is more adaptive)
  for (let i = 1; i <= remainingCells; i++) {
    const dateObj = new Date(year, monthIndex + 1, i);
    const dStr = formatDateStr(dateObj);
    days.push({
      date: dateObj,
      dateStr: dStr,
      dayNumber: i,
      isCurrentMonth: false,
      shiftInfo: getShiftForDate(dateObj, anchorDateStr),
      isToday: dStr === todayStr
    });
  }

  return days;
}

/**
 * Calculate simple metrics for a given year & month (or whole year)
 */
export function calculateShiftMetrics(days: CalendarDay[], holidaysList: string[] = []) {
  let workedDays = 0;
  let workedNights = 0;
  let restDays = 0;
  let weekendWorked = 0;
  let weekendRest = 0;
  let workedHolidays = 0;
  let restHolidays = 0;
  let workedIrrenunciables = 0;
  let restIrrenunciables = 0;

  days.forEach(day => {
    if (!day.isCurrentMonth) return; // Only count within the focus month/year scope

    const dayOfWeek = day.date.getDay(); // 0 = Sunday, 6 = Saturday
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isHoliday = holidaysList.includes(day.dateStr);
    const isIrre = isHoliday && isChileanIrrenunciable(day.dateStr);

    if (day.shiftInfo.type === 'dia') {
      workedDays++;
      if (isWeekend) weekendWorked++;
      if (isHoliday) {
        workedHolidays++;
        if (isIrre) workedIrrenunciables++;
      }
    } else if (day.shiftInfo.type === 'noche') {
      workedNights++;
      if (isWeekend) weekendWorked++;
      if (isHoliday) {
        workedHolidays++;
        if (isIrre) workedIrrenunciables++;
      }
    } else {
      restDays++;
      if (isWeekend) weekendRest++;
      if (isHoliday) {
        restHolidays++;
        if (isIrre) restIrrenunciables++;
      }
    }
  });

  return {
    workedDays,
    workedNights,
    restDays,
    totalWorked: workedDays + workedNights,
    weekendWorked,
    weekendRest,
    workedHolidays,
    restHolidays,
    workedIrrenunciables,
    restIrrenunciables,
  };
}

export function isChileanIrrenunciable(dateStr: string): boolean {
  return dateStr.endsWith('-01-01') || 
         dateStr.endsWith('-05-01') || 
         dateStr.endsWith('-09-18') || 
         dateStr.endsWith('-09-19') || 
         dateStr.endsWith('-12-25');
}

/**
 * Official national holidays of Chile for 2026, 2027, 2028, and 2029.
 * This ensures high precision and correctness for Chilean workers.
 */
export const CHILEAN_HOLIDAYS: Record<string, string> = {
  // 2026
  '2026-01-01': 'Año Nuevo',
  '2026-04-03': 'Viernes de Semana Santa',
  '2026-04-04': 'Sábado de Semana Santa',
  '2026-05-01': 'Día Internacional del Trabajo',
  '2026-05-21': 'Día de las Glorias Navales (Iquique)',
  '2026-06-21': 'Día Nacional de los Pueblos Indígenas (Solsticio)',
  '2026-06-29': 'San Pedro y San Pablo',
  '2026-07-16': 'Día de la Virgen del Carmen',
  '2026-08-15': 'Asunción de la Santísima Virgen',
  '2026-09-18': 'Día de la Primera Junta Nacional militar',
  '2026-09-19': 'Día de las Glorias del Ejército',
  '2026-10-12': 'Encuentro de Dos Mundos',
  '2026-10-31': 'Día Nacional de las Iglesias Evangélicas y Protestantes',
  '2026-11-01': 'Día de Todos los Santos',
  '2026-12-08': 'Inmaculada Concepción de la Virgen',
  '2026-12-25': 'Navidad de Nuestro Señor Jesús',

  // 2027
  '2027-01-01': 'Año Nuevo',
  '2027-03-26': 'Viernes de Semana Santa',
  '2027-03-27': 'Sábado de Semana Santa',
  '2027-05-01': 'Día Internacional del Trabajo',
  '2027-05-21': 'Día de las Glorias Navales (Iquique)',
  '2027-06-21': 'Día Nacional de los Pueblos Indígenas (Solsticio)',
  '2027-06-28': 'San Pedro y San Pablo (Feriado Movible)',
  '2027-07-16': 'Día de la Virgen del Carmen',
  '2027-08-15': 'Asunción de la Santísima Virgen',
  '2027-09-17': 'Feriado Adicional de Fiestas Patrias',
  '2027-09-18': 'Día de la Primera Junta Nacional militar',
  '2027-09-19': 'Día de las Glorias del Ejército',
  '2027-10-11': 'Encuentro de Dos Mundos (Feriado Movible)',
  '2027-10-31': 'Día Nacional de las Iglesias Evangélicas y Protestantes',
  '2027-11-01': 'Día de Todos los Santos',
  '2027-12-08': 'Inmaculada Concepción de la Virgen',
  '2027-12-25': 'Navidad de Nuestro Señor Jesús',

  // 2028 (Año bisiesto)
  '2028-01-01': 'Año Nuevo',
  '2028-04-14': 'Viernes de Semana Santa',
  '2028-04-15': 'Sábado de Semana Santa',
  '2028-05-01': 'Día Internacional del Trabajo',
  '2028-05-21': 'Día de las Glorias Navales (Iquique)',
  '2028-06-21': 'Día Nacional de los Pueblos Indígenas (Solsticio)',
  '2028-06-26': 'San Pedro y San Pablo (Feriado Movible)',
  '2028-07-16': 'Día de la Virgen del Carmen',
  '2028-08-15': 'Asunción de la Santísima Virgen',
  '2028-09-18': 'Día de la Primera Junta de Gobierno',
  '2028-09-19': 'Día de las Glorias del Ejército',
  '2028-09-20': 'Feriado Adicional Fiestas Patrias Pampilla',
  '2028-10-12': 'Encuentro de Dos Mundos',
  '2028-10-27': 'Día de las Iglesias Evangélicas (Feriado Movible)',
  '2028-11-01': 'Día de Todos los Santos',
  '2028-12-08': 'Inmaculada Concepción de la Virgen',
  '2028-12-25': 'Navidad de Nuestro Señor Jesús',

  // 2029
  '2029-01-01': 'Año Nuevo',
  '2029-03-30': 'Viernes de Semana Santa',
  '2029-03-31': 'Sábado de Semana Santa',
  '2029-05-01': 'Día Internacional del Trabajo',
  '2029-05-21': 'Día de las Glorias Navales (Iquique)',
  '2029-06-21': 'Día Nacional de los Pueblos Indígenas (Solsticio)',
  '2029-07-02': 'San Pedro y San Pablo (Feriado Movible)',
  '2029-07-16': 'Día de la Virgen del Carmen',
  '2029-08-15': 'Asunción de la Santísima Virgen',
  '2029-09-17': 'Feriado Adicional Fiestas Patrias',
  '2029-09-18': 'Día de la Primera Junta de Gobierno',
  '2029-09-19': 'Día de las Glorias del Ejército',
  '2029-10-12': 'Encuentro de Dos Mundos',
  '2029-10-31': 'Día de las Iglesias Evangélicas',
  '2029-11-01': 'Día de Todos los Santos',
  '2029-12-08': 'Inmaculada Concepción de la Virgen',
  '2029-12-25': 'Navidad de Nuestro Señor Jesús',
};
