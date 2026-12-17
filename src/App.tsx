import React, { useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { BookCatalogView } from './components/views/BookCatalogView';
import { BorrowingsView } from './components/views/BorrowingsView';
import { CategoriesView } from './components/views/CategoriesView';
import { DashboardView } from './components/views/DashboardView';
import { MembersView } from './components/views/MembersView';
import { ReturnsView } from './components/views/ReturnsView';
import { SettingsView } from './components/views/SettingsView';
import { LibraryProvider, useLibrary } from './context/LibraryContext';

const LibraFlowShell: React.FC = () => {
  const { activeSection, toastMessage } = useLibrary();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <DashboardView />;
      case 'books':
        return <BookCatalogView />;
      case 'members':
        return <MembersView />;
      case 'borrowings':
        return <BorrowingsView />;
      case 'returns':
        return <ReturnsView />;
      case 'categories':
        return <CategoriesView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen flex bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopHeader onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="p-gutter-md sm:p-gutter-lg max-w-[1440px] w-full mx-auto flex-1">
          {renderSection()}
        </main>
      </div>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-light-primary dark:bg-dark-surface-container-highest text-light-on-primary dark:text-dark-on-surface px-gutter-md py-gutter-sm rounded-md shadow-lg border border-light-outline-variant/30 flex items-center gap-gutter-sm"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            check_circle
          </span>
          <span className="font-label text-label-md">{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <LibraryProvider>
      <LibraFlowShell />
    </LibraryProvider>
  );
}
