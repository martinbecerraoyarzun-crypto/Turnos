import { useState } from 'react';
import { Sun, Moon, Coffee, CalendarCheck, Clock, ShieldAlert, Coins, Info } from 'lucide-react';

interface StatsPanelProps {
  metrics: {
    workedDays: number;
    workedNights: number;
    restDays: number;
    totalWorked: number;
    weekendWorked: number;
    weekendRest: number;
    workedHolidays?: number;
    restHolidays?: number;
    workedIrrenunciables?: number;
    restIrrenunciables?: number;
  };
  scopeLabel: string;
}

export default function StatsPanel({ metrics, scopeLabel }: StatsPanelProps) {
  const [hoursPerShift, setHoursPerShift] = useState(12); // Standard shift in mining/energy/healthcare is 12 hours
  const [dailyWage, setDailyWage] = useState<number>(60000); // Standard base pay per shift in CLP
  const [surchargePercent, setSurchargePercent] = useState<number>(50); // Legal standard is 50% or 100% depending on union agreement

  const totalHours = metrics.totalWorked * hoursPerShift;
  const dayShiftHours = metrics.workedDays * hoursPerShift;
  const nightShiftHours = metrics.workedNights * hoursPerShift;

  const totalWeekendDays = metrics.weekendWorked + metrics.weekendRest;
  const weekendRestPercentage = totalWeekendDays > 0 
    ? Math.round((metrics.weekendRest / totalWeekendDays) * 100) 
    : 100;

  // Holiday numbers
  const wHolidays = metrics.workedHolidays || 0;
  const rHolidays = metrics.restHolidays || 0;
  const totalHolidaysInPeriod = wHolidays + rHolidays;

  const estimatedExtraPay = wHolidays * dailyWage * (surchargePercent / 100);

  const formatCLP = (amount: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-5">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-widest text-indigo-600 dark:text-indigo-400 uppercase">
            Estadísticas de Jornada
          </span>
          <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 dark:bg-slate-850 rounded-full text-slate-600 dark:text-slate-300">
            {scopeLabel}
          </span>
        </div>
        <h3 className="text-lg font-bold text-slate-800 dark:text-white mt-0.5">Resumen de Carga Laboral</h3>
        <p className="text-xs text-slate-450">Análisis detallado de días trabajados, descansos y horas acumuladas</p>
      </div>

      {/* Grid of basic stats */}
      <div className="grid grid-cols-3 gap-3">
        {/* Day shifts card */}
        <div className="bg-amber-500/5 border border-amber-500/10 dark:border-amber-500/5 rounded-xl p-3 text-center">
          <div className="mx-auto w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center mb-1.5">
            <Sun className="w-4 h-4 text-amber-500" />
          </div>
          <span className="block text-xs text-slate-500 dark:text-slate-400 font-medium">Días de Día</span>
          <strong className="block text-xl font-bold text-amber-600 dark:text-amber-400 mt-0.5">
            {metrics.workedDays} <span className="text-xs font-normal text-slate-400">d</span>
          </strong>
        </div>

        {/* Night shifts card */}
        <div className="bg-indigo-500/5 border border-indigo-500/10 dark:border-indigo-500/5 rounded-xl p-3 text-center">
          <div className="mx-auto w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center mb-1.5">
            <Moon className="w-4 h-4 text-indigo-500" />
          </div>
          <span className="block text-xs text-slate-500 dark:text-slate-400 font-medium">Días de Noche</span>
          <strong className="block text-xl font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
            {metrics.workedNights} <span className="text-xs font-normal text-slate-400">d</span>
          </strong>
        </div>

        {/* Rest days card */}
        <div className="bg-emerald-500/5 border border-emerald-500/10 dark:border-emerald-500/5 rounded-xl p-3 text-center">
          <div className="mx-auto w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-1.5">
            <Coffee className="w-4 h-4 text-emerald-500" />
          </div>
          <span className="block text-xs text-slate-500 dark:text-slate-400 font-medium">Descansos</span>
          <strong className="block text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
            {metrics.restDays} <span className="text-xs font-normal text-slate-400">d</span>
          </strong>
        </div>
      </div>

      {/* Hourly Calculator */}
      <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-850/60 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-350">
            <Clock className="w-4 h-4 text-indigo-500" />
            <span>Simulación de Horas de Trabajo</span>
          </div>
          <select
            id="hours-per-shift-select"
            value={hoursPerShift}
            onChange={(e) => setHoursPerShift(Number(e.target.value))}
            className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
          >
            <option value={8}>8h por Turno</option>
            <option value={10}>10h por Turno</option>
            <option value={12}>12h por Turno</option>
          </select>
        </div>

        <div className="space-y-2.5">
          <div>
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span>Total horas trabajadas</span>
              <span className="font-semibold text-slate-800 dark:text-white">{totalHours} horas</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${metrics.totalWorked > 0 ? (metrics.totalWorked / (metrics.totalWorked + metrics.restDays)) * 100 : 0}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 mt-1">
              <span>Jornada: {metrics.totalWorked} turnos</span>
              <span>Descanso: {metrics.restDays} días</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] pt-1.5 border-t border-slate-200/50 dark:border-slate-800/40">
            <div>
              <span className="text-slate-450 block">Horas de Día:</span>
              <span className="font-semibold text-amber-600 dark:text-amber-450">{dayShiftHours} hrs</span>
            </div>
            <div>
              <span className="text-slate-450 block">Horas de Noche:</span>
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">{nightShiftHours} hrs</span>
            </div>
          </div>
        </div>
      </div>

      {/* CHILEAN HOLIDAYS EXTRA PAY CALCULATOR */}
      <div className="p-4 bg-gradient-to-br from-indigo-50/50 to-indigo-50/30 dark:from-indigo-950/20 dark:to-indigo-950/10 border border-indigo-100/60 dark:border-indigo-900/40 rounded-xl space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-400">
            <Coins className="w-4 h-4 text-indigo-500" />
            <span>Recargos por Feriados Trabajados</span>
          </div>
          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded uppercase font-sans">
            Chile
          </span>
        </div>

        {/* Holiday stats summary */}
        <div className="grid grid-cols-3 gap-2 text-center py-1 font-sans">
          <div className="bg-white/80 dark:bg-slate-900/60 p-2 rounded-lg border border-slate-100 dark:border-slate-800/30 shadow-2xs">
            <span className="block text-[9px] font-semibold text-slate-400 uppercase">Totales</span>
            <span className="text-sm font-bold text-slate-750 dark:text-slate-300">{totalHolidaysInPeriod}</span>
          </div>
          <div className="bg-red-500/[0.04] p-2 rounded-lg border border-red-500/10 shadow-2xs">
            <span className="block text-[9px] font-bold text-red-500/80 uppercase">Trabajados</span>
            <span className="text-sm font-bold text-red-650 dark:text-red-400">{wHolidays}</span>
          </div>
          <div className="bg-emerald-500/[0.04] p-2 rounded-lg border border-emerald-500/10 shadow-2xs">
            <span className="block text-[9px] font-bold text-emerald-500/80 uppercase">Libres</span>
            <span className="text-sm font-bold text-emerald-650 dark:text-emerald-450">{rHolidays}</span>
          </div>
        </div>

        {/* Irrenunciables highlight */}
        {(metrics.workedIrrenunciables !== undefined || metrics.restIrrenunciables !== undefined) && (
          <div className="text-[10px] bg-red-100/50 dark:bg-red-950/20 border border-red-200/40 dark:border-red-900/30 rounded-lg p-2 flex items-center justify-between font-sans">
            <span className="text-red-800 dark:text-red-300 font-bold flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-red-500 animate-pulse" />
              <span>Feriados Irrenunciables:</span>
            </span>
            <span className="font-extrabold text-red-700 dark:text-red-400 text-[10.5px]">
              {metrics.workedIrrenunciables || 0} Trabajados / {metrics.restIrrenunciables || 0} Libres
            </span>
          </div>
        )}

        {/* Inputs */}
        <div className="space-y-2 border-t border-indigo-100/40 dark:border-indigo-900/30 pt-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[9px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Sueldo Neto por Turno ($):
              </label>
              <input
                type="number"
                id="daily-wage-input"
                value={dailyWage}
                onChange={(e) => setDailyWage(Math.max(0, Number(e.target.value)))}
                className="w-full px-2.5 py-1 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-850 dark:text-slate-250 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="60000"
              />
            </div>
            <div>
              <label className="block text-[9px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                % de Recargo Extra:
              </label>
              <select
                id="surcharge-percent-select"
                value={surchargePercent}
                onChange={(e) => setSurchargePercent(Number(e.target.value))}
                className="w-full px-2 py-1 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-350 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer font-medium"
              >
                <option value={50}>+50% (Mín. Legal)</option>
                <option value={100}>+100% (Festivo Completo)</option>
                <option value={150}>+150% (Convenio Minero)</option>
                <option value={200}>+200% (Doble Recargo)</option>
              </select>
            </div>
          </div>

          {/* Results display */}
          <div className="p-3 bg-indigo-600 text-white rounded-lg space-y-1 mt-2 shadow-xs font-sans">
            <span className="block text-[9px] text-indigo-200 font-bold uppercase tracking-wider">
              Estimación de Pago Adicional
            </span>
            <div className="flex items-baseline justify-between">
              <span className="text-lg font-bold">
                {formatCLP(estimatedExtraPay)}
              </span>
              {wHolidays > 0 && (
                <span className="text-[10px] text-emerald-300 font-bold bg-emerald-950/40 px-1.5 py-0.5 rounded">
                  +{wHolidays} turnos pagados
                </span>
              )}
            </div>
            <p className="text-[9px] text-indigo-100 leading-normal pt-1.5 border-t border-indigo-500/50">
              {wHolidays > 0 
                ? `Cálculo: ${wHolidays} turnos × ${formatCLP(dailyWage)} × recargo del ${surchargePercent}%.`
                : 'No tienes turnos programados en días feriados oficiales de Chile para este periodo.'
              }
            </p>
          </div>
        </div>

        <div className="flex gap-1.5 items-start text-[9px] text-slate-450 leading-relaxed font-sans">
          <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
          <span>
            Según el Art. 38 del Código del Trabajo en Chile, los turnos en días domingo y festivos se compensan con tiempo de descanso o con un recargo del 50% como mínimo sobre el valor de la hora ordinaria si corresponde a sobretiempo o si excede la jornada establecida.
          </span>
        </div>
      </div>

      {/* Weekend statistics */}
      <div className="p-3.5 bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850/50 rounded-xl">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Fines de Semana Libres
          </span>
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-450 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded">
            {weekendRestPercentage}% Libres
          </span>
        </div>
        <p className="text-[11px] text-slate-455 leading-normal mb-2">
          De los fines de semana (Sáb/Dom) correspondientes al periodo, tienes descansos programados.
        </p>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 p-0.5"></div>
            <span className="text-slate-600 dark:text-slate-400">Sáb/Dom libres: <strong>{metrics.weekendRest} d</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-slate-400"></div>
            <span className="text-slate-600 dark:text-slate-400">Sáb/Dom de turno: <strong>{metrics.weekendWorked} d</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
}
