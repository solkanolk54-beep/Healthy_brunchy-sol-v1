import { ArrowLeft, BookOpen, ShieldCheck, Utensils } from 'lucide-react';
import { useEffect, useState } from 'react';
import { HERO_BRUNCHY_IMAGE } from '../data/clinicalMatrix';
import { HealthCondition, IntakeProfile, WorkspaceTab } from '../types/clinical';

interface OverviewHeroProps {
  conditions: HealthCondition[];
  activeProfile: IntakeProfile | null;
  onNavigate: (tab: WorkspaceTab) => void;
  onQuickSelectCondition: (conditionId: string) => void;
}

export function OverviewHero({
  conditions,
  activeProfile,
  onNavigate,
  onQuickSelectCondition,
}: OverviewHeroProps) {
  const [selectedCondition, setSelectedCondition] = useState<HealthCondition>(
    conditions[0],
  );
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!conditions.some((c) => c.id === selectedCondition?.id)) {
      if (conditions[0]) setSelectedCondition(conditions[0]);
    }
  }, [conditions, selectedCondition?.id]);

  const activePrimaryName = activeProfile
    ? conditions.find((c) => c.id === activeProfile.primaryConditionId)?.nameAr
    : null;

  return (
    <div className="space-y-12">
      {/* Split Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 bg-[#FFFFFF] border border-[#DDD5C7] rounded-2xl p-6 sm:p-10 flex flex-col justify-between gap-8">
          <div className="space-y-5">
            <p className="text-xs font-medium text-[#8A5A32]">
              <span dir="ltr" className="font-semibold text-[#183D2E]">
                SOL NutriCare
              </span>{' '}
              <span dir="ltr">by Healthy Brunchy SOL+</span> · منصة التغذية العلاجية المرجعية v1
            </p>

            <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold leading-tight text-[#1D2420] headline-balance">
              تغذية علاجية محسوبة ودقيقة، بطعم حقيقي وتجربة تفاعلية — لا نصائح عامة ولا حرمان.
            </h1>

            <p className="text-base leading-relaxed text-[#57635B] max-w-2xl">
              منظومة سريرية عربية تربط بين {conditions.length} فئات صحية معتمدة، ومؤشر التداخل الغذائي–الدوائي، ومكتبة البدائل الفورية، ووجبات Brunchy المعايَرة السعرات والماكروز مع استبعاد تلقائي للمكونات المحظورة.
            </p>

            {activePrimaryName && (
              <div className="bg-[#F2EFE9] border border-[#DDD5C7] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm text-[#1D2420]">
                  <span className="font-semibold">الملف الصحي النشط:</span>{' '}
                  <span>{activePrimaryName}</span>
                  {activeProfile && activeProfile.medicationIds.length > 0 && (
                    <span className="text-[#57635B]">
                      {' '}
                      · {activeProfile.medicationIds.length} أدوية مراقَبة
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('recipes')}
                  className="text-xs font-semibold text-[#183D2E] hover:underline whitespace-nowrap shrink-0"
                >
                  عرض وصفاتك الآمنة
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('intake')}
              className="px-6 py-3 bg-[#183D2E] hover:bg-[#112C21] text-[#FAF8F4] text-sm font-semibold rounded-xl transition-colors duration-150 inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>ابدأ التشخيص الموجّه</span>
              <ArrowLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('blueprint')}
              className="px-5 py-3 border border-[#DDD5C7] bg-[#FAF8F4] hover:bg-[#EDE6DA] text-[#1D2420] text-sm font-medium rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              استعراض خارطة التنفيذ v1
            </button>
          </div>
        </div>

        {/* Hero Visual Anchor */}
        <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#DDD5C7] bg-[#183D2E] min-h-[280px] relative">
          {!imgError ? (
            <img
              src={HERO_BRUNCHY_IMAGE}
              alt="مائدة فطور علاجي صحي من الشوفان والأفوكادو والبيض وزيت الزيتون البكر على طاولة خشب طبيعي"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-full min-h-[320px] bg-gradient-to-br from-[#183D2E] via-[#224C3A] to-[#8A5A32] p-8 flex flex-col justify-end text-[#FAF8F4]">
              <Utensils className="w-10 h-10 mb-4 opacity-80" />
              <p className="text-xl font-semibold">ركيزة Brunchy العلاجية</p>
              <p className="text-sm text-[#EDE6DA] mt-1">
                حبوب كاملة، زيت زيتون بكر، وبروتينات نظيفة معايرة الماكروز.
              </p>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-6 text-[#FAF8F4]">
            <p className="text-xs text-[#EDE6DA]">
              مكونات نظيفة · زيت زيتون بكر · حبوب كاملة خالية من التضارب الدوائي
            </p>
            <p className="text-base font-semibold mt-1">
              وجبات Brunchy المعايَرة بالماكروز والمفلترة آلياً حسب حالتك وأدويتك
            </p>
          </div>
        </div>
      </section>

      {/* 4-Column Capability Strip */}
      <section
        aria-label="المرتكزات الوظيفية الأربعة"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <button
          type="button"
          onClick={() => onNavigate('interactions')}
          className="text-right bg-[#FFFFFF] border border-[#DDD5C7] hover:border-[#183D2E] rounded-xl p-5 transition-colors duration-150"
        >
          <p className="text-xs text-[#8A5A32] font-medium">01 · السلامة الدوائية</p>
          <p className="text-base font-semibold text-[#1D2420] mt-1">
            مؤشر التداخل الغذائي–الدوائي
          </p>
          <p className="text-sm text-[#57635B] mt-2 leading-relaxed">
            تصنيف ثلاثي واضح (آمن / حذر – توقيت / تجنب تام) مع المرجع العلمي.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('substitutes')}
          className="text-right bg-[#FFFFFF] border border-[#DDD5C7] hover:border-[#183D2E] rounded-xl p-5 transition-colors duration-150"
        >
          <p className="text-xs text-[#8A5A32] font-medium">02 · البدائل الذكية</p>
          <p className="text-base font-semibold text-[#1D2420] mt-1">
            مكتبة البدائل الفورية
          </p>
          <p className="text-sm text-[#57635B] mt-2 leading-relaxed">
            استبدال فوري للخبز والسكر والحليب والدقيق مع بيان متى يكون آمناً أو محذوراً.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('recipes')}
          className="text-right bg-[#FFFFFF] border border-[#DDD5C7] hover:border-[#183D2E] rounded-xl p-5 transition-colors duration-150"
        >
          <p className="text-xs text-[#8A5A32] font-medium">03 · التطبيق العملي</p>
          <p className="text-base font-semibold text-[#1D2420] mt-1">
            وصفات Brunchy المعايَرة
          </p>
          <p className="text-sm text-[#57635B] mt-2 leading-relaxed">
            فطور وغداء متأخر محسوب الماكروز يستبعد تلقائياً المكونات المحظورة لحالتك.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('tracker')}
          className="text-right bg-[#FFFFFF] border border-[#DDD5C7] hover:border-[#183D2E] rounded-xl p-5 transition-colors duration-150"
        >
          <p className="text-xs text-[#8A5A32] font-medium">04 · المتابعة الحيوية</p>
          <p className="text-base font-semibold text-[#1D2420] mt-1">
            سجل الأعراض والطاقة
          </p>
          <p className="text-sm text-[#57635B] mt-2 leading-relaxed">
            ربط الوجبات والبدائل بمستوى الطاقة والهضم (1–5) عبر رسوم بيانية.
          </p>
        </button>
      </section>

      {/* Expanded Condition Matrix Explorer */}
      {selectedCondition && (
        <section className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E8E2D7] pb-5">
            <div>
              <p className="text-xs text-[#8A5A32] font-medium tabular-nums">
                المحور المرضي الموسّع · {conditions.length} فئات سريرية معتمدة
              </p>
              <h2 className="text-2xl font-bold text-[#1D2420] mt-1">
                مصفوفة الحالات الصحية والمحددات الغذائية
              </h2>
            </div>
            <p className="text-sm text-[#57635B]">
              اختر أي حالة لاستعراض محورها العلاجي أو تفعيلها في محرك البدائل.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {conditions.map((cond) => {
                const active = selectedCondition.id === cond.id;
                return (
                  <button
                    key={cond.id}
                    type="button"
                    onClick={() => setSelectedCondition(cond)}
                    className={`text-right px-4 py-3 rounded-xl border transition-colors duration-150 flex items-center justify-between gap-3 ${
                      active
                        ? 'bg-[#183D2E] text-[#FAF8F4] border-[#183D2E]'
                        : 'bg-[#FAF8F4] text-[#1D2420] border-[#DDD5C7] hover:bg-[#F2EFE9]'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold">{cond.nameAr}</p>
                      <p
                        className={`text-xs mt-0.5 ${
                          active ? 'text-[#D6E4DD]' : 'text-[#57635B]'
                        }`}
                      >
                        {cond.groupAr}
                      </p>
                    </div>
                    <span
                      className={`text-xs shrink-0 ${
                        active ? 'text-[#EDE6DA]' : 'text-[#8A5A32]'
                      }`}
                    >
                      عرض
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 bg-[#F2EFE9] border border-[#DDD5C7] rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#8A5A32] font-medium">
                    {selectedCondition.groupAr} · {selectedCondition.slug}
                  </p>
                  <h3 className="text-xl font-bold text-[#1D2420] mt-1">
                    {selectedCondition.nameAr}
                  </h3>
                </div>
                <ShieldCheck className="w-6 h-6 text-[#183D2E] shrink-0" />
              </div>

              <p className="text-sm sm:text-base text-[#1D2420] leading-relaxed">
                {selectedCondition.clinicalSummaryAr}
              </p>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#57635B]">
                  الركائز الغذائية الأساسية للبروتوكول:
                </p>
                <ul className="space-y-1.5 text-sm text-[#1D2420]">
                  {selectedCondition.keyDietaryFocusAr.map((focus) => (
                    <li key={focus} className="flex items-center gap-2">
                      <span className="text-[#183D2E] font-bold">·</span>
                      <span>{focus}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {selectedCondition.commonRestrictionsAr.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#DDD5C7]">
                  <p className="text-xs font-semibold text-[#8A5A32]">
                    القيود والمحظورات الشائعة:
                  </p>
                  <ul className="space-y-1 text-xs text-[#1D2420]">
                    {selectedCondition.commonRestrictionsAr.map((res) => (
                      <li key={res} className="flex items-center gap-2">
                        <span className="text-[#8A5A32] font-bold">·</span>
                        <span>{res}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-4 border-t border-[#DDD5C7] flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onQuickSelectCondition(selectedCondition.id)}
                  className="px-4 py-2.5 bg-[#183D2E] hover:bg-[#112C21] text-[#FAF8F4] text-sm font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  عرض بدائل {selectedCondition.nameAr}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('intake')}
                  className="px-4 py-2.5 bg-[#FFFFFF] border border-[#DDD5C7] hover:bg-[#FAF8F4] text-[#1D2420] text-sm font-medium rounded-lg transition-colors duration-150 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-4 h-4 text-[#8A5A32]" />
                  <span>تضمين في التشخيص الموجّه</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
