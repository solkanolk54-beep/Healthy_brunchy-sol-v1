import { AlertTriangle, CheckCircle2, Search, ShieldAlert } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ClinicalDataset,
  IntakeProfile,
  SubstituteCategory,
} from '../types/clinical';
import { filterSubstitutes } from '../utils/clinicalEngine';

interface SmartSubstitutesEngineProps {
  dataset: ClinicalDataset;
  activeProfile: IntakeProfile | null;
  initialConditionId?: string | null;
}

const CATEGORIES: { id: SubstituteCategory; label: string }[] = [
  { id: 'all', label: 'كل المكونات' },
  { id: 'flour_bread', label: 'الخبز والدقيق' },
  { id: 'sweeteners', label: 'السكر والمحليات' },
  { id: 'dairy_milk', label: 'الحليب والألبان' },
  { id: 'oils_fats', label: 'الزيوت والدهون' },
  { id: 'herbs_spices', label: 'الأعشاب والتوابل' },
];

export function SmartSubstitutesEngine({
  dataset,
  activeProfile,
  initialConditionId,
}: SmartSubstitutesEngineProps) {
  const defaultConditions = useMemo(() => {
    if (initialConditionId) return [initialConditionId];
    if (activeProfile) {
      return Array.from(
        new Set([
          activeProfile.primaryConditionId,
          ...activeProfile.comorbidityIds,
        ]),
      );
    }
    return [];
  }, [activeProfile, initialConditionId]);

  const [selectedConditionIds, setSelectedConditionIds] =
    useState<string[]>(defaultConditions);
  const [category, setCategory] = useState<SubstituteCategory>('all');
  const [query, setQuery] = useState('');

  const toggleCondition = (id: string) => {
    setSelectedConditionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const results = useMemo(
    () =>
      filterSubstitutes(
        dataset.substitutes,
        selectedConditionIds,
        category,
        query,
        dataset.conditions,
      ),
    [dataset.substitutes, dataset.conditions, selectedConditionIds, category, query],
  );

  return (
    <div className="space-y-6">
      <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E8E2D7] pb-5">
          <div>
            <p className="text-xs font-medium text-[#8A5A32]">
              محرك البدائل الفورية · Smart Substitutes Engine
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1D2420] mt-1">
              بدائل المكونات اليومية حسب الحالة الصحية
            </h1>
          </div>
          <p className="text-sm text-[#57635B] tabular-nums">
            {results.length} بدائل مطابقة · مع فصل الموانع صراحةً
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-5 relative">
            <label htmlFor="substitute-search" className="sr-only">
              ابحث عن مكون تقليدي أو بديل
            </label>
            <Search className="w-4 h-4 text-[#57635B] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="substitute-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن مكون (مثل: خبز، سكر، ملح، حليب)..."
              className="w-full pr-10 pl-3 py-2.5 text-sm bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl text-[#1D2420] placeholder:text-[#57635B]"
            />
          </div>

          <div
            role="group"
            aria-label="فئات المكونات"
            className="lg:col-span-7 flex flex-wrap items-center gap-1 p-1 bg-[#F2EFE9] border border-[#DDD5C7] rounded-xl max-w-full"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  category === cat.id
                    ? 'bg-[#183D2E] text-[#FAF8F4]'
                    : 'text-[#57635B] hover:text-[#1D2420]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#57635B]">
              تصفية وفق الحالة الصحية (يمكن الجمع بين أكثر من حالة لكشف المحاذير والموانع):
            </p>
            {selectedConditionIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedConditionIds([])}
                className="text-xs font-semibold text-[#8A5A32] hover:underline"
              >
                عرض الكل
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {dataset.conditions.map((cond) => {
              const selected = selectedConditionIds.includes(cond.id);
              return (
                <button
                  key={cond.id}
                  type="button"
                  onClick={() => toggleCondition(cond.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    selected
                      ? 'bg-[#183D2E] text-[#FAF8F4] border-[#183D2E]'
                      : 'bg-[#FAF8F4] text-[#1D2420] border-[#DDD5C7] hover:bg-[#F2EFE9]'
                  }`}
                >
                  {cond.nameAr}
                </button>
              );
            })}
          </div>
        </div>

        {results.length === 0 ? (
          <div className="bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl p-10 text-center space-y-2">
            <p className="text-base font-semibold text-[#1D2420]">
              لا توجد بدائل مطابقة لهذه التصفية
            </p>
            <p className="text-sm text-[#57635B]">
              جرّب توسيع الفئة إلى "كل المكونات" أو إزالة بعض الحالات المحددة.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {results.map(
              ({
                substitute,
                hasComorbidCaution,
                hasNotSuitableConflict,
                cautionMatchedConditionNames,
                notSuitableConditionNames,
              }) => (
                <article
                  key={substitute.id}
                  className="bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57635B]">
                      <span>
                        {substitute.categoryLabelAr} · {substitute.glycemicIndexLabel}
                      </span>

                      {hasNotSuitableConflict ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#B91C1C]">
                          <ShieldAlert className="w-3.5 h-3.5" />
                          <span>
                            غير مناسب لـ {notSuitableConditionNames.join('، ')}
                          </span>
                        </span>
                      ) : hasComorbidCaution ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#B45309]">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>
                            يتطلب تقنيناً لـ {cautionMatchedConditionNames.join('، ')}
                          </span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>
                            {substitute.safetyStatus === 'safe'
                              ? 'آمن'
                              : substitute.safetyStatus === 'caution'
                                ? 'يحتاج حذراً'
                                : 'آمن بشروط'}
                          </span>
                        </span>
                      )}
                    </div>

                    <div>
                      <p className="text-xs text-[#57635B]">
                        المكون الأصلي: {substitute.originalIngredientAr}
                      </p>
                      <h2 className="text-lg font-bold text-[#1D2420] mt-0.5">
                        {substitute.substituteNameAr}
                      </h2>
                    </div>

                    <p className="text-xs font-medium text-[#8A5A32]">
                      نسبة الاستبدال العملية: {substitute.usageRatioAr}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 pt-3 border-t border-[#E8E2D7] text-xs leading-relaxed">
                    <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-3 space-y-1">
                      <p className="font-semibold text-[#15803D]">متى يكون آمناً؟</p>
                      <p className="text-[#1D2420]">{substitute.whenSafeAr}</p>
                    </div>
                    <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg p-3 space-y-1">
                      <p className="font-semibold text-[#B45309]">متى يُحذر أو يُتجنب؟</p>
                      <p className="text-[#1D2420]">{substitute.whenCautionAr}</p>
                    </div>
                  </div>
                </article>
              ),
            )}
          </div>
        )}
      </div>
    </div>
  );
}
