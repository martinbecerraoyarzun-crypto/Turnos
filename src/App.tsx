import React, { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import {
  getMonthDays,
  calculateShiftMetrics,
  formatDateStr,
  MONTHS_ES,
  WEEKDAYS_ES,
  parseDateStr,
  CHILEAN_HOLIDAYS,
} from './utils/calendarUtils';
import { DayNote, ShiftInfo, ShiftType } from './types';
import MonthGrid from './components/MonthGrid';
import YearGrid from './components/YearGrid';
import StatsPanel from './components/StatsPanel';
import DayDetailsPanel from './components/DayDetailsPanel';
import AnchorConfig from './components/AnchorConfig';
import DateLookup from './components/DateLookup';
import { saveCalendarToCloud, fetchCalendarFromCloud } from './utils/firebaseHelpers';
import {
  Calendar,
  CalendarDays,
  Printer,
  Download,
  Upload,
  RefreshCw,
  Sun,
  Moon,
  Coffee,
  Info,
  CalendarCheck,
  LifeBuoy,
  Siren,
  Flame,
  Copy,
  Check,
  X,
  Share2,
  Cloud,
  Link
} from 'lucide-react';

export default function App() {
  // --- States ---
  const [anchorDateStr, setAnchorDateStr] = useState<string>(() => {
    return localStorage.getItem('shift_anchor_date') || '2026-06-10';
  });

  const [year, setYear] = useState<number>(2026);
  const [monthIndex, setMonthIndex] = useState<number>(5); // June (0-indexed 5)

  // Selected Day for Notes Editor (Default to today or June 12, 2026)
  const [selectedDayDateStr, setSelectedDayDateStr] = useState<string>(() => {
    return formatDateStr(new Date(2026, 5, 12));
  });

  const [viewMode, setViewMode] = useState<'month' | 'year'>('month');

  // Notes
  const [notes, setNotes] = useState<DayNote[]>(() => {
    const saved = localStorage.getItem('shift_calendar_notes');
    return saved ? JSON.parse(saved) : [];
  });

  // Holidays
  const [holidays, setHolidays] = useState<string[]>(() => {
    const saved = localStorage.getItem('shift_calendar_holidays');
    const defaultHolidays = Object.keys(CHILEAN_HOLIDAYS);
    if (saved) {
      const parsed = JSON.parse(saved) as string[];
      // Merge saved with default keys to ensure new preloaded holidays are always marked
      return Array.from(new Set([...parsed, ...defaultHolidays]));
    }
    return defaultHolidays;
  });

  const [showCodeSync, setShowCodeSync] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [inputSyncCode, setInputSyncCode] = useState('');
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [isGeneratingImg, setIsGeneratingImg] = useState(false);
  const [isSavingToCloud, setIsSavingToCloud] = useState(false);
  const [sharedUrl, setSharedUrl] = useState<string | null>(null);
  const [isLoadingFromCloud, setIsLoadingFromCloud] = useState(false);
  const [copiedSharedUrl, setCopiedSharedUrl] = useState(false);

  // --- Effects for local storage persistence ---
  useEffect(() => {
    localStorage.setItem('shift_anchor_date', anchorDateStr);
  }, [anchorDateStr]);

  useEffect(() => {
    localStorage.setItem('shift_calendar_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('shift_calendar_holidays', JSON.stringify(holidays));
  }, [holidays]);

  // --- Effect to load calendar from Google Cloud on startup if requested ---
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shareId = params.get('share') || params.get('id');
    if (shareId) {
      const loadFromCloud = async () => {
        setIsLoadingFromCloud(true);
        try {
          const cloudData = await fetchCalendarFromCloud(shareId);
          if (cloudData) {
            setAnchorDateStr(cloudData.anchorDateStr);
            setNotes(cloudData.notes || []);
            setHolidays(cloudData.holidays || []);
          } else {
            alert('El link ingresado no existe o ha expirado. Por favor pídele al remitente un nuevo link.');
          }
        } catch (error) {
          console.error('[Firebase Load Error]:', error);
          alert('No pudimos conectar con los servidores de Google Cloud.');
        } finally {
          setIsLoadingFromCloud(false);
          // Clean search parameters to prevent reloading old content on refresh
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      };
      loadFromCloud();
    }
  }, []);

  // --- Handlers & Actions ---
  const handleSaveNote = (dateStr: string, text: string) => {
    setNotes((prev) => {
      const filtered = prev.filter((n) => n.dateStr !== dateStr);
      if (text.trim().length === 0) return filtered;
      return [...filtered, { dateStr, text }];
    });
  };

  const handleDeleteNote = (dateStr: string) => {
    setNotes((prev) => prev.filter((n) => n.dateStr !== dateStr));
  };

  const handleToggleHoliday = (dateStr: string) => {
    setHolidays((prev) => {
      if (prev.includes(dateStr)) {
        return prev.filter((h) => h !== dateStr);
      } else {
        return [...prev, dateStr];
      }
    });
  };

  const handlePrevMonth = () => {
    setMonthIndex((prev) => {
      if (prev === 0) {
        setYear((y) => y - 1);
        return 11;
      }
      return prev - 1;
    });
  };

  const handleNextMonth = () => {
    setMonthIndex((prev) => {
      if (prev === 11) {
        setYear((y) => y + 1);
        return 0;
      }
      return prev + 1;
    });
  };

  const handleSelectMiniMonth = (index: number) => {
    setMonthIndex(index);
    setViewMode('month');
  };

  // Import/Export / Reset Database Handlers
  const handleExportBackup = () => {
    try {
      const backupData = {
        anchorDateStr,
        notes,
        holidays,
      };
      const jsonString = JSON.stringify(backupData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const downloadAnchor = document.createElement('a');
      downloadAnchor.href = url;
      downloadAnchor.download = `respaldo_guardia_132_${year}.json`;
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      document.body.removeChild(downloadAnchor);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      alert('La descarga automática sufrió un bloqueo. Intenta con "Compartir por Código de Texto" abajo.');
    }
  };

  const handleCopySyncCode = () => {
    try {
      const backupData = {
        anchorDateStr,
        notes,
        holidays,
      };
      const jsonString = JSON.stringify(backupData);
      // Clean unicode base64
      const base64Code = btoa(unescape(encodeURIComponent(jsonString)));
      navigator.clipboard.writeText(base64Code).then(() => {
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2000);
      }).catch(() => {
        // Fallback for security setups with prompt
        window.prompt("Copia este código de configuración:", base64Code);
      });
    } catch (e) {
      alert("Error al generar el código.");
    }
  };

  const handleImportSyncCode = (code: string) => {
    if (!code || !code.trim()) {
      alert("Por favor pega un código de configuración válido.");
      return;
    }
    try {
      const decoded = decodeURIComponent(escape(atob(code.trim())));
      const parsed = JSON.parse(decoded);
      if (parsed.anchorDateStr) setAnchorDateStr(parsed.anchorDateStr);
      if (parsed.notes) setNotes(parsed.notes);
      if (parsed.holidays) setHolidays(parsed.holidays);
      alert('¡Configuración y notas sincronizadas con éxito!');
      setInputSyncCode('');
      setShowCodeSync(false);
    } catch (e) {
      alert('El código ingresado no es válido. Asegúrate de copiarlo completo sin modificarlo.');
    }
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], 'UTF-8');
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (parsed.anchorDateStr) setAnchorDateStr(parsed.anchorDateStr);
          if (parsed.notes) setNotes(parsed.notes);
          if (parsed.holidays) setHolidays(parsed.holidays);
          alert('¡Copia de seguridad importada con éxito!');
        } catch {
          alert('Error al importar archivo. Asegúrate que sea un respaldo JSON válido.');
        }
      };
    }
  };

  const handleResetApp = () => {
    if (
      window.confirm(
        '¿Estás seguro que deseas restablecer todos tus datos? Se perderán las notas personalizadas y la configuración del turno volverá al 10/06/2026.'
      )
    ) {
      localStorage.clear();
      setAnchorDateStr('2026-06-10');
      setNotes([]);
      setHolidays(Object.keys(CHILEAN_HOLIDAYS));
      setYear(2026);
      setMonthIndex(5);
      setSelectedDayDateStr('2026-06-12');
      alert('Aplicación restablecida.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    const element = document.getElementById('calendar-grid-capture');
    if (!element) {
      alert('No se pudo encontrar el contenedor del calendario.');
      return;
    }

    setIsGeneratingPDF(true);
    try {
      // capture with scale 2 for extra crisp text and details
      const isDark = document.documentElement.classList.contains('dark');
      const canvas = await html2canvas(element, {
        scale: 2.5,
        useCORS: true,
        backgroundColor: isDark ? '#020617' : '#f8fafc',
        logging: false,
        allowTaint: true,
      });

      const imgData = canvas.toDataURL('image/png');
      
      // Calculate layout to fit cleanly on a single high-quality page matching the canvas ratio
      const pdf = new jsPDF({
        orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });

      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      
      const viewStr = viewMode === 'month' ? `Mensual_${MONTHS_ES[monthIndex]}` : 'Anual';
      const filename = `Calendario_Guardia_132_${viewStr}_${year}.pdf`;
      pdf.save(filename);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('La descarga automática como PDF falló. Se abrirá el asistente de impresión habitual.');
      window.print();
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleDownloadImage = async () => {
    const element = document.getElementById('calendar-grid-capture');
    if (!element) {
      alert('No se pudo encontrar el contenedor del calendario.');
      return;
    }

    setIsGeneratingImg(true);
    try {
      const isDark = document.documentElement.classList.contains('dark');
      const canvas = await html2canvas(element, {
        scale: 2.5,
        useCORS: true,
        backgroundColor: isDark ? '#020617' : '#f8fafc',
        logging: false,
        allowTaint: true,
      });

      const imgData = canvas.toDataURL('image/png');
      setGeneratedImageUrl(imgData);

      // Attempt standard download trigger
      try {
        const downloadAnchor = document.createElement('a');
        downloadAnchor.href = imgData;
        const viewStr = viewMode === 'month' ? `Mensual_${MONTHS_ES[monthIndex]}` : 'Anual';
        downloadAnchor.download = `Calendario_Guardia_132_${viewStr}_${year}.png`;
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        document.body.removeChild(downloadAnchor);
      } catch (err) {
        console.warn("Programmatic download restricted by iframe environment. Showing pop-up preview.");
      }
    } catch (error) {
      console.error('Error generating image:', error);
      alert('La conversión a imagen sufrió un error. Prueba usando la opción de Imprimir o "Sincronizar por Código".');
    } finally {
      setIsGeneratingImg(false);
    }
  };

  const handleShareToCloud = async () => {
    setIsSavingToCloud(true);
    try {
      const shareId = await saveCalendarToCloud({
        anchorDateStr,
        notes,
        holidays
      });
      
      let origin = window.location.origin;
      // Convert standard development sandbox subdomain to public preview subdomain to prevent 403 authorization issues on other devices
      if (origin.includes('-dev-')) {
        origin = origin.replace('-dev-', '-pre-');
      }
      
      let pathname = window.location.pathname;
      if (pathname.endsWith('/index.html')) {
        pathname = pathname.substring(0, pathname.length - 'index.html'.length);
      }
      if (!pathname.endsWith('/')) {
        pathname += '/';
      }
      
      const fullUrl = `${origin}${pathname}?share=${shareId}`;
      setSharedUrl(fullUrl);
    } catch (error) {
      console.error('[Firebase Share Error]:', error);
      alert('Error al intentar guardar tus datos en Google Cloud. Por favor, reintenta más tarde.');
    } finally {
      setIsSavingToCloud(false);
    }
  };

  // --- Derived Calculations ---
  // Generate days in month structure
  const currentMonthDays = getMonthDays(year, monthIndex, anchorDateStr);

  // Get active day object (or fallback to first of month)
  const activeSelectedDay =
    currentMonthDays.find((d) => d.dateStr === selectedDayDateStr) ||
    currentMonthDays.find((d) => d.isCurrentMonth) ||
    currentMonthDays[0];

  // Calculate stats metrics
  // For Monthly view: compute metrics for that month
  // For Annual view: generate metrics for the entire 12 months
  const statsScopeLabel = viewMode === 'month' ? `${MONTHS_ES[monthIndex]} ${year}` : `Año ${year}`;
  
  const statsDaysScope = viewMode === 'month'
    ? currentMonthDays
    : Array.from({ length: 12 }).flatMap((_, mIdx) => getMonthDays(year, mIdx, anchorDateStr));

  const statsMetrics = calculateShiftMetrics(statsDaysScope, holidays);

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-100 transition-colors duration-200">
      
      {/* CLOUD LOADING OVERLAY */}
      {isLoadingFromCloud && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/85 text-white backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl flex flex-col items-center gap-4 text-center max-w-sm shadow-2xl">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center">
              <Cloud className="w-10 h-10 text-white animate-bounce" />
            </div>
            <h3 className="text-md font-bold mt-2">Descargando desde Google Cloud</h3>
            <p className="text-xs text-slate-400">Leyendo la configuración compartida del Calendario Guardia 132... Por favor espera un momento.</p>
            <RefreshCw className="w-6 h-6 animate-spin text-indigo-400 mt-2" />
          </div>
        </div>
      )}
      
      {/* HEADER / NAVIGATION BAR */}
      <header className="no-print bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-850 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-red-200 dark:shadow-none animate-pulse">
              <Siren className="w-5.5 h-5.5 text-white" />
              <Flame className="w-3.5 h-3.5 text-amber-400 absolute -top-1 -right-1 drop-shadow-[0_1px_2px_rgba(239,68,68,0.5)] animate-bounce" />
            </div>
            <div>
              <h1 className="text-md sm:text-lg font-bold tracking-tight text-slate-800 dark:text-white leading-tight">
                Guardia Central 132
              </h1>
              <p className="text-[10px] text-red-600 dark:text-red-400 font-extrabold uppercase tracking-wider">
                Control de Turnos - Bomberos
              </p>
            </div>
          </div>

          {/* Quick Stats Banner (Desktop) */}
          <div className="hidden lg:flex items-center gap-8 text-xs font-semibold px-4 py-2 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-850/50">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-amber-500"></span>
              <span className="text-slate-650 dark:text-slate-350">Día</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-indigo-650"></span>
              <span className="text-slate-650 dark:text-slate-350">Noche</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-emerald-500"></span>
              <span className="text-slate-650 dark:text-slate-350">Descanso</span>
            </div>
            <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-md">
              Ciclo: 4-4-4-4
            </span>
          </div>

          {/* Controls & Navigations */}
          <div className="flex items-center gap-2">
            {/* Year Navigator Dropdown */}
            <div className="flex items-center bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl p-1">
              {[2026, 2027, 2028, 2029].map((y) => (
                <button
                  key={y}
                  id={`year-nav-btn-${y}`}
                  onClick={() => setYear(y)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    year === y
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-800'
                  }`}
                >
                  {y}
                </button>
              ))}
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl p-1">
              <button
                id="btn-view-month"
                onClick={() => setViewMode('month')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  viewMode === 'month'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-800'
                }`}
              >
                Mensual
              </button>
              <button
                id="btn-view-year"
                onClick={() => setViewMode('year')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  viewMode === 'year'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-800'
                }`}
              >
                Anual
              </button>
            </div>
          </div>

        </div>
      </header>

      {/* BODY MAIN CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {/* PRINT BANNER METADATA */}
        <div className="hidden print:block border-b border-stone-300 pb-3 mb-6">
          <h1 className="text-xl font-bold">Resumen de Turnos de Trabajo: Año {year}</h1>
          <p className="text-xs text-stone-500">
            Frecuencia rotativa de turnos (Ciclo 4x4): 4 Trabajo Día, 4 Descanso, 4 Trabajo Noche, 4 Descanso.
            <br />
            Configuración anclada (Noche 1) en fecha: {anchorDateStr}.
          </p>
        </div>

        {/* Responsive Grid Layout to accommodate Sidebar panels */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT SIDE: MAIN CALENDAR GRID & EXPORT CONTROLS */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* CENTERED CALENDAR CONTAINER */}
            <div id="calendar-grid-capture" className="bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl border border-slate-250/30 dark:border-slate-900 shadow-xs">
              {viewMode === 'month' ? (
                <MonthGrid
                  year={year}
                  monthIndex={monthIndex}
                  monthDays={currentMonthDays}
                  selectedDateStr={activeSelectedDay?.dateStr || selectedDayDateStr}
                  onSelectDay={(day) => {
                    setSelectedDayDateStr(day.dateStr);
                    // Update year and month index if user clicks a buffer day from prev/next month
                    if (day.date.getFullYear() !== year) {
                      setYear(day.date.getFullYear());
                    }
                    if (day.date.getMonth() !== monthIndex) {
                      setMonthIndex(day.date.getMonth());
                    }
                  }}
                  notes={notes}
                  holidays={holidays}
                  onPrevMonth={handlePrevMonth}
                  onNextMonth={handleNextMonth}
                />
              ) : (
                <YearGrid
                  year={year}
                  anchorDateStr={anchorDateStr}
                  onSelectMonth={handleSelectMiniMonth}
                  notes={notes}
                  holidays={holidays}
                />
              )}
            </div>

            {/* COMPARTIR Y DESCARGAR ACCIONES */}
            <div className="no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-5 font-sans">
              
              {/* GRUPO 1: DESCARGAS VISUALES Y COMPARTIR */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-850">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl flex items-center justify-center text-indigo-650 shrink-0">
                    <CalendarCheck className="w-5 h-5 animate-bounce" />
                  </div>
                  <div className="text-left animate-fade-in">
                    <p className="text-xs font-bold text-slate-800 dark:text-white">Exportar y Guardar Calendario Guardia 132</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">Guarda en Google Cloud para tener un Enlace Web para compartir con tus amigos, o descarga en PDF e Imagen.</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
                  {/* 1. Google Cloud Storage Link Generator (New Premium Cloud Core) */}
                  <button
                    onClick={handleShareToCloud}
                    disabled={isSavingToCloud}
                    id="btn-cloud-share"
                    className="flex-grow md:flex-grow-0 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white transition-all text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSavingToCloud ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Subiendo a la Nube...</span>
                      </>
                    ) : (
                      <>
                        <Cloud className="w-4 h-4" />
                        <span>Guardar en Google Cloud (Obtener Link)</span>
                      </>
                    )}
                  </button>

                  {/* 2. PDF Download */}
                  <button
                    onClick={handleDownloadPDF}
                    disabled={isGeneratingPDF}
                    id="btn-download-pdf"
                    className="flex-grow md:flex-grow-0 px-4 py-2 hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-slate-900 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 transition-all text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isGeneratingPDF ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-red-500" />
                        <span>Generando PDF...</span>
                      </>
                    ) : (
                      <>
                        <Printer className="w-4 h-4 text-white dark:text-slate-900" />
                        <span>Descargar PDF</span>
                      </>
                    )}
                  </button>

                  {/* 3. WhatsApp Friendly Image Capture */}
                  <button
                    onClick={handleDownloadImage}
                    disabled={isGeneratingImg}
                    id="btn-download-image"
                    className="flex-grow md:flex-grow-0 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white transition-all text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isGeneratingImg ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Procesando Imagen...</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4" />
                        <span>Descargar Imagen (Para WhatsApp/Celular)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* GRUPO 2: COPIA Y DATOS DE CONFIGURACIÓN */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="text-left space-y-0.5">
                  <p className="text-[10.5px] font-bold text-slate-700 dark:text-slate-300">¿Deseas sincronizar tus datos con tu celular u otro dispositivo?</p>
                  <p className="text-[9.5px] text-slate-400">Guarda un archivo de configuración o transfiere las notas y feriados pegando un código de texto simple.</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
                  {/* File Export (Blob) */}
                  <button
                    onClick={handleExportBackup}
                    id="btn-export-backup"
                    className="flex-grow md:flex-grow-0 px-3.5 py-1.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-900 text-slate-650 dark:text-slate-400 transition-all text-[11px] font-semibold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                    title="Descargar archivo de datos para importar en tu celular o PC"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Respaldar Archivo (.json)</span>
                  </button>

                  {/* File Import */}
                  <label className="flex-grow md:flex-grow-0 px-3.5 py-1.5 border border-slate-200 dark:border-slate-805 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-650 dark:text-slate-400 transition-all text-[11px] font-semibold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer font-sans">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Cargar Archivo (.json)</span>
                    <input
                      type="file"
                      id="import-backup-file-input"
                      accept=".json"
                      onChange={handleImportBackup}
                      className="hidden"
                    />
                  </label>

                  {/* Text Sync toggle */}
                  <button
                    onClick={() => setShowCodeSync(!showCodeSync)}
                    id="btn-toggle-text-sync"
                    className={`flex-grow md:flex-grow-0 px-3.5 py-1.5 text-[11px] font-semibold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all border ${
                      showCodeSync 
                        ? 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300' 
                        : 'border-amber-200 dark:border-amber-900/25 hover:bg-amber-50 dark:hover:bg-amber-950/20 text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Sincronizar por Código de Texto</span>
                  </button>
                </div>
              </div>

              {/* EXPANDABLE TEXT-CODE TRANSFER ACCORDION */}
              {showCodeSync && (
                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-dotted border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="text-left text-xs space-y-1">
                    <h5 className="font-extrabold text-amber-700 dark:text-amber-400">Transferencia por Código de Texto (100% Compatible)</h5>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      Útil si tu celular o navegador bloquea la descarga de archivos. Genera un trozo de texto seguro que puedes enviar por WhatsApp u otro medio y pegarlo directo en otro celular para sincronizar.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* GENERATE AND COPY */}
                    <div className="space-y-2 text-left">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Paso 1: Exportar desde este dispositivo</span>
                      <p className="text-[10.5px] text-slate-600 dark:text-slate-300">Genera un código único que guarda tu fecha de inicio, notas personales y feriados:</p>
                      <button
                        onClick={handleCopySyncCode}
                        id="btn-copy-sync-string"
                        className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 dark:bg-slate-900 dark:hover:bg-slate-850 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all"
                      >
                        {copiedCode ? (
                          <>
                            <Check className="w-4 h-4 text-emerald-400 animate-bounce" />
                            <span className="text-emerald-400">¡Código Copiado al Portapapeles!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            <span>Copiar Código de Configuración</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* PASTE AND IMPORT */}
                    <div className="space-y-2 text-left">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Paso 2: Importar en el otro dispositivo</span>
                      <p className="text-[10.5px] text-slate-600 dark:text-slate-300">Pega el código recibido y presiona Cargar para transferir todos los datos:</p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={inputSyncCode}
                          onChange={(e) => setInputSyncCode(e.target.value)}
                          placeholder="Pega el código aquí..."
                          className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500"
                        />
                        <button
                          onClick={() => handleImportSyncCode(inputSyncCode)}
                          id="btn-load-sync-string"
                          className="px-4 py-2 bg-red-650 hover:bg-red-750 text-white rounded-xl text-xs font-bold cursor-pointer transition-all"
                        >
                          Cargar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* PANEL DE ESTADÍSTICAS LABORALES (StatsPanel) */}
            <div className="no-print">
              <StatsPanel metrics={statsMetrics} scopeLabel={statsScopeLabel} />
            </div>

          </div>

          {/* RIGHT SIDE: CONFIGURATION, SELECTION DETAILS & LIVE SEARCH */}
          <div className="lg:col-span-4 space-y-6 no-print">

            {/* 1. CONFIGURACIÓN DEL ANCLAJE (ANCHOR DESIGN - El campo solicitado) */}
            <AnchorConfig
              anchorDateStr={anchorDateStr}
              onAnchorChange={(newAnchor) => {
                setAnchorDateStr(newAnchor);
              }}
            />

            {/* 2. RENDERING SELECTED DAY DETAILS & NOTES */}
            {activeSelectedDay && (
              <DayDetailsPanel
                selectedDay={activeSelectedDay}
                notes={notes}
                holidays={holidays}
                onSaveNote={handleSaveNote}
                onDeleteNote={handleDeleteNote}
                onToggleHoliday={handleToggleHoliday}
              />
            )}

            {/* 3. FUTURE DATE SEARCH / LOOKUP */}
            <DateLookup anchorDateStr={anchorDateStr} />

          </div>

        </div>

      </main>

      {/* FOOTER */}
      <footer className="no-print bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-850 py-8 mt-12 text-center text-xs text-slate-400">
        <p className="font-semibold text-slate-500 dark:text-slate-300">Guardia Central 132 — Calendario de Turnos para Centralistas de Bomberos</p>
        <p className="mt-1">© 2026. Diseñado para optimizar la organización y sincronización del servicio de emergencias.</p>
      </footer>

      {/* GOOGLE CLOUD SHARING DIALOG MODAL */}
      {sharedUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs transition-opacity animate-in fade-in-50 duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 md:p-6 max-w-xl w-full flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Cloud className="w-5 h-5 text-indigo-600 animate-pulse" />
                <h3 className="font-extrabold text-slate-900 dark:text-white text-sm md:text-base">
                  ¡Logrado! Guardado en Google Cloud
                </h3>
              </div>
              <button
                onClick={() => {
                  setSharedUrl(null);
                  setCopiedSharedUrl(false);
                }}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Step by Step Guide & Information */}
            <div className="text-left mb-4 space-y-3">
              <div className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 p-3 rounded-xl border border-emerald-200 dark:border-emerald-900/40 text-xs flex items-start gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">¡Tu calendario ya está seguro en Google Cloud!</p>
                  <p className="text-[11px] leading-relaxed mt-0.5">Se ha guardado de forma permanente. Cualquier persona con el enlace podrá abrir la aplicación y ver de inmediato tu configuración exacta.</p>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  📋 Sigue estos pasos para compartir la aplicación:
                </p>
                <ol className="text-[11px] text-slate-600 dark:text-slate-400 list-decimal list-inside space-y-1.5 leading-relaxed bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-100 dark:border-slate-900">
                  <li>Haz clic abajo en el botón <strong className="text-indigo-600 dark:text-indigo-400">"Copiar Enlace"</strong>.</li>
                  <li>Envíaselo a tus compañeros o amigos por <strong className="text-emerald-600 dark:text-emerald-400">WhatsApp</strong>, correo, o mensajería.</li>
                  <li>Al hacer clic en el enlace, la aplicación se abrirá en su navegador y **automáticamente descargará todos tus datos** (Anclaje, Notas y Feriados rotativos) sin necesidad de registros, archivos o códigos de configuración. ¡Así de simple!</li>
                </ol>
              </div>
            </div>

            {/* Shared URL display box */}
            <div className="flex gap-2 items-center bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
              <input
                type="text"
                readOnly
                value={sharedUrl}
                onClick={(e) => {
                  (e.target as HTMLInputElement).select();
                }}
                className="flex-1 bg-transparent text-xs text-slate-600 dark:text-slate-300 font-mono overflow-ellipsis focus:outline-none cursor-pointer"
                title="Haz clic para seleccionar todo"
              />
              <button
                onClick={() => {
                  if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(sharedUrl).then(() => {
                      setCopiedSharedUrl(true);
                      setTimeout(() => setCopiedSharedUrl(false), 3000);
                    }).catch((err) => {
                      console.warn("Clipboard API blocked, selecting text instead: ", err);
                      const inputElement = document.querySelector('input[value="' + sharedUrl + '"]') as HTMLInputElement;
                      if (inputElement) {
                        inputElement.select();
                        alert("Copia el texto seleccionado manualmente (el portapapeles automático está restringido en este navegador).");
                      }
                    });
                  } else {
                    const inputElement = document.querySelector('input[value="' + sharedUrl + '"]') as HTMLInputElement;
                    if (inputElement) {
                      inputElement.select();
                      alert("Por favor copia el texto seleccionado manualmente.");
                    }
                  }
                }}
                className={`px-4 py-2 text-xs font-bold rounded-lg cursor-pointer transition-all flex items-center gap-1.5 shrink-0 ${
                  copiedSharedUrl 
                    ? 'bg-emerald-600 text-white' 
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                }`}
              >
                {copiedSharedUrl ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-white animate-bounce" />
                    <span>¡Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar Enlace</span>
                  </>
                )}
              </button>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-2 mt-5 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => {
                  setSharedUrl(null);
                  setCopiedSharedUrl(false);
                }}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Listo, Continuar
              </button>
            </div>

          </div>
        </div>
      )}

      {/* IMAGE DIALOG MODAL */}
      {generatedImageUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs transition-opacity animate-in fade-in-50 duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 md:p-6 max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Share2 className="w-5 h-5 text-red-650 animate-pulse" />
                <h3 className="font-extrabold text-slate-900 dark:text-white text-sm md:text-base">
                  ¡Compartir Calendario a WhatsApp / Otro Celular!
                </h3>
              </div>
              <button
                onClick={() => setGeneratedImageUrl(null)}
                className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Info */}
            <div className="text-left mb-4 space-y-1">
              <p className="text-[12.5px] font-bold text-slate-800 dark:text-slate-200">
                📲 ¿Cómo enviar este calendario a tu celular o mandarlo por WhatsApp?
              </p>
              <ul className="text-[11px] text-slate-600 dark:text-slate-400 list-disc list-inside space-y-1 leading-relaxed">
                <li><strong>En tu Celular / Tablet:</strong> Mantén presionada la imagen de abajo por 2 segundos y selecciona <span className="text-emerald-600 dark:text-emerald-400 font-bold">"Guardar imagen"</span> o <span className="text-emerald-600 dark:text-emerald-400 font-bold">"Compartir"</span> para enviarla directo a tus contactos o grupos de WhatsApp.</li>
                <li><strong>En tu Computador (PC/Mac):</strong> Haz clic derecho sobre la imagen y selecciona <span className="font-bold text-indigo-600 dark:text-indigo-400">"Guardar imagen como..."</span>.</li>
                <li>También puedes usar el botón de <span className="font-bold">"Descargar PDF"</span> para generar una versión lista para imprimir o archivar.</li>
              </ul>
            </div>

            {/* Modal Captured Image Scroll Area */}
            <div className="flex-1 overflow-y-auto border border-slate-150 dark:border-slate-800 rounded-2xl bg-slate-100 dark:bg-slate-950 p-2 flex items-center justify-center">
              <img
                src={generatedImageUrl}
                alt="Calendario Guardia 132"
                referrerPolicy="no-referrer"
                className="max-h-[50vh] object-contain rounded-lg shadow-sm border border-slate-200 dark:border-slate-900"
              />
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-2 mt-4">
              <button
                onClick={() => {
                  setGeneratedImageUrl(null);
                  window.print();
                }}
                className="px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-350 bg-transparent text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Imprimir en Papel
              </button>
              <button
                onClick={() => setGeneratedImageUrl(null)}
                className="px-5 py-2 bg-red-650 hover:bg-red-750 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm"
              >
                Entendido, Cerrar
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
