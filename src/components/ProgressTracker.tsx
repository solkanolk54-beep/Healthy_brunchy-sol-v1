import { Trash2 } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { ProgressLogEntry } from '../types/clinical';
import { validateProgressLogInput } from '../utils/clinicalEngine';

interface ProgressTrackerProps {
  logs: ProgressLogEntry[];
  prefilledMeal?: string;
  onAddLog: (entry: ProgressLogEntry) => void;
  onDeleteLog: (id: string) => void;
}

export function ProgressTracker({
  logs,
  prefilledMeal,
  onAddLog,
  onDeleteLog,
}: ProgressTrackerProps) {
  const [date, setDate] = useState('2026-12-04');
  const [mealOrSubstituteAr, setMealOrSubstituteAr] = useState(
    prefilledMeal || '',
  );
  const [energyScore, setEnergyScore] = useState(4);
  const [digestionScore, setDigestionScore] = useState(4);
  const [fastingGlucose, setFastingGlucose] = useState('');
  const [symptomNoteAr, setSymptomNoteAr] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    if (prefilledMeal) {
      setMealOrSubstituteAr(prefilledMeal);
    }
  }, [prefilledMeal]);

  const orderedForChart = useMemo(
    () => [...logs].sort((a, b) => a.date.localeCompare(b.date)),
    [logs],
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateProgressLogInput({
      date,
      mealOrSubstituteAr,
      energyScore,
      digestionScore,
      fastingGlucose,
      symptomNoteAr,
    });

    if (!validation.valid || !validation.entry) {
      setErrors(validation.errors as Record<string, string>);
      return;
    }

    setErrors({});
    onAddLog(validation.entry);
    setMealOrSubstituteAr('');
    setFastingGlucose('');
    setSymptomNoteAr('');
  };

  // SVG Chart Geometry (1..5 scale matching symptom_logs CHECK constraints)
  const chartW = 640;
  const chartH = 220;
  const padX = 44;
  const padY = 24;
  const innerW = chartW - padX * 2;
  const innerH = chartH - padY * 2;

  const getX = (index: number, total: number) => {
    if (total <= 1) return padX + innerW / 2;
    return padX + (index / (total - 1)) * innerW;
  };
  const getY = (score: number) => {
    const clamped = Math.max(1, Math.min(5, score));
    return padY + ((5 - clamped) / 4) * innerH;
  };

  const energyPoints = orderedForChart
    .map((entry, idx) => `${getX(idx, orderedForChart.length)},${getY(entry.energyScore)}`)
    .join(' ');
  const digestionPoints = orderedForChart
    .map((entry, idx) => `${getX(idx, orderedForChart.length)},${getY(entry.digestionScore)}`)
    .join(' ');

  const avgEnergy =
    logs.length > 0
      ? (logs.reduce((sum, l) => sum + l.energyScore, 0) / logs.length).toFixed(1)
      : '0.0';
  const avgDigestion =
    logs.length > 0
      ? (logs.reduce((sum, l) => sum + l.digestionScore, 0) / logs.length).toFixed(1)
      : '0.0';

  return (
    <div className="space-y-6">
      <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E8E2D7] pb-5">
          <div>
            <p className="text-xs font-medium text-[#8A5A32]">
              متابعة التقدم والأعراض · مقياس التقييم 1–5
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1D2420] mt-1">
              سجل الاستجابة الحيوية والوجبات العلاجية
            </h1>
          </div>

          <div className="flex items-center gap-6 text-sm">
            <div>
              <span className="text-xs text-[#57635B]">متوسط الطاقة: </span>
              <span dir="ltr" className="font-bold font-mono-tabular text-[#183D2E]">
                {avgEnergy}/5
              </span>
            </div>
            <div>
              <span className="text-xs text-[#57635B]">متوسط الهضم: </span>
              <span dir="ltr" className="font-bold font-mono-tabular text-[#8A5A32]">
                {avgDigestion}/5
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Daily Log Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-5 bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl p-5 space-y-4"
          >
            <h2 className="text-base font-bold text-[#1D2420]">
              تسجيل يوم جديد
            </h2>

            <div>
              <label
                htmlFor="log-date"
                className="block text-xs font-semibold text-[#1D2420] mb-1"
              >
                التاريخ
              </label>
              <input
                id="log-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg font-mono-tabular"
              />
              {errors.date && (
                <p className="text-xs text-[#B91C1C] mt-1">{errors.date}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="log-meal"
                className="block text-xs font-semibold text-[#1D2420] mb-1"
              >
                الوجبة أو البديل المستخدم اليوم
              </label>
              <input
                id="log-meal"
                type="text"
                value={mealOrSubstituteAr}
                onChange={(e) => setMealOrSubstituteAr(e.target.value)}
                placeholder="مثال: برنش البيض والأفوكادو + خبز مدروس"
                className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg"
              />
              {errors.mealOrSubstituteAr && (
                <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                  {errors.mealOrSubstituteAr}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="log-energy"
                  className="block text-xs font-semibold text-[#1D2420] mb-1 tabular-nums"
                >
                  مؤشر الطاقة ({energyScore}/5)
                </label>
                <input
                  id="log-energy"
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={energyScore}
                  onChange={(e) => setEnergyScore(Number(e.target.value))}
                  className="w-full accent-[#183D2E]"
                />
              </div>

              <div>
                <label
                  htmlFor="log-digestion"
                  className="block text-xs font-semibold text-[#1D2420] mb-1 tabular-nums"
                >
                  مؤشر الهضم ({digestionScore}/5)
                </label>
                <input
                  id="log-digestion"
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={digestionScore}
                  onChange={(e) => setDigestionScore(Number(e.target.value))}
                  className="w-full accent-[#8A5A32]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="log-glucose"
                className="block text-xs font-semibold text-[#1D2420] mb-1"
              >
                قراءة مخبرية (سكر الصائم mg/dL — اختياري)
              </label>
              <input
                id="log-glucose"
                type="number"
                inputMode="numeric"
                value={fastingGlucose}
                onChange={(e) => setFastingGlucose(e.target.value)}
                placeholder="مثال: 105"
                className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg font-mono-tabular"
              />
              {errors.fastingGlucose && (
                <p role="alert" className="text-xs text-[#B91C1C] mt-1">
                  {errors.fastingGlucose}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="log-note"
                className="block text-xs font-semibold text-[#1D2420] mb-1"
              >
                الأعراض والملاحظات السريعة
              </label>
              <textarea
                id="log-note"
                rows={2}
                value={symptomNoteAr}
                onChange={(e) => setSymptomNoteAr(e.target.value)}
                placeholder="انتفاخ، شبع، صداع، ثبات تركيز..."
                className="w-full px-3 py-2 text-sm bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-[#183D2E] hover:bg-[#112C21] text-[#FAF8F4] text-sm font-semibold rounded-xl transition-colors"
            >
              حفظ في سجل المتابعة
            </button>
          </form>

          {/* Chart + History Table */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-bold text-[#1D2420]">
                  منحنى الاستجابة الزمني (الطاقة مقابل الهضم)
                </h2>
                <div className="flex items-center gap-4 text-xs tabular-nums">
                  <span className="text-[#183D2E] font-semibold">
                    — الطاقة (1–5)
                  </span>
                  <span className="text-[#8A5A32] font-semibold">
                    - - الهضم (1–5)
                  </span>
                </div>
              </div>

              {orderedForChart.length === 0 ? (
                <p className="text-sm text-[#57635B] py-10 text-center">
                  أضف أول قراءة يومية لعرض منحنى الاستجابة.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${chartW} ${chartH}`}
                    className="w-full h-52 min-w-[440px]"
                    role="img"
                    aria-label="رسم بياني لمؤشر الطاقة ومؤشر الهضم من 1 إلى 5 عبر الأيام"
                  >
                    {[1, 2, 3, 4, 5].map((tick) => {
                      const y = getY(tick);
                      return (
                        <g key={tick}>
                          <line
                            x1={padX}
                            y1={y}
                            x2={chartW - padX}
                            y2={y}
                            stroke="#DDD5C7"
                            strokeWidth="1"
                          />
                          <text
                            x={padX - 10}
                            y={y + 4}
                            textAnchor="end"
                            fontSize="10"
                            fill="#57635B"
                            fontFamily="IBM Plex Mono, monospace"
                          >
                            {tick}
                          </text>
                        </g>
                      );
                    })}

                    {orderedForChart.length > 1 && (
                      <>
                        <polyline
                          fill="none"
                          stroke="#183D2E"
                          strokeWidth="2.5"
                          points={energyPoints}
                        />
                        <polyline
                          fill="none"
                          stroke="#8A5A32"
                          strokeWidth="2.5"
                          strokeDasharray="6 4"
                          points={digestionPoints}
                        />
                      </>
                    )}

                    {orderedForChart.map((entry, idx) => {
                      const cx = getX(idx, orderedForChart.length);
                      const cyE = getY(entry.energyScore);
                      const cyD = getY(entry.digestionScore);
                      return (
                        <g
                          key={entry.id}
                          onMouseEnter={() => setHoveredIdx(idx)}
                          onMouseLeave={() => setHoveredIdx(null)}
                        >
                          <circle cx={cx} cy={cyE} r="4.5" fill="#183D2E" />
                          <circle cx={cx} cy={cyD} r="4.5" fill="#8A5A32" />
                          <text
                            x={cx}
                            y={chartH - 4}
                            textAnchor="middle"
                            fontSize="10"
                            fill="#57635B"
                            fontFamily="IBM Plex Mono, monospace"
                          >
                            {entry.date.slice(5)}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  {hoveredIdx !== null && orderedForChart[hoveredIdx] && (
                    <div className="mt-2 px-3 py-2 bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg text-xs flex flex-wrap items-center justify-between gap-2 tabular-nums">
                      <span dir="ltr" className="font-mono-tabular">
                        {orderedForChart[hoveredIdx].date}
                      </span>
                      <span>
                        طاقة: {orderedForChart[hoveredIdx].energyScore}/5 · هضم:{' '}
                        {orderedForChart[hoveredIdx].digestionScore}/5
                        {orderedForChart[hoveredIdx].fastingGlucose
                          ? ` · سكر: ${orderedForChart[hoveredIdx].fastingGlucose} mg/dL`
                          : ''}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* History Table */}
            <div className="border border-[#DDD5C7] rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-right text-sm">
                  <thead className="bg-[#F2EFE9] text-xs font-semibold text-[#57635B] border-b border-[#DDD5C7]">
                    <tr>
                      <th className="py-3 px-4">التاريخ</th>
                      <th className="py-3 px-4">الوجبة / البديل</th>
                      <th className="py-3 px-3 text-center">الطاقة (5)</th>
                      <th className="py-3 px-3 text-center">الهضم (5)</th>
                      <th className="py-3 px-3 text-center">سكر الصائم</th>
                      <th className="py-3 px-3 text-center">إجراء</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E2D7] bg-[#FFFFFF]">
                    {logs.map((entry) => (
                      <tr key={entry.id} className="hover:bg-[#FAF8F4]">
                        <td className="py-3 px-4 font-mono-tabular text-xs text-[#57635B] whitespace-nowrap">
                          {entry.date}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-[#1D2420]">
                            {entry.mealOrSubstituteAr}
                          </p>
                          <p className="text-xs text-[#57635B] mt-0.5">
                            {entry.symptomNoteAr}
                          </p>
                        </td>
                        <td className="py-3 px-3 text-center font-mono-tabular font-semibold text-[#183D2E]">
                          {entry.energyScore}/5
                        </td>
                        <td className="py-3 px-3 text-center font-mono-tabular font-semibold text-[#8A5A32]">
                          {entry.digestionScore}/5
                        </td>
                        <td className="py-3 px-3 text-center font-mono-tabular text-xs text-[#1D2420]">
                          {entry.fastingGlucose ? `${entry.fastingGlucose}` : '—'}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => onDeleteLog(entry.id)}
                            aria-label={`حذف سجل ${entry.mealOrSubstituteAr} بتاريخ ${entry.date}`}
                            className="p-1.5 rounded-lg text-[#57635B] hover:text-[#B91C1C] hover:bg-[#FEE2E2]/40 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {logs.length === 0 && (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-8 text-center text-sm text-[#57635B]"
                        >
                          لا توجد سجلات متابعة حتى الآن.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
