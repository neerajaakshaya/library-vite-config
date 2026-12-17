import React from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { NavSection } from '../../types/library';

interface NavItem {
  id: NavSection;
  label: string;
  icon: string;
  showBadge?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'books', label: 'Books', icon: 'menu_book' },
  { id: 'members', label: 'Members', icon: 'group' },
  { id: 'borrowings', label: 'Borrowings', icon: 'swap_horiz', showBadge: true },
  { id: 'returns', label: 'Returns', icon: 'assignment_return' },
  { id: 'categories', label: 'Categories', icon: 'category' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { activeSection, setActiveSection, stats, settings } = useLibrary();

  const handleSelect = (section: NavSection) => {
    setActiveSection(section);
    onCloseMobile();
  };

  const renderNavContent = () => (
    <div className="flex flex-col justify-between h-full">
      <div>
        {/* Brand Header */}
        <div className="h-16 px-gutter-lg flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-8 h-8 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                local_library
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-md text-light-primary dark:text-dark-primary leading-none whitespace-nowrap">
                LibraFlow
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                Admin Console
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Primary Navigation */}
        <nav aria-label="Main navigation" className="p-gutter-md flex flex-col gap-gutter-xs">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded font-label text-label-lg transition-colors duration-150 whitespace-nowrap text-left ${
                  isActive
                    ? 'bg-indigo-tint text-on-indigo-tint dark:bg-dark-secondary-container dark:text-dark-on-secondary-container'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                <span className="flex items-center gap-gutter-sm">
                  <span
                    className="material-symbols-outlined text-title-md"
                    style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </span>

                {item.showBadge && (
                  <span
                    role="status"
                    className="inline-flex items-center justify-center min-w-[20px] h-5 px-gutter-xs rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-label text-label-sm tabular-nums"
                  >
                    {stats.activeBadgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Desk & Branch Summary Card */}
      <div className="p-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
        <div className="rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-sm flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between gap-gutter-xs">
            <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary truncate">
              DESK 01 · OPEN
            </span>
            <span className="font-label text-label-sm text-on-success-container bg-success-container px-gutter-xs rounded-full shrink-0">
              Active
            </span>
          </div>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
            {settings.branchName}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Permanent Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 min-h-screen bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant flex-col">
        {renderNavContent()}
      </aside>

      {/* Tablet / Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant flex flex-col shadow-lg">
            {renderNavContent()}
          </aside>
        </div>
      )}
    </>
  );
};
