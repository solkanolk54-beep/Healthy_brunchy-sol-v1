import {
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  Search,
  ShieldAlert,
  UtensilsCrossed,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ClinicalDataset, IntakeProfile, WorkspaceTab } from '../types/clinical';
import { generatePersonalizedProtocol } from '../utils/clinicalEngine';

interface IntakeSmartFlowProps {
  dataset: ClinicalDataset;
  activeProfile: IntakeProfile | null;
  onApplyProfile: (profile: IntakeProfile | null) => void;
  onNavigate: (tab: WorkspaceTab) => void;
}

const GOALS_LIST = [
  'استقرار سكر الدم والطاقة الصباحية',
  'تهدئة القولون وتقليل الانتفاخ والالتهاب',
  'تأمين التوقيت الآمن بين الغذاء والأدوية اليومية',
  'رفع البروتين النظيف مع وجبات Brunchy سريعة التحضير',
];

export function IntakeSmartFlow({
  dataset,
  activeProfile,
  onApplyProfile,
  onNavigate,
}: IntakeSmartFlowProps) {
  const defaultCondId = dataset.conditions[0]?.id ?? '';
  const [step, setStep] = useState<1 | 2 | 3 | 4>(activeProfile ? 4 : 1);
  const [acceptedDisclaimer, setAcceptedDisclaimer] = useState(
    activeProfile?.acceptedMedicalDisclaimer ?? false,
  );
  const [primaryConditionId, setPrimaryConditionId] = useState(
    activeProfile?.primaryConditionId ?? defaultCondId,
  );
  const [comorbidityIds, setComorbidityIds] = useState<string[]>(
    activeProfile?.comorbidityIds ?? [],
  );
  const [medicationIds, setMedicationIds] = useState<string[]>(
    activeProfile?.medicationIds ?? [],
  );
  const [goalAr, setGoalAr] = useState(activeProfile?.goalAr ?? GOALS_LIST[0]);
  const [conditionQuery, setConditionQuery] = useState('');
  const [stepError, setStepError] = useState('');

  const filteredConditions = useMemo(() => {
    const q = conditionQuery.trim().toLowerCase();
    if (!q) return dataset.conditions;
    return dataset.conditions.filter(
      (c) =>
        c.nameAr.toLowerCase().includes(q) ||
        c.groupAr.toLowerCase().includes(q) ||
        c.clinicalSummaryAr.toLowerCase().includes(q),
    );
  }, [dataset.conditions, conditionQuery]);

  const toggleComorbidity = (id: string) => {
    if (id === primaryConditionId) return;
    setComorbidityIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleMedication = (id: string) => {
    setMedicationIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleResetFlow = () => {
    setAcceptedDisclaimer(false);
    setPrimaryConditionId(defaultCondId);
    setComorbidityIds([]);
    setMedicationIds([]);
    setGoalAr(GOALS_LIST[0]);
    setConditionQuery('');
    setStepError('');
    setStep(1);
    onApplyProfile(null);
  };

  const handleStep1Next = () => {
    if (!acceptedDisclaimer) {
      setStepError('يرجى تأكيد قراءة إخلاء المسؤولية الطبية للمتابعة.');
      return;
    }
    setStepError('');
    setComorbidityIds((prev) => prev.filter((c) => c !== primaryConditionId));
    setStep(2);
  };

  const handleGenerateProtocol = () => {
    const profile: IntakeProfile = {
      primaryConditionId,
      comorbidityIds,
      medicationIds,
      goalAr,
      acceptedMedicalDisclaimer: acceptedDisclaimer,
      generatedAt: new Date().toISOString().slice(0, 10),
    };
    onApplyProfile(profile);
    setStep(4);
  };

  const currentProfile: IntakeProfile = {
    primaryConditionId,
    comorbidityIds,
    medicationIds,
    goalAr,
    acceptedMedicalDisclaimer: acceptedDisclaimer,
    generatedAt: new Date().toISOString().slice(0, 10),
  };

  const protocol =
    step === 4
      ? generatePersonalizedProtocol(
          currentProfile,
          dataset.conditions,
          dataset.medications,
          dataset.interactions,
          dataset.recipes,
          dataset.substitutes,
        )
      : null;

  return (
    <div className="space-y-8">
      <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#8A5A32]">
              التشخيص التمهيدي الموجّه · Intake Smart Flow
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1D2420] mt-1">
              بناء المسار الغذائي المخصص وفحص التعارض الدوائي
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="مراحل التشخيص"
              className="flex flex-wrap items-center gap-1 p-1 bg-[#F2EFE9] rounded-xl border border-[#DDD5C7] max-w-full"
            >
              {[
                { id: 1, label: '1. الحالة الأساسية' },
                { id: 2, label: '2. المرافقات والأدوية' },
                { id: 3, label: '3. الهدف الغذائي' },
                { id: 4, label: '4. البروتوكول' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={item.id > 1 && !acceptedDisclaimer}
                  onClick={() => {
                    if (item.id === 4 && !acceptedDisclaimer) return;
                    setStep(item.id as 1 | 2 | 3 | 4);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    step === item.id
                      ? 'bg-[#183D2E] text-[#FAF8F4]'
                      : 'text-[#57635B] hover:text-[#1D2420] disabled:opacity-40'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleResetFlow}
              className="px-3 py-2 text-xs font-semibold border border-[#DDD5C7] bg-[#FAF8F4] hover:bg-[#EDE6DA] text-[#1D2420] rounded-xl inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#8A5A32]" />
              <span>البدء من جديد</span>
            </button>
          </div>
        </div>

        {/* Mandatory Clinical Disclaimer */}
        <div className="bg-[#F2EFE9] border border-[#DDD5C7] rounded-xl p-4 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-[#8A5A32] shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm text-[#1D2420]">
            <p className="font-semibold">إخلاء مسؤولية طبي وتنظيمي إلزامي</p>
            <p className="text-[#57635B] leading-relaxed">
              تُعد منصة SOL NutriCare (by Healthy Brunchy SOL+) أداة إرشادية وتنظيمية للتغذية العلاجية وفحص التداخلات المرجعية؛ وهي لا تُغني عن استشارة الطبيب المعالج أو الصيدلي السريري، ولا يجوز تعديل جرعات الأدوية بناءً على التوصيات الآلية وحدها.
            </p>
          </div>
        </div>

        {/* Step 1 */}
        {step === 1 && (
          <div className="space-y-6 pt-2">
            <label className="flex items-start gap-3 p-4 rounded-xl border border-[#DDD5C7] bg-[#FAF8F4] cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedDisclaimer}
                onChange={(e) => {
                  setAcceptedDisclaimer(e.target.checked);
                  if (e.target.checked) setStepError('');
                }}
                className="mt-1 w-4 h-4 accent-[#183D2E]"
              />
              <span className="text-sm font-medium text-[#1D2420]">
                أقرّ بأنني قرأت وفهمت الإخلاء الطبي وأستخدم المسار كأداة إرشاد غذائي وتنظيم مبدئي للمتابعة مع المختص.
              </span>
            </label>

            {stepError && (
              <p role="alert" className="text-sm font-medium text-[#B91C1C]">
                {stepError}
              </p>
            )}

            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#1D2420]">
                  اختر الحالة الصحية الأساسية:
                </h2>
                <div className="relative sm:w-72">
                  <label htmlFor="intake-cond-search" className="sr-only">
                    بحث سريع في الحالات الصحية
                  </label>
                  <Search className="w-4 h-4 text-[#57635B] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="intake-cond-search"
                    type="search"
                    value={conditionQuery}
                    onChange={(e) => setConditionQuery(e.target.value)}
                    placeholder="ابحث عن حالة (سكري، سيلياك، تكيس)..."
                    className="w-full pr-9 pl-3 py-2 text-xs bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl text-[#1D2420]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredConditions.map((cond) => {
                  const selected = primaryConditionId === cond.id;
                  return (
                    <button
                      key={cond.id}
                      type="button"
                      onClick={() => setPrimaryConditionId(cond.id)}
                      className={`text-right p-4 rounded-xl border transition-colors duration-150 ${
                        selected
                          ? 'bg-[#183D2E] text-[#FAF8F4] border-[#183D2E]'
                          : 'bg-[#FAF8F4] text-[#1D2420] border-[#DDD5C7] hover:bg-[#F2EFE9]'
                      }`}
                    >
                      <p className="text-sm font-semibold">{cond.nameAr}</p>
                      <p
                        className={`text-xs mt-1 ${
                          selected ? 'text-[#D6E4DD]' : 'text-[#57635B]'
                        }`}
                      >
                        {cond.groupAr}
                      </p>
                    </button>
                  );
                })}
                {filteredConditions.length === 0 && (
                  <p className="col-span-full text-sm text-[#57635B] py-4">
                    لا توجد حالة مطابقة لبحثك.
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleStep1Next}
                className="px-6 py-2.5 bg-[#183D2E] hover:bg-[#112C21] text-[#FAF8F4] text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                التالي: الحالات المرافقة والأدوية
              </button>
            </div>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="space-y-6 pt-2">
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-[#1D2420]">
                هل توجد حالات صحية مرافقة؟ (اختيار متعدد)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {dataset.conditions
                  .filter((c) => c.id !== primaryConditionId)
                  .map((cond) => {
                    const selected = comorbidityIds.includes(cond.id);
                    return (
                      <button
                        key={cond.id}
                        type="button"
                        onClick={() => toggleComorbidity(cond.id)}
                        className={`text-right p-3.5 rounded-xl border transition-colors ${
                          selected
                            ? 'bg-[#EDE6DA] border-[#8A5A32] text-[#1D2420]'
                            : 'bg-[#FAF8F4] border-[#DDD5C7] text-[#1D2420] hover:bg-[#F2EFE9]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold">{cond.nameAr}</span>
                          <span className="text-xs font-mono-tabular text-[#8A5A32]">
                            {selected ? 'مضاف' : '+'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-lg font-bold text-[#1D2420]">
                الأدوية التي تتناولها حالياً (لفحص التداخل الغذائي–الدوائي):
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {dataset.medications.map((med) => {
                  const selected = medicationIds.includes(med.id);
                  return (
                    <button
                      key={med.id}
                      type="button"
                      onClick={() => toggleMedication(med.id)}
                      className={`text-right p-4 rounded-xl border transition-colors ${
                        selected
                          ? 'bg-[#183D2E] text-[#FAF8F4] border-[#183D2E]'
                          : 'bg-[#FAF8F4] text-[#1D2420] border-[#DDD5C7] hover:bg-[#F2EFE9]'
                      }`}
                    >
                      <p className="text-sm font-semibold">{med.nameAr}</p>
                      <p
                        className={`text-xs mt-1 ${
                          selected ? 'text-[#D6E4DD]' : 'text-[#57635B]'
                        }`}
                      >
                        {med.drugClassAr} · {med.genericName}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2.5 border border-[#DDD5C7] bg-[#FAF8F4] text-[#1D2420] text-sm font-medium rounded-xl hover:bg-[#F2EFE9] whitespace-nowrap shrink-0"
              >
                رجوع
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-6 py-2.5 bg-[#183D2E] hover:bg-[#112C21] text-[#FAF8F4] text-sm font-semibold rounded-xl whitespace-nowrap shrink-0"
              >
                التالي: الهدف العملي
              </button>
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div className="space-y-6 pt-2">
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-[#1D2420]">
                ما الأولوية العملية في وجباتك اليومية؟
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {GOALS_LIST.map((goal) => {
                  const selected = goalAr === goal;
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => setGoalAr(goal)}
                      className={`text-right p-4 rounded-xl border transition-colors ${
                        selected
                          ? 'bg-[#183D2E] text-[#FAF8F4] border-[#183D2E]'
                          : 'bg-[#FAF8F4] text-[#1D2420] border-[#DDD5C7] hover:bg-[#F2EFE9]'
                      }`}
                    >
                      <p className="text-sm font-semibold">{goal}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2.5 border border-[#DDD5C7] bg-[#FAF8F4] text-[#1D2420] text-sm font-medium rounded-xl hover:bg-[#F2EFE9] whitespace-nowrap shrink-0"
              >
                رجوع
              </button>
              <button
                type="button"
                onClick={handleGenerateProtocol}
                className="px-6 py-2.5 bg-[#183D2E] hover:bg-[#112C21] text-[#FAF8F4] text-sm font-semibold rounded-xl whitespace-nowrap shrink-0"
              >
                توليد البروتوكول المخصص
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Generated Protocol */}
        {step === 4 && protocol && (
          <div className="space-y-6 pt-2">
            <div className="bg-[#F2EFE9] border border-[#DDD5C7] rounded-xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[#8A5A32] font-medium">
                    تم تفعيل الملف الصحي المخصص في المنصة
                  </p>
                  <h2 className="text-xl font-bold text-[#1D2420] mt-1">
                    {protocol.activeConditionNamesAr.join(' + ')}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 border border-[#DDD5C7] bg-[#FFFFFF] text-xs font-semibold text-[#1D2420] rounded-lg hover:bg-[#FAF8F4] whitespace-nowrap shrink-0"
                >
                  تعديل التشخيص
                </button>
              </div>
              <p className="text-sm text-[#57635B]">
                الهدف المختار: <span className="text-[#1D2420] font-medium">{goalAr}</span>
                {protocol.activeMedicationNamesAr.length > 0 && (
                  <span>
                    {' '}
                    · الأدوية المراقَبة: {protocol.activeMedicationNamesAr.join('، ')}
                  </span>
                )}
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-[#1D2420]">
                تنبيهات التداخل الغذائي–الدوائي لملفك ({protocol.interactions.length})
              </h3>
              {protocol.interactions.length === 0 ? (
                <p className="text-sm text-[#57635B] bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl p-4">
                  لم يتم تحديد أدوية مقيدة؛ جميع قواعد السلامة الغذائية العامة مفعلة.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {protocol.interactions.map((inter) => (
                    <div
                      key={inter.id}
                      className="bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#1D2420]">
                          {inter.foodOrHerbAr}
                        </p>
                        <span
                          className={`text-xs font-semibold inline-flex items-center gap-1 shrink-0 ${
                            inter.severity === 'contraindicated'
                              ? 'text-[#B91C1C]'
                              : inter.severity === 'caution_timed'
                                ? 'text-[#B45309]'
                                : 'text-[#15803D]'
                          }`}
                        >
                          {inter.severity === 'contraindicated' && (
                            <>
                              <ShieldAlert className="w-3.5 h-3.5" />
                              <span>تجنب تام</span>
                            </>
                          )}
                          {inter.severity === 'caution_timed' && (
                            <>
                              <AlertTriangle className="w-3.5 h-3.5" />
                              <span>حذر – توقيت محدد</span>
                            </>
                          )}
                          {inter.severity === 'safe' && (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>آمن</span>
                            </>
                          )}
                        </span>
                      </div>
                      <p className="text-xs text-[#57635B] leading-relaxed">
                        {inter.timingRuleAr}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#1D2420]">
                    وجبات Brunchy الآمنة مباشرة ({protocol.safeRecipes.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => onNavigate('recipes')}
                    className="text-xs font-semibold text-[#183D2E] hover:underline"
                  >
                    فتح مكتبة الوصفات
                  </button>
                </div>
                <ul className="space-y-2 text-sm">
                  {protocol.safeRecipes.map((rec) => (
                    <li
                      key={rec.id}
                      className="flex items-center justify-between gap-3 py-2 border-b border-[#E8E2D7] last:border-b-0"
                    >
                      <span className="font-medium text-[#1D2420]">{rec.titleAr}</span>
                      <span className="text-xs font-mono-tabular text-[#57635B] shrink-0">
                        {rec.calories} kcal
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#1D2420]">
                    وصفات مستبعدة أو تتطلب تعديلاً ({protocol.cautionRecipes.length + protocol.excludedRecipes.length})
                  </h3>
                  <UtensilsCrossed className="w-4 h-4 text-[#8A5A32]" />
                </div>
                {protocol.cautionRecipes.length + protocol.excludedRecipes.length === 0 ? (
                  <p className="text-sm text-[#57635B]">
                    جميع وصفات Brunchy متوافقة تماماً مع حالتك الحالية.
                  </p>
                ) : (
                  <ul className="space-y-2 text-sm">
                    {protocol.excludedRecipes.map(({ recipe, evaluation }) => (
                      <li
                        key={recipe.id}
                        className="py-2 border-b border-[#E8E2D7] last:border-b-0 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-[#1D2420]">
                            {recipe.titleAr}
                          </span>
                          <span className="text-xs font-semibold text-[#B91C1C]">
                            مستبعد تلقائياً
                          </span>
                        </div>
                        <p className="text-xs text-[#57635B]">
                          {evaluation.reasons[0]}
                        </p>
                      </li>
                    ))}
                    {protocol.cautionRecipes.map(({ recipe, evaluation }) => (
                      <li
                        key={recipe.id}
                        className="py-2 border-b border-[#E8E2D7] last:border-b-0 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-[#1D2420]">
                            {recipe.titleAr}
                          </span>
                          <span className="text-xs font-semibold text-[#B45309]">
                            يتطلب توقيتاً/تعديلاً
                          </span>
                        </div>
                        <p className="text-xs text-[#57635B]">
                          {evaluation.timingNotes[0] || evaluation.reasons[0]}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('recipes')}
                className="px-5 py-2.5 bg-[#183D2E] hover:bg-[#112C21] text-[#FAF8F4] text-sm font-semibold rounded-xl whitespace-nowrap shrink-0"
              >
                الانتقال لوصفات Brunchy المفلترة
              </button>
              <button
                type="button"
                onClick={() => onNavigate('substitutes')}
                className="px-5 py-2.5 border border-[#DDD5C7] bg-[#FFFFFF] hover:bg-[#F2EFE9] text-[#1D2420] text-sm font-medium rounded-xl whitespace-nowrap shrink-0"
              >
                استعراض بدائل المكونات الآمنة
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
