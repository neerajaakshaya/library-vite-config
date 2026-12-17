import React, { useMemo, useState } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { SafeAvatar } from '../common/SafeMedia';

export const ReturnsView: React.FC = () => {
  const { borrowings, returnBorrowing, renewBorrowing } = useLibrary();
  const [returnQuery, setReturnQuery] = useState('');

  const openLoans = useMemo(() => {
    const q = returnQuery.trim().toLowerCase();
    const list = borrowings.filter((l) => l.status !== 'Returned');
    const sorted = [...list].sort((a, b) => {
      const rank = { Overdue: 0, 'Due Soon': 1, Active: 2, Returned: 3 };
      return rank[a.status] - rank[b.status];
    });

    if (!q) return sorted;
    return sorted.filter(
      (l) =>
        l.bookTitle.toLowerCase().includes(q) ||
        l.bookIsbn.toLowerCase().includes(q) ||
        l.memberName.toLowerCase().includes(q) ||
        l.memberCardId.toLowerCase().includes(q)
    );
  }, [borrowings, returnQuery]);

  const returnedLoans = useMemo(
    () => borrowings.filter((l) => l.status === 'Returned'),
    [borrowings]
  );

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Returns Desk
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Scan ISBN-13 or member card ID to check in returned volumes and clear overdue holds.
          </p>
        </div>

        <label className="relative flex items-center w-full sm:w-80">
          <span
            className="material-symbols-outlined text-title-md text-light-on-surface-variant absolute left-3 pointer-events-none"
            aria-hidden="true"
          >
            qr_code_scanner
          </span>
          <input
            type="search"
            value={returnQuery}
            onChange={(e) => setReturnQuery(e.target.value)}
            placeholder="Scan ISBN-13 or enter LF-ID..."
            aria-label="Search open loans for return"
            className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container pl-10 pr-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:outline-none"
          />
        </label>
      </div>

      {/* Pending Returns Queue */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden">
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Open Loans Awaiting Return ({openLoans.length})
          </h2>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Overdue items prioritized first
          </span>
        </div>

        {openLoans.length === 0 ? (
          <div className="p-gutter-xl flex flex-col items-center text-center gap-gutter-sm">
            <span className="w-11 h-11 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                task_alt
              </span>
            </span>
            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              All matching copies checked in
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No pending returns match your search query.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-light-surface-container-high dark:divide-dark-surface-container-high">
            {openLoans.map((loan) => {
              const isOverdue = loan.status === 'Overdue';
              const isDueSoon = loan.status === 'Due Soon';
              return (
                <div
                  key={loan.id}
                  className="px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors"
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <SafeAvatar
                      src={loan.memberAvatarUrl}
                      name={loan.memberName}
                      sizeClass="w-10 h-10"
                    />
                    <div className="flex flex-col min-w-0">
                      <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {loan.bookTitle}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {loan.memberName} · <span className="font-mono">{loan.memberCardId}</span> ·
                        ISBN <span className="font-mono">{loan.bookIsbn}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-gutter-md shrink-0">
                    <div className="flex flex-col items-end">
                      <span
                        className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${
                          isOverdue
                            ? 'bg-light-error-container text-light-on-error-container'
                            : isDueSoon
                              ? 'bg-warning-container text-on-warning-container'
                              : 'bg-indigo-tint text-on-indigo-tint'
                        }`}
                      >
                        {loan.status}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums mt-0.5">
                        Due {loan.dueDate}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => renewBorrowing(loan.id)}
                      className="px-gutter-sm py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-highest whitespace-nowrap"
                    >
                      Extend +7d
                    </button>

                    <button
                      type="button"
                      onClick={() => returnBorrowing(loan.id)}
                      className="px-gutter-md py-gutter-xs rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:bg-light-primary-container dark:hover:opacity-90 whitespace-nowrap"
                    >
                      Check In Copy
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recently Checked-In Log */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden">
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Recently Checked In ({returnedLoans.length})
          </h2>
        </div>
        <div className="divide-y divide-light-surface-container-high dark:divide-dark-surface-container-high">
          {returnedLoans.map((loan) => (
            <div
              key={loan.id}
              className="px-gutter-lg py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm"
            >
              <div className="flex flex-col">
                <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface font-medium">
                  {loan.bookTitle}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Returned by {loan.memberName} ({loan.memberCardId})
                </span>
              </div>
              <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums">
                Returned {loan.returnedDate ?? 'Today'}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
