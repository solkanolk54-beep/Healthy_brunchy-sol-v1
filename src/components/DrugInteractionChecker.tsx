import { AlertTriangle, CheckCircle2, Search, ShieldAlert } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  ClinicalDataset,
  DrugNutrientInteraction,
  IntakeProfile,
  InteractionSeverity,
} from '../types/clinical';
import { checkFoodDrugInteractions } from '../utils/clinicalEngine';

interface DrugInteractionCheckerProps {
  dataset: ClinicalDataset;
  activeProfile: IntakeProfile | null;
}

export function DrugInteractionChecker({
  dataset,
  activeProfile,
}: DrugInteractionCheckerProps) {
  const [selectedMedId, setSelectedMedId] = useState<string>(
    activeProfile?.medicationIds[0] ?? 'all',
  );
  const [severityFilter, setSeverityFilter] = useState<InteractionSeverity | 'all'>(
    'all',
  );
  const [query, setQuery] = useState('');
  const [focusedInteraction, setFocusedInteraction] =
    useState<DrugNutrientInteraction | null>(dataset.interactions[0] ?? null);

  useEffect(() => {
    if (
      focusedInteraction &&
      !dataset.interactions.some((i) => i.id === focusedInteraction.id)
    ) {
      setFocusedInteraction(dataset.interactions[0] ?? null);
    }
  }, [dataset.interactions, focusedInteraction]);

  const medicationMap = useMemo(
    () => new Map(dataset.medications.map((m) => [m.id, m])),
    [dataset.medications],
  );

  const filtered = useMemo(() => {
    const medIds = selectedMedId === 'all' ? [] : [selectedMedId];
    return checkFoodDrugInteractions(
      dataset.interactions,
      medIds,
      severityFilter,
      query,
    );
  }, [dataset.interactions, selectedMedId, severityFilter, query]);

  const renderSeverityLabel = (severity: InteractionSeverity) => {
    if (severity === 'contraindicated') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C]">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>تجنب تام</span>
        </span>
      );
    }
    if (severity === 'caution_timed') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309]">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>حذر – توقيت محدد</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>آمن</span>
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E8E2D7] pb-5">
          <div>
            <p className="text-xs font-medium text-[#8A5A32]">
              مؤشر التداخل الغذائي–الدوائي · مراجعة سريرية موثقة
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1D2420] mt-1">
              محرك فحص تداخلات الأغذية والأعشاب مع الأدوية
            </h1>
          </div>
          <p className="text-xs text-[#57635B] max-w-md leading-relaxed">
            تنبيه: النتائج إرشادية لتنظيم التوقيت والمكونات، ولا تُعد بديلاً عن مراجعة الطبيب أو الصيدلي قبل تعديل أي دواء.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-4 relative">
            <label htmlFor="interaction-search" className="sr-only">
              بحث في الأغذية أو الآلية الدوائية
            </label>
            <Search className="w-4 h-4 text-[#57635B] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="interaction-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن غذاء أو عشبة (مثل: جريب فروت، كركم، قهوة)..."
              className="w-full pr-10 pl-3 py-2.5 text-sm bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl text-[#1D2420] placeholder:text-[#57635B]"
            />
          </div>

          <div className="md:col-span-4">
            <label htmlFor="medication-filter" className="sr-only">
              تصفية حسب الدواء
            </label>
            <select
              id="medication-filter"
              value={selectedMedId}
              onChange={(e) => setSelectedMedId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl text-[#1D2420]"
            >
              <option value="all">
                جميع الأدوية الشائعة ({dataset.medications.length})
              </option>
              {dataset.medications.map((med) => (
                <option key={med.id} value={med.id}>
                  {med.nameAr}
                </option>
              ))}
            </select>
          </div>

          <div
            role="group"
            aria-label="تصفية حسب مستوى الخطورة"
            className="md:col-span-4 flex flex-wrap items-center gap-1 p-1 bg-[#F2EFE9] border border-[#DDD5C7] rounded-xl max-w-full"
          >
            {[
              { id: 'all', label: 'الكل' },
              { id: 'contraindicated', label: 'تجنب تام' },
              { id: 'caution_timed', label: 'توقيت محدد' },
              { id: 'safe', label: 'آمن' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  setSeverityFilter(item.id as InteractionSeverity | 'all')
                }
                className={`flex-1 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  severityFilter === item.id
                    ? 'bg-[#183D2E] text-[#FAF8F4]'
                    : 'text-[#57635B] hover:text-[#1D2420]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-2.5">
            {filtered.length === 0 ? (
              <div className="bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl p-8 text-center space-y-2">
                <p className="text-base font-semibold text-[#1D2420]">
                  لا توجد نتائج مطابقة لبحثك
                </p>
                <p className="text-sm text-[#57635B]">
                  جرّب مسح كلمة البحث أو اختيار "جميع الأدوية الشائعة".
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMedId('all');
                    setSeverityFilter('all');
                    setQuery('');
                  }}
                  className="mt-2 px-4 py-2 bg-[#183D2E] text-[#FAF8F4] text-xs font-semibold rounded-lg"
                >
                  إعادة ضبط التصفية
                </button>
              </div>
            ) : (
              filtered.map((item) => {
                const med = medicationMap.get(item.medicationId);
                const isSelected = focusedInteraction?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFocusedInteraction(item)}
                    className={`w-full text-right p-4 rounded-xl border transition-colors duration-150 space-y-2 ${
                      isSelected
                        ? 'bg-[#F2EFE9] border-[#183D2E]'
                        : 'bg-[#FAF8F4] border-[#DDD5C7] hover:bg-[#F2EFE9]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#1D2420]">
                        {item.foodOrHerbAr}
                      </p>
                      {renderSeverityLabel(item.severity)}
                    </div>
                    <p className="text-xs text-[#57635B]">
                      {med?.nameAr} · {med?.drugClassAr}
                    </p>
                    <p className="text-xs text-[#1D2420] leading-relaxed">
                      {item.timingRuleAr}
                    </p>
                  </button>
                );
              })
            )}
          </div>

          <aside className="lg:col-span-5 bg-[#F2EFE9] border border-[#DDD5C7] rounded-xl p-6 space-y-5 lg:sticky lg:top-24">
            {focusedInteraction ? (
              <>
                <div className="space-y-2 border-b border-[#DDD5C7] pb-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[#8A5A32] font-medium">
                      البطاقة السريرية الموثقة
                    </span>
                    {renderSeverityLabel(focusedInteraction.severity)}
                  </div>
                  <h2 className="text-lg font-bold text-[#1D2420]">
                    {focusedInteraction.foodOrHerbAr}
                  </h2>
                  <p className="text-xs text-[#57635B]">
                    الدواء:{' '}
                    {medicationMap.get(focusedInteraction.medicationId)?.nameAr} (
                    {
                      medicationMap.get(focusedInteraction.medicationId)
                        ?.genericName
                    }
                    )
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold text-[#57635B]">
                    قاعدة التوقيت والتصرف العملي
                  </h3>
                  <p className="text-sm font-semibold text-[#1D2420] leading-relaxed">
                    {focusedInteraction.timingRuleAr}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold text-[#57635B]">
                    الآلية الفسيولوجية والدوائية
                  </h3>
                  <p className="text-sm text-[#1D2420] leading-relaxed">
                    {focusedInteraction.mechanismAr}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold text-[#57635B]">
                    البديل الغذائي التطبيقي في Brunchy
                  </h3>
                  <p className="text-sm text-[#1D2420] leading-relaxed">
                    {focusedInteraction.clinicalGuidanceAr}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#DDD5C7] text-xs text-[#57635B] space-y-1">
                  <p>
                    <span className="font-semibold text-[#1D2420]">المرجع العلمي:</span>{' '}
                    <span dir="ltr" className="inline-block">
                      {focusedInteraction.scientificRef}
                    </span>
                  </p>
                  <p>حالة الاعتماد: معتمد للمراجعة السريرية</p>
                </div>
              </>
            ) : (
              <p className="text-sm text-[#57635B]">
                اختر أي صف تداخل لعرض الآلية الدوائية والمرجع العلمي.
              </p>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
