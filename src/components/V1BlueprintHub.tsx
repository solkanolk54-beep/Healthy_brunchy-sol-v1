import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Code2,
  Copy,
  Database,
  FileJson,
  GitBranch,
  Play,
  RotateCcw,
  Server,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useState } from 'react';
import {
  API_V1_ENDPOINTS,
  ApiV1EndpointSpec,
  DATABASE_SCHEMA_ENTITIES,
  MEDICAL_AUDIT_POINTS_AR,
  POSTGRES_SCHEMA_DDL,
  ROADMAP_FEATURES,
  SIX_WEEK_SPRINT_PLAN,
  USER_FLOWS,
} from '../data/blueprintData';
import { V1_SEED_PACK_BUNDLE } from '../data/clinicalMatrix';
import { ClinicalDataset } from '../types/clinical';
import { SeedValidationResult, validateAndTransformV1Bundle } from '../utils/seedImporter';

type BlueprintSection = 'schema' | 'flows' | 'roadmap' | 'json_seed' | 'api_v1';

interface V1BlueprintHubProps {
  isCustomDataset: boolean;
  activeConditionsCount: number;
  activeRecipesCount: number;
  onImportDataset: (dataset: ClinicalDataset) => void;
  onResetDataset: () => void;
}

export function V1BlueprintHub({
  isCustomDataset,
  activeConditionsCount,
  activeRecipesCount,
  onImportDataset,
  onResetDataset,
}: V1BlueprintHubProps) {
  const [section, setSection] = useState<BlueprintSection>('schema');
  const [selectedEntityId, setSelectedEntityId] = useState(
    DATABASE_SCHEMA_ENTITIES[0].id,
  );
  const [selectedFlowId, setSelectedFlowId] = useState(USER_FLOWS[0].id);
  const [tierFilter, setTierFilter] = useState<'all' | 'v1_must' | 'v1_1' | 'v2'>(
    'all',
  );
  const [showSqlDdl, setShowSqlDdl] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const [jsonText, setJsonText] = useState(() =>
    JSON.stringify(V1_SEED_PACK_BUNDLE, null, 2),
  );
  const [validationResult, setValidationResult] = useState<SeedValidationResult | null>(
    null,
  );

  // Interactive API v1 Explorer State
  const [selectedEndpoint, setSelectedEndpoint] = useState<ApiV1EndpointSpec>(
    API_V1_ENDPOINTS[3], // POST /api/v1/intake/evaluate by default
  );
  const [apiRequestPath, setApiRequestPath] = useState(
    API_V1_ENDPOINTS[3].samplePath,
  );
  const [apiRequestBody, setApiRequestBody] = useState(
    API_V1_ENDPOINTS[3].sampleBody ?? '',
  );
  const [apiLoading, setApiLoading] = useState(false);
  const [apiLiveResponse, setApiLiveResponse] = useState<{
    statusCode: number;
    bodyText: string;
  } | null>(null);

  const selectedEntity =
    DATABASE_SCHEMA_ENTITIES.find((e) => e.id === selectedEntityId) ??
    DATABASE_SCHEMA_ENTITIES[0];
  const selectedFlow =
    USER_FLOWS.find((f) => f.id === selectedFlowId) ?? USER_FLOWS[0];

  const filteredRoadmap = ROADMAP_FEATURES.filter((item) =>
    tierFilter === 'all' ? true : item.tier === tierFilter,
  );

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(POSTGRES_SCHEMA_DDL);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2500);
    } catch {
      // Clipboard API fallback not needed if permission blocked
    }
  };

  const handleValidateAndImport = () => {
    const res = validateAndTransformV1Bundle(jsonText);
    setValidationResult(res);
    if (res.valid && res.dataset) {
      onImportDataset(res.dataset);
    }
  };

  const handleLoadSeedPreset = () => {
    setJsonText(JSON.stringify(V1_SEED_PACK_BUNDLE, null, 2));
    setValidationResult(null);
  };

  const handleSelectEndpoint = (ep: ApiV1EndpointSpec) => {
    setSelectedEndpoint(ep);
    setApiRequestPath(ep.samplePath);
    setApiRequestBody(ep.sampleBody ?? '');
    setApiLiveResponse(null);
  };

  const handleExecuteLiveApi = async () => {
    setApiLoading(true);
    try {
      const normalizedPath = apiRequestPath.startsWith('/api/v1')
        ? apiRequestPath
        : '/api/v1/conditions';
      const res = await fetch(normalizedPath, {
        method: selectedEndpoint.method,
        headers:
          selectedEndpoint.method === 'POST'
            ? { 'Content-Type': 'application/json' }
            : undefined,
        body: selectedEndpoint.method === 'POST' ? apiRequestBody : undefined,
      });
      const text = await res.text();
      let pretty = text;
      try {
        pretty = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        // Keep raw text if not JSON
      }
      setApiLiveResponse({
        statusCode: res.status,
        bodyText: pretty,
      });
    } catch (err) {
      setApiLiveResponse({
        statusCode: 0,
        bodyText: JSON.stringify(
          {
            status: 'error',
            error: err instanceof Error ? err.message : 'تعذر الاتصال بالخادم',
          },
          null,
          2,
        ),
      });
    } finally {
      setApiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E8E2D7] pb-5">
          <div>
            <p className="text-xs font-medium text-[#8A5A32]">
              مخرجات التخطيط الهندسي والسريري · الخارطة التنفيذية للنسخة v1
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1D2420] mt-1">
              مخطط قاعدة البيانات، تدفق الشاشات، واستيراد بيانات v1
            </h1>
          </div>

          <div
            role="tablist"
            aria-label="أقسام خارطة التنفيذ"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#F2EFE9] border border-[#DDD5C7] rounded-xl self-start max-w-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={section === 'schema'}
              onClick={() => setSection('schema')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                section === 'schema'
                  ? 'bg-[#183D2E] text-[#FAF8F4]'
                  : 'text-[#57635B] hover:text-[#1D2420]'
              }`}
            >
              1. مخطط قاعدة البيانات
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={section === 'flows'}
              onClick={() => setSection('flows')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                section === 'flows'
                  ? 'bg-[#183D2E] text-[#FAF8F4]'
                  : 'text-[#57635B] hover:text-[#1D2420]'
              }`}
            >
              2. تدفق الشاشات
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={section === 'roadmap'}
              onClick={() => setSection('roadmap')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                section === 'roadmap'
                  ? 'bg-[#183D2E] text-[#FAF8F4]'
                  : 'text-[#57635B] hover:text-[#1D2420]'
              }`}
            >
              3. النطاق والجدول والحوكمة
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={section === 'json_seed'}
              onClick={() => setSection('json_seed')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                section === 'json_seed'
                  ? 'bg-[#183D2E] text-[#FAF8F4]'
                  : 'text-[#57635B] hover:text-[#1D2420]'
              }`}
            >
              4. قالب واستيراد JSON
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={section === 'api_v1'}
              onClick={() => setSection('api_v1')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                section === 'api_v1'
                  ? 'bg-[#183D2E] text-[#FAF8F4]'
                  : 'text-[#57635B] hover:text-[#1D2420]'
              }`}
            >
              5. واجهات API v1
            </button>
          </div>
        </div>

        {/* Section 1: Database Schema + Full PostgreSQL DDL Viewer */}
        {section === 'schema' && (
          <div className="space-y-6">
            <div className="bg-[#F2EFE9] border border-[#DDD5C7] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[#1D2420]">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-[#183D2E] shrink-0" />
                <span>
                  البنية الرسمية: PostgreSQL 16 (9 جداول علائقية + JSONB + فهارس بحث) + Redis Cache
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="tabular-nums font-semibold text-[#8A5A32]">
                  {DATABASE_SCHEMA_ENTITIES.length} جداول أساسية
                </span>
                <button
                  type="button"
                  onClick={() => setShowSqlDdl((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FFFFFF] border border-[#DDD5C7] hover:bg-[#FAF8F4] text-[#183D2E] font-semibold rounded-lg transition-colors whitespace-nowrap"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>{showSqlDdl ? 'إخفاء SQL DDL' : 'عرض SQL DDL الكامل'}</span>
                </button>
              </div>
            </div>

            {showSqlDdl && (
              <div className="bg-[#183D2E] text-[#FAF8F4] border border-[#183D2E] rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-[#2A5945] flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-medium text-[#D6E4DD]">
                    PostgreSQL Schema DDL (v1) — جاهز للتنفيذ في بيئة الإنتاج
                  </p>
                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FAF8F4] text-[#183D2E] text-xs font-semibold rounded-lg hover:bg-[#F2EFE9] transition-colors"
                  >
                    {copiedSql ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                        <span>تم النسخ</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>نسخ SQL</span>
                      </>
                    )}
                  </button>
                </div>
                <pre
                  dir="ltr"
                  className="p-4 text-xs font-mono-tabular leading-relaxed overflow-x-auto max-h-96 text-[#FAF8F4] text-left"
                >
                  <code>{POSTGRES_SCHEMA_DDL}</code>
                </pre>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Table Selector */}
              <div className="lg:col-span-4 space-y-2 min-w-0">
                {DATABASE_SCHEMA_ENTITIES.map((entity) => {
                  const active = entity.id === selectedEntity.id;
                  return (
                    <button
                      key={entity.id}
                      type="button"
                      onClick={() => setSelectedEntityId(entity.id)}
                      className={`w-full text-right p-4 rounded-xl border transition-colors ${
                        active
                          ? 'bg-[#183D2E] text-[#FAF8F4] border-[#183D2E]'
                          : 'bg-[#FAF8F4] text-[#1D2420] border-[#DDD5C7] hover:bg-[#F2EFE9]'
                      }`}
                    >
                      <p
                        dir="ltr"
                        className={`text-xs font-mono-tabular text-right ${
                          active ? 'text-[#D6E4DD]' : 'text-[#8A5A32]'
                        }`}
                      >
                        {entity.tableName}
                      </p>
                      <p className="text-sm font-bold mt-1">{entity.titleAr}</p>
                    </button>
                  );
                })}
              </div>

              {/* Entity Details */}
              <div className="lg:col-span-8 bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl p-4 sm:p-6 space-y-5 min-w-0">
                <div className="border-b border-[#DDD5C7] pb-4 space-y-1">
                  <p dir="ltr" className="text-xs font-mono-tabular text-[#8A5A32] text-right">
                    TABLE {selectedEntity.tableName}
                  </p>
                  <h2 className="text-xl font-bold text-[#1D2420]">
                    {selectedEntity.titleAr}
                  </h2>
                  <p className="text-sm text-[#57635B] leading-relaxed">
                    {selectedEntity.descriptionAr}
                  </p>
                </div>

                <div className="border border-[#DDD5C7] rounded-xl overflow-x-auto bg-[#FFFFFF]">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-[#F2EFE9] text-[#57635B] border-b border-[#DDD5C7]">
                      <tr>
                        <th className="py-2.5 px-3">الحقل</th>
                        <th className="py-2.5 px-3">النوع</th>
                        <th className="py-2.5 px-3">القيد</th>
                        <th className="py-2.5 px-3">الدور الوظيفي</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E2D7]">
                      {selectedEntity.fields.map((field) => (
                        <tr key={field.name}>
                          <td className="py-2.5 px-3 font-mono-tabular font-semibold text-[#183D2E]" dir="ltr">
                            {field.name}
                          </td>
                          <td className="py-2.5 px-3 font-mono-tabular text-[#57635B]" dir="ltr">
                            {field.type}
                          </td>
                          <td className="py-2.5 px-3 font-mono-tabular text-[#8A5A32]" dir="ltr">
                            {field.constraint || '—'}
                          </td>
                          <td className="py-2.5 px-3 text-[#1D2420]">
                            {field.descriptionAr}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold text-[#57635B]">
                    العلاقات والتخزين المؤقت:
                  </h3>
                  <ul className="space-y-1 text-sm text-[#1D2420]">
                    {selectedEntity.relationsAr.map((rel) => (
                      <li key={rel} className="flex items-center gap-2">
                        <span className="text-[#183D2E] font-bold">·</span>
                        <span>{rel}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Section 2: Screen Flows & Wireframes */}
        {section === 'flows' && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {USER_FLOWS.map((flow) => {
                const active = flow.id === selectedFlow.id;
                return (
                  <button
                    key={flow.id}
                    type="button"
                    onClick={() => setSelectedFlowId(flow.id)}
                    className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-xl border transition-colors ${
                      active
                        ? 'bg-[#183D2E] text-[#FAF8F4] border-[#183D2E]'
                        : 'bg-[#FAF8F4] text-[#1D2420] border-[#DDD5C7] hover:bg-[#F2EFE9]'
                    }`}
                  >
                    {flow.titleAr}
                  </button>
                );
              })}
            </div>

            <div className="bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl p-6 space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-[#DDD5C7] pb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#1D2420]">
                    {selectedFlow.titleAr}
                  </h2>
                  <p className="text-sm text-[#57635B] mt-1">
                    {selectedFlow.objectiveAr}
                  </p>
                </div>
                <GitBranch className="w-5 h-5 text-[#183D2E] shrink-0" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedFlow.steps.map((step) => (
                  <div
                    key={step.stepNumber}
                    className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-xl p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono-tabular font-semibold text-[#8A5A32]">
                        الخطوة 0{step.stepNumber}
                      </span>
                      <ArrowLeft className="w-3.5 h-3.5 text-[#57635B]" />
                    </div>
                    <h3 className="text-base font-bold text-[#1D2420]">
                      {step.screenNameAr}
                    </h3>
                    <div className="space-y-2 text-xs leading-relaxed">
                      <p className="text-[#1D2420]">
                        <span className="font-semibold text-[#57635B]">فعل المستخدم: </span>
                        {step.userActionAr}
                      </p>
                      <p className="text-[#1D2420]">
                        <span className="font-semibold text-[#183D2E]">منطق النظام: </span>
                        {step.systemLogicAr}
                      </p>
                      {step.safetyGateAr && (
                        <p className="text-[#B45309] bg-[#FAF8F4] border border-[#DDD5C7] rounded-lg p-2.5 font-medium">
                          بوابة الأمان: {step.safetyGateAr}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Section 3: Scope, 6-Week Roadmap & Clinical Governance */}
        {section === 'roadmap' && (
          <div className="space-y-8">
            <div className="bg-[#F2EFE9] border border-[#DDD5C7] rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#183D2E]" />
                <h2 className="text-lg font-bold text-[#1D2420]">
                  دورة اعتماد المحتوى الطبي والغذائي (3 مراحل إلزامية)
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-xl p-4 space-y-1.5">
                  <p className="text-xs font-mono-tabular text-[#8A5A32]">
                    المرحلة 01 · مسودة علمية
                  </p>
                  <p className="text-sm font-bold text-[#1D2420]">
                    إعداد القوالب المهيكلة (JSON v1)
                  </p>
                  <p className="text-xs text-[#57635B] leading-relaxed">
                    يدخل أخصائي التغذية العلاجية الحقول المهيكلة لكل مرض، الماكروز، والموانع وفق قالب JSON الموحد.
                  </p>
                </div>

                <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-xl p-4 space-y-1.5">
                  <p className="text-xs font-mono-tabular text-[#8A5A32]">
                    المرحلة 02 · تدقيق دوائي
                  </p>
                  <p className="text-sm font-bold text-[#1D2420]">
                    مراجعة التداخلات والجرعات
                  </p>
                  <p className="text-xs text-[#57635B] leading-relaxed">
                    يتحقق الصيدلي السريري من مستويات الخطورة الثلاثة وفترات الفصل الزمني والمرجع العلمي.
                  </p>
                </div>

                <div className="bg-[#FFFFFF] border border-[#DDD5C7] rounded-xl p-4 space-y-1.5">
                  <p className="text-xs font-mono-tabular text-[#15803D]">
                    المرحلة 03 · اعتماد النشر
                  </p>
                  <p className="text-sm font-bold text-[#1D2420]">
                    الربط بوصفات Brunchy
                  </p>
                  <p className="text-xs text-[#57635B] leading-relaxed">
                    يُفعّل المحتوى في بيئة الإنتاج ويُربط تلقائياً بمحرك استبعاد المكونات في وصفات Brunchy.
                  </p>
                </div>
              </div>
            </div>

            {/* Scope Matrix */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#1D2420]">
                  نطاق الإطلاق: Must-Have لـ v1 مقابل v1.1 و v2
                </h2>
                <div className="flex items-center gap-1 p-1 bg-[#F2EFE9] border border-[#DDD5C7] rounded-xl">
                  {[
                    { id: 'all', label: 'الكل' },
                    { id: 'v1_must', label: 'v1 الأساسي' },
                    { id: 'v1_1', label: 'v1.1' },
                    { id: 'v2', label: 'v2' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() =>
                        setTierFilter(t.id as 'all' | 'v1_must' | 'v1_1' | 'v2')
                      }
                      className={`px-3 py-1 text-xs font-medium rounded-lg whitespace-nowrap ${
                        tierFilter === t.id
                          ? 'bg-[#183D2E] text-[#FAF8F4]'
                          : 'text-[#57635B]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border border-[#DDD5C7] rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-sm">
                    <thead className="bg-[#F2EFE9] text-xs font-semibold text-[#57635B] border-b border-[#DDD5C7]">
                      <tr>
                        <th className="py-3 px-4">الميزة / المسار</th>
                        <th className="py-3 px-4">المحور</th>
                        <th className="py-3 px-4">الفريق المسؤول</th>
                        <th className="py-3 px-4">الإصدار</th>
                        <th className="py-3 px-4">تدقيق طبي</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E2D7] bg-[#FFFFFF]">
                      {filteredRoadmap.map((item) => (
                        <tr key={item.featureAr}>
                          <td className="py-3 px-4 font-medium text-[#1D2420]">
                            {item.featureAr}
                          </td>
                          <td className="py-3 px-4 text-xs text-[#57635B] whitespace-nowrap">
                            {item.moduleAr}
                          </td>
                          <td className="py-3 px-4 text-xs text-[#57635B]">
                            {item.ownerTeamAr}
                          </td>
                          <td className="py-3 px-4 font-mono-tabular text-xs font-semibold whitespace-nowrap">
                            {item.tier === 'v1_must' ? (
                              <span className="text-[#183D2E]">v1 Must-Have</span>
                            ) : item.tier === 'v1_1' ? (
                              <span className="text-[#8A5A32]">v1.1</span>
                            ) : (
                              <span className="text-[#57635B]">v2</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-xs">
                            {item.clinicalAuditRequired ? (
                              <span className="inline-flex items-center gap-1 text-[#15803D] font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>إلزامي</span>
                              </span>
                            ) : (
                              <span className="text-[#57635B]">قياسي</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* 6-Week Sprint Roadmap */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[#1D2420]">
                الجدول الزمني المقترح للإطلاق (6 أسابيع مقسمة حسب التخصصات)
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {SIX_WEEK_SPRINT_PLAN.map((sprint) => (
                  <div
                    key={sprint.weekRange}
                    className="bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl p-5 space-y-4"
                  >
                    <div className="border-b border-[#DDD5C7] pb-3">
                      <p className="text-xs font-mono-tabular font-semibold text-[#8A5A32]">
                        {sprint.weekRange}
                      </p>
                      <h3 className="text-base font-bold text-[#1D2420] mt-1">
                        {sprint.phaseTitleAr}
                      </h3>
                    </div>

                    <div className="space-y-3 text-xs leading-relaxed">
                      <div>
                        <p className="font-bold text-[#183D2E] mb-1">
                          المنتج والتصميم:
                        </p>
                        <ul className="space-y-1 text-[#1D2420]">
                          {sprint.productDesignTasksAr.map((t) => (
                            <li key={t}>· {t}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-bold text-[#8A5A32] mb-1">
                          التغذية والمحتوى السريري:
                        </p>
                        <ul className="space-y-1 text-[#1D2420]">
                          {sprint.clinicalContentTasksAr.map((t) => (
                            <li key={t}>· {t}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-bold text-[#1D2420] mb-1">
                          الهندسة والبرمجة:
                        </p>
                        <ul className="space-y-1 text-[#1D2420]">
                          {sprint.engineeringTasksAr.map((t) => (
                            <li key={t}>· {t}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Medical Audit Points Before Coding */}
            <div className="bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl p-6 space-y-3">
              <h2 className="text-base font-bold text-[#1D2420]">
                نقاط حرجة تتطلب تدقيقاً طبياً خاصاً قبل التطوير البرمجي الكامل:
              </h2>
              <ul className="space-y-2 text-sm text-[#1D2420] leading-relaxed">
                {MEDICAL_AUDIT_POINTS_AR.map((point, index) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span className="font-mono-tabular text-xs font-bold text-[#8A5A32] mt-1">
                      0{index + 1}.
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Section 4: Unified JSON Template & Seed Data Importer */}
        {section === 'json_seed' && (
          <div className="space-y-6">
            <div className="bg-[#F2EFE9] border border-[#DDD5C7] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FileJson className="w-4 h-4 text-[#183D2E]" />
                  <h2 className="text-sm font-bold text-[#1D2420]">
                    حالة قاعدة البيانات النشطة في المنصة الآن
                  </h2>
                </div>
                <p className="text-xs text-[#57635B] tabular-nums">
                  {isCustomDataset
                    ? `يتم الآن تشغيل المنصة بحزمة JSON مستوردة (${activeConditionsCount} حالات صحية · ${activeRecipesCount} وصفات Brunchy)`
                    : `يتم الآن تشغيل المنصة بالمصفوفة السريرية الشاملة (${activeConditionsCount} فئات صحية · ${activeRecipesCount} وصفات Brunchy)`}
                </p>
              </div>

              {isCustomDataset && (
                <button
                  type="button"
                  onClick={onResetDataset}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FFFFFF] border border-[#DDD5C7] hover:bg-[#FAF8F4] text-[#1D2420] text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>استعادة البيانات الافتراضية (9 فئات)</span>
                </button>
              )}
            </div>

            {/* 3 Clinical Data Validation Rules */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl p-4 space-y-1">
                <p className="text-xs font-bold text-[#183D2E]">
                  القاعدة 01 · سلامة التداخل الدوائي
                </p>
                <p className="text-xs text-[#57635B] leading-relaxed">
                  يُرفض استيراد أي تداخل في <code dir="ltr">food_drug_interactions</code> إذا خلا من <code dir="ltr">severity</code> أو <code dir="ltr">action_advice_ar</code> أو أشار لدواء غير معرف.
                </p>
              </div>
              <div className="bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl p-4 space-y-1">
                <p className="text-xs font-bold text-[#8A5A32]">
                  القاعدة 02 · الفصل الصريح في البدائل
                </p>
                <p className="text-xs text-[#57635B] leading-relaxed">
                  منع تكرار أي معرف حالة بين <code dir="ltr">suitable_for_condition_ids</code> و <code dir="ltr">not_suitable_for_condition_ids</code> مع إلزام تعبئة <code dir="ltr">when_caution_or_avoid_ar</code>.
                </p>
              </div>
              <div className="bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl p-4 space-y-1">
                <p className="text-xs font-bold text-[#1D2420]">
                  القاعدة 03 · توحيد المعرفات (FKs)
                </p>
                <p className="text-xs text-[#57635B] leading-relaxed">
                  استخدام المعرفات المعتمدة مثل <code dir="ltr">cond_t2dm</code> و <code dir="ltr">med_warfarin</code> في جميع الجداول لتفادي أخطاء الربط.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="v1-json-editor"
                  className="text-sm font-bold text-[#1D2420]"
                >
                  محرر قالب البيانات الموحد (JSON v1 — جاهز لاختبار حزمة البداية أو لصق بيانات الفريق):
                </label>
                <button
                  type="button"
                  onClick={handleLoadSeedPreset}
                  className="text-xs font-medium text-[#8A5A32] hover:text-[#183D2E] underline"
                >
                  إعادة تحميل حزمة البداية v1 (Seed Pack) في المحرر
                </button>
              </div>

              <textarea
                id="v1-json-editor"
                dir="ltr"
                rows={16}
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
                className="w-full p-4 text-xs font-mono-tabular bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl text-[#1D2420] leading-relaxed focus:outline-none focus:border-[#183D2E]"
              />

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleValidateAndImport}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#183D2E] hover:bg-[#112C21] text-[#FAF8F4] text-sm font-semibold rounded-xl transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>فحص واستيراد الحزمة إلى المنصة</span>
                </button>
              </div>
            </div>

            {validationResult && (
              <div
                role={validationResult.valid ? 'status' : 'alert'}
                className={`border rounded-xl p-5 space-y-3 ${
                  validationResult.valid
                    ? 'bg-[#F0F7F3] border-[#B6D7C3]'
                    : 'bg-[#FEF2F2] border-[#E5BABA]'
                }`}
              >
                {validationResult.valid && validationResult.stats ? (
                  <>
                    <div className="flex items-center gap-2 text-[#15803D] font-bold text-sm">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        تم التحقق من سلامة القالب الطبي وتطبيقه فوراً على جميع أدوات المنصة
                      </span>
                    </div>
                    <p className="text-xs text-[#1D2420] tabular-nums">
                      الحالات: {validationResult.stats.conditionsCount} · الأدوية:{' '}
                      {validationResult.stats.medicationsCount} · التداخلات:{' '}
                      {validationResult.stats.interactionsCount} · البدائل:{' '}
                      {validationResult.stats.substitutesCount} · وصفات Brunchy:{' '}
                      {validationResult.stats.recipesCount} · حالة الاعتماد:{' '}
                      {validationResult.stats.reviewStatus}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2 text-[#B91C1C] font-bold text-sm">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>تم إيقاف الاستيراد بسبب مخالفات في القالب أو الربط السريري:</span>
                    </div>
                    <ul className="space-y-1 text-xs text-[#B91C1C] list-disc list-inside">
                      {validationResult.errors.map((err) => (
                        <li key={err}>{err}</li>
                      ))}
                    </ul>
                  </>
                )}

                {validationResult.warnings.length > 0 && (
                  <div className="pt-2 border-t border-[#DDD5C7] space-y-1">
                    <p className="text-xs font-semibold text-[#B45309]">تنبيهات ربط اختيارية:</p>
                    <ul className="space-y-1 text-xs text-[#B45309] list-disc list-inside">
                      {validationResult.warnings.map((w) => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Section 5: RESTful API v1 Specification & Live Interactive Tester */}
        {section === 'api_v1' && (
          <div className="space-y-6">
            <div className="bg-[#F2EFE9] border border-[#DDD5C7] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[#1D2420]">
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4 text-[#183D2E] shrink-0" />
                <span>
                  المسار الأساسي: <code dir="ltr" className="font-mono-tabular font-semibold text-[#183D2E]">/api/v1</code> · تنسيق الاستجابة الموحد: <code dir="ltr" className="font-mono-tabular">application/json; charset=utf-8</code>
                </span>
              </div>
              <span className="tabular-nums font-semibold text-[#8A5A32]">
                {API_V1_ENDPOINTS.length} نقاط اتصال فعّالة
              </span>
            </div>

            {/* Endpoints Reference Table */}
            <div className="border border-[#DDD5C7] rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs sm:text-sm">
                  <thead className="bg-[#F2EFE9] text-xs font-semibold text-[#57635B] border-b border-[#DDD5C7]">
                    <tr>
                      <th className="py-3 px-3">الطريقة</th>
                      <th className="py-3 px-4">المسار (Endpoint)</th>
                      <th className="py-3 px-4">الوظيفة الأساسية</th>
                      <th className="py-3 px-4">المعاملات / البيانات</th>
                      <th className="py-3 px-4">الاستجابة المتوقعة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E2D7] bg-[#FFFFFF]">
                    {API_V1_ENDPOINTS.map((ep) => {
                      const active = ep.id === selectedEndpoint.id;
                      return (
                        <tr
                          key={ep.id}
                          onClick={() => handleSelectEndpoint(ep)}
                          className={`cursor-pointer transition-colors ${
                            active ? 'bg-[#F0F7F3]' : 'hover:bg-[#FAF8F4]'
                          }`}
                        >
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span
                              dir="ltr"
                              className={`inline-block font-mono-tabular text-xs font-bold px-2 py-0.5 rounded ${
                                ep.method === 'POST'
                                  ? 'bg-[#EDE6DA] text-[#8A5A32]'
                                  : 'bg-[#E6EFE9] text-[#183D2E]'
                              }`}
                            >
                              {ep.method}
                            </span>
                          </td>
                          <td
                            dir="ltr"
                            className="py-3 px-4 font-mono-tabular text-xs font-semibold text-[#183D2E] text-left whitespace-nowrap"
                          >
                            {ep.path}
                          </td>
                          <td className="py-3 px-4 text-xs font-medium text-[#1D2420]">
                            {ep.titleAr}
                          </td>
                          <td
                            dir="ltr"
                            className="py-3 px-4 font-mono-tabular text-[11px] text-[#57635B] text-left max-w-xs break-words"
                          >
                            {ep.requestSpecAr}
                          </td>
                          <td className="py-3 px-4 text-xs text-[#57635B]">
                            {ep.responseSpecAr}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Live Interactive API Tester */}
            <div className="bg-[#FAF8F4] border border-[#DDD5C7] rounded-xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DDD5C7] pb-4">
                <div>
                  <p className="text-xs font-semibold text-[#8A5A32]">
                    مختبر API المباشر · Live Endpoint Runner
                  </p>
                  <h2 className="text-base sm:text-lg font-bold text-[#1D2420] mt-0.5">
                    {selectedEndpoint.titleAr}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleExecuteLiveApi}
                  disabled={apiLoading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#183D2E] hover:bg-[#112C21] disabled:opacity-60 text-[#FAF8F4] text-xs sm:text-sm font-semibold rounded-xl transition-colors whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>
                    {apiLoading ? 'جاري التنفيذ...' : 'إرسال الطلب الفعلي (Live Request)'}
                  </span>
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {API_V1_ENDPOINTS.map((ep) => {
                  const active = ep.id === selectedEndpoint.id;
                  return (
                    <button
                      key={ep.id}
                      type="button"
                      onClick={() => handleSelectEndpoint(ep)}
                      dir="ltr"
                      className={`px-2.5 py-1.5 text-xs font-mono-tabular rounded-lg border transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#183D2E] text-[#FAF8F4] border-[#183D2E]'
                          : 'bg-[#FFFFFF] text-[#1D2420] border-[#DDD5C7] hover:bg-[#F2EFE9]'
                      }`}
                    >
                      {ep.method} {ep.path}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="api-path-input"
                      className="block text-xs font-semibold text-[#1D2420] mb-1"
                    >
                      مسار الطلب الفعلي (<span dir="ltr">{selectedEndpoint.method}</span>):
                    </label>
                    <input
                      id="api-path-input"
                      type="text"
                      dir="ltr"
                      value={apiRequestPath}
                      onChange={(e) => setApiRequestPath(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-mono-tabular bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg text-[#1D2420]"
                    />
                  </div>

                  {selectedEndpoint.method === 'POST' && (
                    <div>
                      <label
                        htmlFor="api-body-input"
                        className="block text-xs font-semibold text-[#1D2420] mb-1"
                      >
                        جسم الطلب (Request JSON Body):
                      </label>
                      <textarea
                        id="api-body-input"
                        dir="ltr"
                        rows={8}
                        value={apiRequestBody}
                        onChange={(e) => setApiRequestBody(e.target.value)}
                        className="w-full p-3 text-xs font-mono-tabular bg-[#FFFFFF] border border-[#DDD5C7] rounded-lg text-[#1D2420] leading-relaxed"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1D2420]">
                      استجابة الخادم (Response JSON UTF-8):
                    </span>
                    {apiLiveResponse && (
                      <span
                        dir="ltr"
                        className={`text-xs font-mono-tabular font-bold ${
                          apiLiveResponse.statusCode >= 200 &&
                          apiLiveResponse.statusCode < 300
                            ? 'text-[#15803D]'
                            : 'text-[#B91C1C]'
                        }`}
                      >
                        HTTP {apiLiveResponse.statusCode}
                      </span>
                    )}
                  </div>
                  <pre
                    dir="ltr"
                    className="p-4 text-xs font-mono-tabular leading-relaxed bg-[#183D2E] text-[#FAF8F4] rounded-xl overflow-y-auto max-h-80 text-left whitespace-pre-wrap break-words"
                  >
                    <code>
                      {apiLiveResponse
                        ? apiLiveResponse.bodyText
                        : '// اضغط على "إرسال الطلب الفعلي (Live Request)" لاستعراض الاستجابة الحية من خادم المنصة.'}
                    </code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
