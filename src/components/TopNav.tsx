import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { WorkspaceTab } from '../types/clinical';

interface TopNavProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
}

const NAV_ITEMS: { id: WorkspaceTab; label: string }[] = [
  { id: 'interactions', label: 'التداخلات الدوائية' },
  { id: 'substitutes', label: 'محرك البدائل' },
  { id: 'recipes', label: 'وصفات Brunchy' },
  { id: 'tracker', label: 'سجل المتابعة' },
  { id: 'blueprint', label: 'خارطة v1' },
];

export function TopNav({ activeTab, onSelectTab }: TopNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (tab: WorkspaceTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-sm border-b border-[#DDD5C7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 md:gap-8">
        {/* Zone 1: Brand Wordmark with Sub-Signature */}
        <button
          type="button"
          onClick={() => handleNavClick('overview')}
          className="flex flex-col items-start text-left whitespace-nowrap shrink-0 focus-visible:rounded"
          dir="ltr"
          aria-label="العودة إلى الصفحة الرئيسية SOL NutriCare by Healthy Brunchy SOL+"
        >
          <span className="text-base sm:text-xl font-bold tracking-tight text-[#183D2E] leading-none">
            SOL NutriCare
          </span>
          <span className="text-[10px] sm:text-[11px] font-medium text-[#8A5A32] leading-tight mt-0.5">
            by Healthy Brunchy SOL+
          </span>
        </button>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#57635B]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 border-b-2 ${
                  isActive
                    ? 'text-[#183D2E] border-[#183D2E] font-semibold'
                    : 'text-[#57635B] border-transparent hover:text-[#1D2420] hover:border-[#C49A6C]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + compact mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('intake')}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 ${
              activeTab === 'intake'
                ? 'bg-[#8A5A32] text-[#FAF8F4]'
                : 'bg-[#183D2E] text-[#FAF8F4] hover:bg-[#112C21]'
            }`}
          >
            التشخيص الموجّه
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg border border-[#DDD5C7] text-[#1D2420] hover:bg-[#F2EFE9]"
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="قائمة الجوال"
          className="md:hidden border-t border-[#DDD5C7] bg-[#FAF8F4] px-4 py-3 flex flex-col gap-1"
        >
          <button
            type="button"
            onClick={() => handleNavClick('overview')}
            className={`w-full text-right px-3 py-2.5 rounded-lg text-sm font-medium ${
              activeTab === 'overview'
                ? 'bg-[#183D2E] text-[#FAF8F4]'
                : 'text-[#1D2420] hover:bg-[#F2EFE9]'
            }`}
          >
            الرئيسية والمصفوفة الصحية
          </button>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full text-right px-3 py-2.5 rounded-lg text-sm font-medium ${
                activeTab === item.id
                  ? 'bg-[#183D2E] text-[#FAF8F4]'
                  : 'text-[#1D2420] hover:bg-[#F2EFE9]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
