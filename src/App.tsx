import { useEffect, useState } from 'react';
import { BrunchyRecipesHub } from './components/BrunchyRecipesHub';
import { DrugInteractionChecker } from './components/DrugInteractionChecker';
import { IntakeSmartFlow } from './components/IntakeSmartFlow';
import { OverviewHero } from './components/OverviewHero';
import { ProgressTracker } from './components/ProgressTracker';
import { SmartSubstitutesEngine } from './components/SmartSubstitutesEngine';
import { TopNav } from './components/TopNav';
import { V1BlueprintHub } from './components/V1BlueprintHub';
import {
  DEFAULT_CLINICAL_DATASET,
  INITIAL_PROGRESS_LOGS,
} from './data/clinicalMatrix';
import {
  ClinicalDataset,
  IntakeProfile,
  ProgressLogEntry,
  WorkspaceTab,
} from './types/clinical';

const STORAGE_LOGS_KEY = 'hb_sol_progress_logs_v1';
const STORAGE_PROFILE_KEY = 'hb_sol_active_profile_v1';
const STORAGE_DATASET_KEY = 'hb_sol_custom_dataset_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return 'intake';
    }
    return 'overview';
  });

  const [customDataset, setCustomDataset] = useState<ClinicalDataset | null>(
    () => {
      try {
        const saved = localStorage.getItem(STORAGE_DATASET_KEY);
        return saved ? (JSON.parse(saved) as ClinicalDataset) : null;
      } catch {
        return null;
      }
    },
  );

  const activeDataset = customDataset ?? DEFAULT_CLINICAL_DATASET;

  const [activeProfile, setActiveProfile] = useState<IntakeProfile | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PROFILE_KEY);
      return saved ? (JSON.parse(saved) as IntakeProfile) : null;
    } catch {
      return null;
    }
  });

  const [progressLogs, setProgressLogs] = useState<ProgressLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LOGS_KEY);
      if (!saved) return INITIAL_PROGRESS_LOGS;
      const parsed = JSON.parse(saved) as ProgressLogEntry[];
      // Migrate any legacy 1..10 scores from earlier sessions into 1..5 bounds
      return parsed.map((entry) => ({
        ...entry,
        energyScore:
          entry.energyScore > 5
            ? Math.max(1, Math.min(5, Math.round(entry.energyScore / 2)))
            : Math.max(1, entry.energyScore),
        digestionScore:
          entry.digestionScore > 5
            ? Math.max(1, Math.min(5, Math.round(entry.digestionScore / 2)))
            : Math.max(1, entry.digestionScore),
      }));
    } catch {
      return INITIAL_PROGRESS_LOGS;
    }
  });

  const [substitutesPreCondition, setSubstitutesPreCondition] = useState<
    string | null
  >(null);
  const [prefilledTrackerMeal, setPrefilledTrackerMeal] = useState<
    string | undefined
  >(undefined);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeTab]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LOGS_KEY, JSON.stringify(progressLogs));
    } catch {
      // Ignore storage quota errors
    }
  }, [progressLogs]);

  const handleApplyProfile = (profile: IntakeProfile | null) => {
    setActiveProfile(profile);
    try {
      if (profile === null) {
        localStorage.removeItem(STORAGE_PROFILE_KEY);
      } else {
        localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
      }
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleImportDataset = (imported: ClinicalDataset) => {
    setCustomDataset(imported);
    try {
      localStorage.setItem(STORAGE_DATASET_KEY, JSON.stringify(imported));
    } catch {
      // Ignore storage quota errors
    }

    const condIds = new Set(imported.conditions.map((c) => c.id));
    if (activeProfile && !condIds.has(activeProfile.primaryConditionId)) {
      handleApplyProfile(null);
    }
    if (substitutesPreCondition && !condIds.has(substitutesPreCondition)) {
      setSubstitutesPreCondition(null);
    }
  };

  const handleResetDataset = () => {
    setCustomDataset(null);
    try {
      localStorage.removeItem(STORAGE_DATASET_KEY);
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleQuickSelectCondition = (conditionId: string) => {
    setSubstitutesPreCondition(conditionId);
    setActiveTab('substitutes');
  };

  const handleLogRecipeInTracker = (recipeTitle: string) => {
    setPrefilledTrackerMeal(recipeTitle);
    setActiveTab('tracker');
  };

  const handleAddLog = (entry: ProgressLogEntry) => {
    setProgressLogs((prev) => [entry, ...prev]);
    setPrefilledTrackerMeal(undefined);
  };

  const handleDeleteLog = (id: string) => {
    setProgressLogs((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#1D2420] overflow-x-hidden">
      <TopNav activeTab={activeTab} onSelectTab={setActiveTab} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 min-w-0">
        {activeTab === 'overview' && (
          <OverviewHero
            conditions={activeDataset.conditions}
            activeProfile={activeProfile}
            onNavigate={setActiveTab}
            onQuickSelectCondition={handleQuickSelectCondition}
          />
        )}

        {activeTab === 'intake' && (
          <IntakeSmartFlow
            dataset={activeDataset}
            activeProfile={activeProfile}
            onApplyProfile={handleApplyProfile}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'interactions' && (
          <DrugInteractionChecker
            dataset={activeDataset}
            activeProfile={activeProfile}
          />
        )}

        {activeTab === 'substitutes' && (
          <SmartSubstitutesEngine
            dataset={activeDataset}
            activeProfile={activeProfile}
            initialConditionId={substitutesPreCondition}
          />
        )}

        {activeTab === 'recipes' && (
          <BrunchyRecipesHub
            dataset={activeDataset}
            activeProfile={activeProfile}
            onLogRecipeInTracker={handleLogRecipeInTracker}
          />
        )}

        {activeTab === 'tracker' && (
          <ProgressTracker
            logs={progressLogs}
            prefilledMeal={prefilledTrackerMeal}
            onAddLog={handleAddLog}
            onDeleteLog={handleDeleteLog}
          />
        )}

        {activeTab === 'blueprint' && (
          <V1BlueprintHub
            isCustomDataset={customDataset !== null}
            activeConditionsCount={activeDataset.conditions.length}
            activeRecipesCount={activeDataset.recipes.length}
            onImportDataset={handleImportDataset}
            onResetDataset={handleResetDataset}
          />
        )}
      </main>

      <footer className="border-t border-[#DDD5C7] bg-[#F2EFE9]/70 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#57635B]">
          <p>
            <span dir="ltr" className="font-bold text-[#183D2E]">
              SOL NutriCare
            </span>{' '}
            <span dir="ltr" className="font-medium text-[#8A5A32]">
              by Healthy Brunchy SOL+
            </span>{' '}
            · تغذية علاجية محسوبة ودقيقة، بطعم حقيقي وتجربة تفاعلية
          </p>
          <p>
            إرشاد غذائي وتنظيمي داعم — لا يغني عن الاستشارة الطبية أو تعديل الجرعات الدوائية دون طبيب مختص
          </p>
        </div>
      </footer>
    </div>
  );
}
