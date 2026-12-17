import React, { useMemo, useState } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { BorrowingStatus } from '../../types/library';
import { SafeAvatar } from '../common/SafeMedia';

const STATUS_BADGE_MAP: Record<BorrowingStatus, string> = {
  Active: 'bg-indigo-tint text-on-indigo-tint',
  'Due Soon': 'bg-warning-container text-on-warning-container',
  Overdue: 'bg-light-error-container text-light-on-error-container',
  Returned: 'bg-success-container text-on-success-container',
};

export const BorrowingsView: React.FC = () => {
  const {
    borrowings,
    books,
    members,
    settings,
    globalSearch,
    issueBorrowing,
    returnBorrowing,
    renewBorrowing,
  } = useLibrary();

  const [statusFilter, setStatusFilter] = useState<'All' | BorrowingStatus>('All');
  const availableBooks = useMemo(() => books.filter((b) => b.availableCopies > 0), [books]);
  const [selectedBookId, setSelectedBookId] = useState<string>(availableBooks[0]?.id ?? '');
  const [selectedMemberId, setSelectedMemberId] = useState<string>(members[0]?.id ?? '');
  const [dueDays, setDueDays] = useState<number>(settings.loanPeriodDays);

  const activeBookId = useMemo(() => {
    if (availableBooks.some((b) => b.id === selectedBookId)) return selectedBookId;
    return availableBooks[0]?.id ?? '';
  }, [availableBooks, selectedBookId]);

  const activeMemberId = useMemo(() => {
    if (members.some((m) => m.id === selectedMemberId)) return selectedMemberId;
    return members[0]?.id ?? '';
  }, [members, selectedMemberId]);

  const filteredBorrowings = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return borrowings.filter((loan) => {
      if (statusFilter !== 'All' && loan.status !== statusFilter) return false;
      if (q) {
        return (
          loan.bookTitle.toLowerCase().includes(q) ||
          loan.memberName.toLowerCase().includes(q) ||
          loan.memberCardId.toLowerCase().includes(q) ||
          loan.bookIsbn.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [borrowings, statusFilter, globalSearch]);

  const handleIssueLoan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBookId || !activeMemberId) return;
    issueBorrowing({
      bookId: activeBookId,
      memberId: activeMemberId,
      dueDays: Math.max(1, Number(dueDays) || 14),
    });
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header & Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Borrowings &amp; Circulation
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Issue new loans, extend active due dates, and monitor overdue accounts.
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded bg-light-surface-container-low dark:bg-dark-surface-container p-1 border border-light-outline-variant dark:border-dark-outline-variant">
          {(['All', 'Active', 'Due Soon', 'Overdue', 'Returned'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1 rounded font-label text-label-md whitespace-nowrap transition-colors ${
                statusFilter === tab
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-highest text-light-primary dark:text-dark-primary shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* 2-Column Split: Loans Ledger + Issue Loan Form */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-gutter-lg items-start">
        <section
          aria-label="Borrowing ledger"
          className="xl:col-span-2 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-x-auto"
        >
          {filteredBorrowings.length === 0 ? (
            <div className="p-gutter-xl flex flex-col items-center text-center gap-gutter-sm">
              <span className="w-11 h-11 rounded-full bg-indigo-tint text-on-indigo-tint flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  swap_horiz
                </span>
              </span>
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                No matching loans
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Adjust the status tab or search term to view circulation records.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
                <tr>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Member
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Book Title
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Due Date
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Status
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-surface-container-high dark:divide-dark-surface-container-high">
                {filteredBorrowings.map((loan) => (
                  <tr
                    key={loan.id}
                    className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors"
                  >
                    <td className="px-gutter-md py-gutter-md">
                      <div className="flex items-center gap-gutter-sm">
                        <SafeAvatar
                          src={loan.memberAvatarUrl}
                          name={loan.memberName}
                          sizeClass="w-8 h-8"
                        />
                        <div className="flex flex-col">
                          <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface font-medium whitespace-nowrap">
                            {loan.memberName}
                          </span>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {loan.memberCardId}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-gutter-md py-gutter-md">
                      <div className="flex flex-col">
                        <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                          {loan.bookTitle}
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {loan.bookIsbn}
                        </span>
                      </div>
                    </td>
                    <td className="px-gutter-md py-gutter-md font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
                      {loan.dueDate}
                    </td>
                    <td className="px-gutter-md py-gutter-md">
                      <span
                        className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap ${STATUS_BADGE_MAP[loan.status]}`}
                      >
                        {loan.status}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-md text-right whitespace-nowrap">
                      {loan.status === 'Returned' ? (
                        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          Returned {loan.returnedDate ?? ''}
                        </span>
                      ) : (
                        <div className="inline-flex items-center gap-gutter-sm">
                          <button
                            type="button"
                            onClick={() => renewBorrowing(loan.id)}
                            className="font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline"
                          >
                            Renew
                          </button>
                          <button
                            type="button"
                            onClick={() => returnBorrowing(loan.id)}
                            className="px-gutter-sm py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-highest"
                          >
                            Check In
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        {/* Issue New Loan Form */}
        <aside className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex flex-col gap-gutter-xs border-b border-light-surface-container-high dark:border-dark-surface-container-high pb-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Issue Checkout
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Assign an available catalog copy to an active patron.
            </p>
          </header>

          <form onSubmit={handleIssueLoan} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Select Book *
              </span>
              <select
                value={activeBookId}
                onChange={(e) => setSelectedBookId(e.target.value)}
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-sm py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:outline-none"
              >
                {availableBooks.length === 0 ? (
                  <option value="">No copies currently available</option>
                ) : (
                  availableBooks.map((book) => (
                    <option key={book.id} value={book.id}>
                      {book.title} ({book.availableCopies} avail)
                    </option>
                  ))
                )}
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Patron Member *
              </span>
              <select
                value={activeMemberId}
                onChange={(e) => setSelectedMemberId(e.target.value)}
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-sm py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:outline-none"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.cardId})
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Loan Duration (Days)
              </span>
              <input
                type="number"
                min={1}
                max={60}
                value={dueDays}
                onChange={(e) => setDueDays(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-light-secondary focus:outline-none"
              />
            </label>

            <div className="pt-gutter-sm border-t border-light-surface-container-high dark:border-dark-surface-container-high">
              <button
                type="submit"
                disabled={availableBooks.length === 0}
                className="w-full px-gutter-md py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container dark:hover:opacity-90 disabled:opacity-50 transition-colors"
              >
                Issue Loan
              </button>
            </div>
          </form>
        </aside>
      </div>
    </div>
  );
};
