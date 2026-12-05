import { AlertTriangle, CheckCircle2, ShieldAlert, Utensils, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { BrunchyRecipe, ClinicalDataset, IntakeProfile } from '../types/clinical';
import { evaluateRecipeSafety } from '../utils/clinicalEngine';

interface BrunchyRecipesHubProps {
  dataset: ClinicalDataset;
  activeProfile: IntakeProfile | null;
  onLogRecipeInTracker: (recipeTitle: string) => void;
}

export function BrunchyRecipesHub({
  dataset,
  activeProfile,
  onLogRecipeInTracker,
}: BrunchyRecipesHubProps) {
  const [selectedConditionIds, setSelectedConditionIds] = useState<string[]>(
    activeProfile
      ? Array.from(
          new Set([
            activeProfile.primaryConditionId,
            ...activeProfile.comorbidityIds,
          ]),
        )
      : [],
  );
  const [selectedMedicationIds, setSelectedMedicationIds] = useState<string[]>(
    activeProfile?.medicationIds ?? [],
  );
  const [hideExcluded, setHideExcluded] = useState(false);
  const [openRecipe, setOpenRecipe] = useState<BrunchyRecipe | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const validCondIds = new Set(dataset.conditions.map((c) => c.id));
    const validMedIds = new Set(dataset.medications.map((m) => m.id));
    setSelectedConditionIds((prev) => prev.filter((id) => validCondIds.has(id)));
    setSelectedMedicationIds((prev) => prev.filter((id) => validMedIds.has(id)));
    if (openRecipe && !dataset.recipes.some((r) => r.id === openRecipe.id)) {
      setOpenRecipe(null);
    }
  }, [dataset, openRecipe]);

  const toggleCondition = (id: string) => {
    setSelectedConditionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleMedication = (id: string) => {
    setSelectedMedicationIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const evaluatedRecipes = useMemo(() => {
    return dataset.recipes
      .map((recipe) => ({
        recipe,
        evaluation: evaluateRecipeSafety(
          recipe,
          selectedConditionIds,
          selectedMedicationIds,
          dataset.interactions,
          dataset.conditions,
        ),
      }))
      .filter((item) =>
        hideExcluded ? item.evaluation.status !== 'excluded' : true,
      );
  }, [
    dataset.recipes,
    dataset.interactions,
    dataset.conditions,
    selectedConditionIds,
    selectedMedicationIds,
    hideExcluded,
  ]);

  return (
    <div className="space-y-6">
      <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E8E2D7] pb-5">
          <div>
            <p className="text-xs font-medium text-[#8A5A32]">
              ركيزة Brunchy الذكية · وصفات فطور وغداء متأخر معايرة الماكروز
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1D2420] mt-1">
              وجبات علاجية بطعم حقيقي واستبعاد تلقائي للممنوعات
            </h1>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1D2420] cursor-pointer">
            <input
              type="checkbox"
              checked={hideExcluded}
              onChange={(e) => setHideExcluded(e.target.checked)}
              className="w-4 h-4 accent-[#183D2E]"
            />
            <span>إخفاء الوصفات المستبعدة تلقائياً</span>
          </label>
        </div>

        {/* Interactive Condition & Medication Filter Bar */}
        <div className="bg-[#F2EFE9] border border-[#DDD5C7] rounded-xl p-4 space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#57635B]">
              محاكاة التصفية حسب الحالة الصحية:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {dataset.conditions.map((cond) => {
                const active = selectedConditionIds.includes(cond.id);
                return (
                  <button
                    key={cond.id}
                    type="button"
                    onClick={() => toggleCondition(cond.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#183D2E] text-[#FAF8F4] border-[#183D2E]'
                        : 'bg-[#FFFFFF] text-[#1D2420] border-[#DDD5C7] hover:bg-[#FAF8F4]'
                    }`}
                  >
                    {cond.nameAr}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#DDD5C7]">
            <p className="text-xs font-semibold text-[#57635B]">
              فحص الأمان مع الأدوية النشطة:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {dataset.medications.map((med) => {
                const active = selectedMedicationIds.includes(med.id);
                return (
                  <button
                    key={med.id}
                    type="button"
                    onClick={() => toggleMedication(med.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#8A5A32] text-[#FAF8F4] border-[#8A5A32]'
                        : 'bg-[#FFFFFF] text-[#1D2420] border-[#DDD5C7] hover:bg-[#FAF8F4]'
                    }`}
                  >
                    {med.nameAr}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Recipes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {evaluatedRecipes.map(({ recipe, evaluation }) => {
            const hasPhoto = Boolean(recipe.imageUrl) && !brokenImages[recipe.id];
            return (
              <article
                key={recipe.id}
                className={`border rounded-2xl overflow-hidden flex flex-col justify-between transition-colors ${
                  evaluation.status === 'excluded'
                    ? 'bg-[#FAF8F4]/70 border-[#E5BABA] opacity-85'
                    : 'bg-[#FAF8F4] border-[#DDD5C7]'
                }`}
              >
                <div>
                  {/* Image or Botanical Typographic Card */}
                  <div className="aspect-[4/3] bg-[#183D2E] overflow-hidden relative">
                    {hasPhoto ? (
                      <img
                        src={recipe.imageUrl}
                        alt={recipe.titleAr}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => ({
                            ...prev,
                            [recipe.id]: true,
                          }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#183D2E] via-[#214B39] to-[#7A4F2B] p-6 flex flex-col justify-between text-[#FAF8F4]">
                        <Utensils className="w-7 h-7 text-[#EDE6DA]" />
                        <div>
                          <p className="text-xs text-[#D6E4DD]">
                            وصفة Brunchy علاجية معايرة
                          </p>
                          <p className="text-lg font-bold mt-1 leading-snug">
                            {recipe.titleAr}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-5 space-y-3">
                    {/* Unboxed Metadata Line + Semantic Safety Label */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-[#57635B] tabular-nums">
                        {recipe.prepMinutes} دقيقة · {recipe.calories} kcal
                      </span>

                      {evaluation.status === 'safe' && (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>آمن لملفك</span>
                        </span>
                      )}
                      {evaluation.status === 'caution' && (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#B45309]">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>بتوقيت أو تعديل</span>
                        </span>
                      )}
                      {evaluation.status === 'excluded' && (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#B91C1C]">
                          <ShieldAlert className="w-3.5 h-3.5" />
                          <span>مستبعد تلقائياً</span>
                        </span>
                      )}
                    </div>

                    <h2 className="text-base font-bold text-[#1D2420] leading-snug">
                      {recipe.titleAr}
                    </h2>
                    <p className="text-xs text-[#57635B] leading-relaxed">
                      {recipe.subtitleAr}
                    </p>

                    {(evaluation.reasons.length > 0 ||
                      evaluation.timingNotes.length > 0) && (
                      <div className="pt-2.5 border-t border-[#E8E2D7] text-xs space-y-1">
                        {evaluation.reasons.map((r) => (
                          <p
                            key={r}
                            className={`font-medium ${
                              evaluation.status === 'excluded'
                                ? 'text-[#B91C1C]'
                                : 'text-[#B45309]'
                            }`}
                          >
                            {r}
                          </p>
                        ))}
                        {evaluation.timingNotes.map((t) => (
                          <p key={t} className="text-[#B45309] font-medium">
                            {t}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-5 pb-5 space-y-4">
                  {/* Tabular Macros Row */}
                  <div className="grid grid-cols-4 gap-2 pt-3 border-t border-[#E8E2D7] text-center">
                    <div>
                      <p className="text-[11px] text-[#57635B]">بروتين</p>
                      <p dir="ltr" className="text-sm font-bold font-mono-tabular text-[#1D2420]">
                        {recipe.proteinG}g
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#57635B]">كارب</p>
                      <p dir="ltr" className="text-sm font-bold font-mono-tabular text-[#1D2420]">
                        {recipe.carbsG}g
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#57635B]">ألياف</p>
                      <p dir="ltr" className="text-sm font-bold font-mono-tabular text-[#1D2420]">
                        {recipe.fiberG}g
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#57635B]">دهون</p>
                      <p dir="ltr" className="text-sm font-bold font-mono-tabular text-[#1D2420]">
                        {recipe.healthyFatG}g
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setOpenRecipe(recipe)}
                      className="flex-1 py-2 px-3 bg-[#183D2E] hover:bg-[#112C21] text-[#FAF8F4] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
                    >
                      عرض المكونات والتحضير
                    </button>
                    <button
                      type="button"
                      onClick={() => onLogRecipeInTracker(recipe.titleAr)}
                      className="py-2 px-3 border border-[#DDD5C7] bg-[#FFFFFF] hover:bg-[#F2EFE9] text-[#1D2420] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      إضافة إلى سجلي اليوم
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Recipe Detail Dialog */}
      {openRecipe && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="recipe-modal-title"
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div className="bg-[#FAF8F4] border border-[#DDD5C7] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#DDD5C7] pb-4">
              <div>
                <p className="text-xs text-[#8A5A32] font-medium tabular-nums">
                  وصفة Brunchy معايرة · {openRecipe.prepMinutes} دقيقة ·{' '}
                  {openRecipe.calories} kcal
                </p>
                <h2
                  id="recipe-modal-title"
                  className="text-xl sm:text-2xl font-bold text-[#1D2420] mt-1"
                >
                  {openRecipe.titleAr}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpenRecipe(null)}
                aria-label="إغلاق تفاصيل الوصفة"
                className="p-2 rounded-lg border border-[#DDD5C7] bg-[#FFFFFF] hover:bg-[#F2EFE9] text-[#1D2420]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#1D2420]">المكونات النظيفة:</h3>
              <ul className="space-y-1.5 text-sm text-[#1D2420] bg-[#FFFFFF] border border-[#DDD5C7] rounded-xl p-4">
                {openRecipe.cleanIngredientsAr.map((ing) => (
                  <li key={ing} className="flex items-center gap-2">
                    <span className="text-[#183D2E] font-bold">·</span>
                    <span>{ing}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#1D2420]">خطوات التحضير:</h3>
              <ol className="space-y-2 text-sm text-[#1D2420] list-decimal list-inside bg-[#FFFFFF] border border-[#DDD5C7] rounded-xl p-4">
                {openRecipe.stepsAr.map((stepText) => (
                  <li key={stepText} className="leading-relaxed">
                    {stepText}
                  </li>
                ))}
              </ol>
            </div>

            <div className="bg-[#F2EFE9] border border-[#DDD5C7] rounded-xl p-4 space-y-2">
              <div>
                <h3 className="text-xs font-bold text-[#8A5A32]">الأساس السريري للوجبة:</h3>
                <p className="text-sm text-[#1D2420] leading-relaxed mt-0.5">
                  {openRecipe.clinicalRationaleAr}
                </p>
              </div>
              {openRecipe.swapsNoteAr && (
                <div className="pt-2 border-t border-[#DDD5C7]">
                  <h3 className="text-xs font-bold text-[#183D2E]">ملاحظة التبديل الذكي:</h3>
                  <p className="text-sm text-[#1D2420] leading-relaxed mt-0.5">
                    {openRecipe.swapsNoteAr}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  onLogRecipeInTracker(openRecipe.titleAr);
                  setOpenRecipe(null);
                }}
                className="px-5 py-2.5 bg-[#183D2E] hover:bg-[#112C21] text-[#FAF8F4] text-sm font-semibold rounded-xl"
              >
                إضافة إلى سجلي اليوم
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
