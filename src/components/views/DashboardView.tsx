import React, { useState } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { CHART_DATASETS } from '../../data/seedData';
import { BorrowingStatus, ChartRange } from '../../types/library';
import { SafeAvatar } from '../common/SafeMedia';

const STATUS_BADGE_MAP: Record<BorrowingStatus, string> = {
  Active: 'bg-indigo-tint text-on-indigo-tint',
  'Due Soon': 'bg-warning-container text-on-warning-container',
  Overdue: 'bg-light-error-container text-light-on-error-container',
  Returned: 'bg-success-container text-on-success-container',
};

export const DashboardView: React.FC = () => {
  const { stats, borrowings, categories, setActiveSection } = useLibrary();
  const [chartRange, setChartRange] = useState<ChartRange>('6m');
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const chartPoints = CHART_DATASETS[chartRange];
  const topFourCategories = categories.slice(0, 4);
  const categoryBarColors = [
    'bg-light-secondary dark:bg-dark-secondary',
    'bg-light-primary dark:bg-dark-primary',
    'bg-light-primary-container',
    'bg-light-secondary-container',
  ];

  const recentBorrowings = borrowings.slice(0, 5);

  const gridColsClass =
    chartRange === '12m'
      ? 'grid-cols-6 sm:grid-cols-12'
      : chartRange === 'ytd'
        ? 'grid-cols-4'
        : 'grid-cols-6';

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Library Overview
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Real-time circulation metrics, monthly borrowing trends, and active loans.
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setActiveSection('members')}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              person_add
            </span>
            <span>Add Member</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('books')}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container dark:hover:opacity-90 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span>Add Book</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Statistics Cards */}
      <section
        aria-label="Key library statistics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch"
      >
        <article className="h-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Total Books
            </h2>
            <span className="w-8 h-8 rounded bg-navy-tint text-on-navy-tint flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                menu_book
              </span>
            </span>
          </header>
          <div className="flex items-center justify-between gap-gutter-sm">
            <p className="font-headline text-display-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {stats.totalBooks.toLocaleString()}
            </p>
            <span className="font-label text-label-sm text-on-success-container bg-success-container px-gutter-sm py-gutter-xs rounded-full tabular-nums whitespace-nowrap">
              +3.2%
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            412 new volumes this quarter
          </p>
        </article>

        <article className="h-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Active Members
            </h2>
            <span className="w-8 h-8 rounded bg-indigo-tint text-on-indigo-tint flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                group
              </span>
            </span>
          </header>
          <div className="flex items-center justify-between gap-gutter-sm">
            <p className="font-headline text-display-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {stats.activeMembers.toLocaleString()}
            </p>
            <span className="font-label text-label-sm text-on-success-container bg-success-container px-gutter-sm py-gutter-xs rounded-full tabular-nums whitespace-nowrap">
              +128 mo
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            92% renewal rate in Dec
          </p>
        </article>

        <article className="h-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Books Borrowed
            </h2>
            <span className="w-8 h-8 rounded bg-indigo-tint text-on-indigo-tint flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                swap_horiz
              </span>
            </span>
          </header>
          <div className="flex items-center justify-between gap-gutter-sm">
            <p className="font-headline text-display-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {stats.booksBorrowed.toLocaleString()}
            </p>
            <span className="font-label text-label-sm text-on-indigo-tint bg-indigo-tint px-gutter-sm py-gutter-xs rounded-full tabular-nums whitespace-nowrap">
              84% cap
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Avg. loan duration 11.4 days
          </p>
        </article>

        <article className="h-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Overdue Books
            </h2>
            <span className="w-8 h-8 rounded bg-light-error-container text-light-on-error-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                schedule
              </span>
            </span>
          </header>
          <div className="flex items-center justify-between gap-gutter-sm">
            <p className="font-headline text-display-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {stats.overdueBooks.toLocaleString()}
            </p>
            <span className="font-label text-label-sm text-light-on-error-container bg-light-error-container px-gutter-sm py-gutter-xs rounded-full tabular-nums whitespace-nowrap">
              14 urgent
            </span>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Automated notices sent today
          </p>
        </article>
      </section>

      {/* Monthly Borrowing Trends Chart + Category Distribution */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch">
        {/* Interactive Analytics Chart (2/3 width) */}
        <article className="lg:col-span-2 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Monthly Borrowing Trends
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Checkouts vs. returns across all library branches
              </p>
            </div>

            <div className="flex items-center gap-gutter-sm">
              <div
                className="inline-flex rounded bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-xs border border-light-outline-variant dark:border-dark-outline-variant"
                role="tablist"
                aria-label="Chart range"
              >
                {(['6m', '12m', 'ytd'] as ChartRange[]).map((range) => {
                  const active = chartRange === range;
                  return (
                    <button
                      key={range}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setChartRange(range)}
                      className={`px-gutter-sm py-gutter-xs rounded font-label text-label-md uppercase transition-colors duration-150 whitespace-nowrap ${
                        active
                          ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-highest text-light-primary dark:text-dark-primary shadow-sm'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                      }`}
                    >
                      {range}
                    </button>
                  );
                })}
              </div>
            </div>
          </header>

          {/* Legend & Hover Readout */}
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-lg">
              <div className="flex items-center gap-gutter-xs">
                <span className="w-3 h-3 rounded-sm bg-light-secondary dark:bg-dark-secondary inline-block" />
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Borrowed
                </span>
              </div>
              <div className="flex items-center gap-gutter-xs">
                <span className="w-3 h-3 rounded-sm bg-light-primary-container inline-block" />
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Returned
                </span>
              </div>
            </div>

            {hoveredMonth && (
              <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {(() => {
                  const pt = chartPoints.find((p) => p.month === hoveredMonth);
                  if (!pt) return null;
                  return `${pt.month}: ${pt.borrowed.toLocaleString()} borrowed · ${pt.returned.toLocaleString()} returned`;
                })()}
              </div>
            )}
          </div>

          {/* Bar Chart Canvas */}
          <div className="w-full pt-gutter-sm">
            <div
              className={`grid ${gridColsClass} gap-gutter-sm sm:gap-gutter-md items-end h-52 border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-sm`}
            >
              {chartPoints.map((point) => (
                <div
                  key={point.month}
                  onMouseEnter={() => setHoveredMonth(point.month)}
                  onMouseLeave={() => setHoveredMonth(null)}
                  className="flex flex-col items-center gap-gutter-xs h-full justify-end group cursor-pointer"
                >
                  <div className="flex items-end gap-1 sm:gap-1.5 w-full justify-center h-44">
                    <div
                      className="w-3 sm:w-4 rounded-t bg-light-secondary dark:bg-dark-secondary transition-all duration-150 group-hover:bg-light-secondary-container"
                      style={{ height: `${point.borrowedPct}%` }}
                      title={`${point.month} Borrowed: ${point.borrowed.toLocaleString()}`}
                    />
                    <div
                      className="w-3 sm:w-4 rounded-t bg-light-primary-container opacity-80 transition-opacity duration-150 group-hover:opacity-100"
                      style={{ height: `${point.returnedPct}%` }}
                      title={`${point.month} Returned: ${point.returned.toLocaleString()}`}
                    />
                  </div>
                  <span
                    className={`font-label text-label-md tabular-nums ${
                      point.highlight
                        ? 'text-light-primary dark:text-dark-primary font-semibold'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {point.month}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </article>

        {/* Top Categories Breakdown (1/3 width) */}
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <header className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Top Categories
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Share of active loans by subject
            </p>
          </header>

          <div className="flex flex-col gap-gutter-md">
            {topFourCategories.map((cat, idx) => (
              <div key={cat.id} className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                    {cat.name}
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                    {cat.sharePercent}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                  <div
                    className={`h-full rounded-full ${categoryBarColors[idx % categoryBarColors.length]}`}
                    style={{ width: `${cat.sharePercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <footer className="pt-gutter-sm border-t border-light-surface-container-high dark:border-dark-surface-container-high flex items-center justify-between">
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {categories.length + 12} total categories
            </span>
            <button
              type="button"
              onClick={() => setActiveSection('books')}
              className="font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline"
            >
              Explore catalog
            </button>
          </footer>
        </article>
      </section>

      {/* Recent Borrowing Activity Table */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Recent Borrowing Activity
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Latest checkouts, returns, and overdue alerts
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveSection('borrowings')}
            className="font-label text-label-lg text-light-secondary dark:text-dark-secondary hover:underline whitespace-nowrap"
          >
            View all {stats.booksBorrowed.toLocaleString()} loans
          </button>
        </div>

        <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Member
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Book Title
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hidden md:table-cell"
                >
                  Issue Date
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Due Date
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-surface-container-high dark:divide-dark-surface-container-high">
              {recentBorrowings.map((loan) => (
                <tr
                  key={loan.id}
                  onClick={() => setActiveSection('borrowings')}
                  className="hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-150 cursor-pointer"
                >
                  <td className="px-gutter-md py-gutter-md">
                    <div className="flex items-center gap-gutter-sm">
                      <SafeAvatar
                        src={loan.memberAvatarUrl}
                        name={loan.memberName}
                        sizeClass="w-8 h-8"
                      />
                      <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface font-medium whitespace-nowrap">
                        {loan.memberName}
                      </span>
                    </div>
                  </td>
                  <td className="px-gutter-md py-gutter-md font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                    {loan.bookTitle}
                  </td>
                  <td className="px-gutter-md py-gutter-md font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums hidden md:table-cell whitespace-nowrap">
                    {loan.issueDate}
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
