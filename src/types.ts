/**
 * Types for the Shift Calendar App
 */

export type ShiftType = 'dia' | 'noche' | 'descanso';

export interface ShiftInfo {
  type: ShiftType;
  label: string; // 'Día', 'Noche', 'Descanso'
  subIndex: number; // 1 to 4
  color: string; // CSS color class
  bgLightClass: string;
  bgDarkClass: string;
  borderClass: string;
  textColorClass: string;
}

export interface DayNote {
  dateStr: string; // YYYY-MM-DD
  text: string;
  isHoliday?: boolean;
}

export interface ShiftCycleConfig {
  anchorDateStr: string; // YYYY-MM-DD
  // A cycle of 16 days: Noche (4 days), Descanso (4 days), Día (4 days), Descanso (4 days)
  // Let's support customization if they want, but use the requested 16-day cycle as default
  sequence: ShiftType[];
}
