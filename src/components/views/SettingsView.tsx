import React, { useState } from 'react';
import { useLibrary } from '../../context/LibraryContext';

export const SettingsView: React.FC = () => {
  const { settings, updateSettings, resetDemoData } = useLibrary();

  const [branchName, setBranchName] = useState(settings.branchName);
  const [loanPeriodDays, setLoanPeriodDays] = useState(settings.loanPeriodDays);
  const [maxRenewals, setMaxRenewals] = useState(settings.maxRenewals);
  const [autoOverdueNotices, setAutoOverdueNotices] = useState(settings.autoOverdueNotices);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      branchName: branchName.trim() || 'Central Library · Main Desk',
      loanPeriodDays: Math.max(1, Number(loanPeriodDays) || 14),
      maxRenewals: Math.max(0, Number(maxRenewals) || 2),
      autoOverdueNotices,
    });
  };

  return (
    <div className="flex flex-col gap-gutter-lg max-w-4xl">
      <div className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          Console Settings
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Configure branch desk defaults, circulation policies, and display theme.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs md:col-span-2">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Branch &amp; Desk Identifier
            </span>
            <input
              type="text"
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Standard Loan Period (Days)
            </span>
            <input
              type="number"
              min={1}
              max={90}
              value={loanPeriodDays}
              onChange={(e) => setLoanPeriodDays(Number(e.target.value) || 14)}
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-light-secondary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Maximum Renewals Per Loan
            </span>
            <input
              type="number"
              min={0}
              max={10}
              value={maxRenewals}
              onChange={(e) => setMaxRenewals(Number(e.target.value) || 0)}
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-light-secondary focus:outline-none"
            />
          </label>
        </div>

        <div className="border-t border-light-surface-container-high dark:border-dark-surface-container-high pt-gutter-md flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-md">
            <div className="flex flex-col">
              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                Automated Overdue Notices
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Send daily email reminders when active checkouts pass their due date.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={autoOverdueNotices}
              onClick={() => setAutoOverdueNotices((v) => !v)}
              className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
                autoOverdueNotices
                  ? 'bg-light-secondary dark:bg-dark-secondary'
                  : 'bg-light-outline-variant dark:bg-dark-outline-variant'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                  autoOverdueNotices ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-gutter-md">
            <div className="flex flex-col">
              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                Dark Appearance
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Switch console surface tokens between Light and Dark mode.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.darkMode}
              onClick={() => updateSettings({ darkMode: !settings.darkMode })}
              className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
                settings.darkMode
                  ? 'bg-light-secondary dark:bg-dark-secondary'
                  : 'bg-light-outline-variant dark:bg-dark-outline-variant'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                  settings.darkMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-md border-t border-light-surface-container-high dark:border-dark-surface-container-high">
          <button
            type="button"
            onClick={resetDemoData}
            className="px-gutter-md py-gutter-sm rounded border border-light-error text-light-error dark:border-dark-error dark:text-dark-error font-label text-label-md hover:bg-light-error-container/30"
          >
            Reset Demo Data
          </button>

          <button
            type="submit"
            className="px-gutter-md py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container dark:hover:opacity-90"
          >
            Save Preferences
          </button>
        </div>
      </form>
    </div>
  );
};
