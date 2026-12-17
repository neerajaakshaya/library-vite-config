import React, { useMemo, useState } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { MemberTier } from '../../types/library';
import { validateEmail } from '../../utils/validation';
import { SafeAvatar } from '../common/SafeMedia';

export const MembersView: React.FC = () => {
  const {
    members,
    stats,
    globalSearch,
    setGlobalSearch,
    addMember,
    toggleMemberHold,
    showToast,
  } = useLibrary();

  const [tierFilter, setTierFilter] = useState<string>('All');
  const [fullName, setFullName] = useState('Nadia Kowalski');
  const [email, setEmail] = useState('nadia.k@');
  const [tier, setTier] = useState<MemberTier>('Standard');
  const [nameTouched, setNameTouched] = useState(false);

  // Interactive UI Feedback States demo controls
  const [isSyncing, setIsSyncing] = useState(false);
  const [marcStatus, setMarcStatus] = useState<'error' | 'retrying' | 'connected'>('error');

  const emailCheck = useMemo(() => validateEmail(email), [email]);
  const nameError = nameTouched && !fullName.trim();

  const filteredMembers = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return members.filter((m) => {
      if (tierFilter !== 'All' && m.tier !== tierFilter) return false;
      if (q) {
        return (
          m.name.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q) ||
          m.cardId.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [members, tierFilter, globalSearch]);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setNameTouched(true);
    if (!fullName.trim() || !emailCheck.valid) return;

    addMember({
      name: fullName,
      email,
      tier,
    });
    setFullName('');
    setEmail('');
    setTier('Standard');
    setNameTouched(false);
  };

  const handleRetryMarc = () => {
    setMarcStatus('retrying');
    window.setTimeout(() => {
      setMarcStatus('connected');
      showToast('MARC21 metadata service connection restored.');
    }, 900);
  };

  const handleTriggerSync = () => {
    setIsSyncing(true);
    window.setTimeout(() => {
      setIsSyncing(false);
      showToast('Member directory synchronized.');
    }, 1000);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Member Directory
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Active library patrons, membership tiers, and registration validation.
          </p>
        </div>

        <div className="inline-flex rounded bg-light-surface-container-low dark:bg-dark-surface-container p-1 border border-light-outline-variant dark:border-dark-outline-variant">
          {['All', 'Standard', 'Faculty Plus', 'Researcher'].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setTierFilter(option)}
              className={`px-3 py-1 rounded font-label text-label-md whitespace-nowrap transition-colors ${
                tierFilter === option
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-highest text-light-primary dark:text-dark-primary shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* 2-Column Split: Members List + Add Member Form */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-gutter-lg items-start">
        {/* Member Cards (2/3 width) */}
        <section
          aria-label="Member list"
          className="xl:col-span-2 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden"
        >
          <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
            <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Active Members ({stats.activeMembers.toLocaleString()})
            </h2>
            <button
              type="button"
              onClick={handleTriggerSync}
              className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-secondary dark:hover:text-dark-secondary"
            >
              {isSyncing ? 'SYNCING...' : 'SYNCED 12:40 UTC'}
            </button>
          </div>

          {filteredMembers.length === 0 ? (
            <div className="p-gutter-xl flex flex-col items-center text-center gap-gutter-sm">
              <span className="w-11 h-11 rounded-full bg-indigo-tint text-on-indigo-tint flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  search_off
                </span>
              </span>
              <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                No matching members
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No patron records match your current tier or search filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setTierFilter('All');
                  setGlobalSearch('');
                }}
                className="mt-gutter-xs px-gutter-md py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-primary dark:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-light-surface-container-high dark:divide-dark-surface-container-high">
              {filteredMembers.map((member) => {
                const isHold = member.status === 'Hold Active';
                const tierBadgeClass = isHold
                  ? 'bg-light-error-container text-light-on-error-container'
                  : member.tier === 'Faculty Plus' || member.tier === 'Researcher'
                    ? 'bg-indigo-tint text-on-indigo-tint'
                    : 'bg-success-container text-on-success-container';

                return (
                  <div
                    key={member.id}
                    className="px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors"
                  >
                    <div className="flex items-center gap-gutter-md min-w-0">
                      <SafeAvatar src={member.avatarUrl} name={member.name} sizeClass="w-11 h-11" />
                      <div className="flex flex-col min-w-0">
                        <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                          {member.name}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {member.email} ·{' '}
                          <span className="font-mono text-mono-sm">{member.cardId}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-gutter-md shrink-0">
                      {member.overdueCount > 0 ? (
                        <span className="font-body text-body-sm text-light-error dark:text-dark-error tabular-nums">
                          {member.overdueCount} overdue
                        </span>
                      ) : (
                        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {member.activeLoans} active {member.activeLoans === 1 ? 'loan' : 'loans'}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => toggleMemberHold(member.id)}
                        title="Click to toggle account hold status"
                        className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap transition-opacity hover:opacity-85 ${tierBadgeClass}`}
                      >
                        {isHold ? 'Hold Active' : member.tier}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Add Member Form with Validation (1/3 width) */}
        <aside className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex flex-col gap-gutter-xs border-b border-light-surface-container-high dark:border-dark-surface-container-high pb-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Add Member
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Issue a new library card and digital credentials.
            </p>
          </header>

          <form onSubmit={handleRegister} className="flex flex-col gap-gutter-md" noValidate>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Full Name *
              </span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                onBlur={() => setNameTouched(true)}
                placeholder="Patron full name"
                aria-invalid={nameError}
                className={`w-full rounded border bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 ${
                  nameError
                    ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                    : 'border-light-outline-variant dark:border-dark-outline-variant focus:border-light-secondary focus:ring-light-secondary/20'
                }`}
              />
              {nameError && (
                <span
                  role="alert"
                  className="font-body text-body-sm text-light-error dark:text-dark-error flex items-center gap-gutter-xs"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    error
                  </span>
                  Full name is required.
                </span>
              )}
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Email Address *
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!emailCheck.valid}
                aria-describedby="member-email-err"
                className={`w-full rounded border bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 ${
                  emailCheck.valid
                    ? 'border-success focus:border-success focus:ring-success/20'
                    : 'border-light-error focus:border-light-error focus:ring-light-error/20'
                }`}
              />
              <span
                id="member-email-err"
                role={emailCheck.valid ? undefined : 'alert'}
                className={`font-body text-body-sm flex items-center gap-gutter-xs ${
                  emailCheck.valid ? 'text-success' : 'text-light-error dark:text-dark-error'
                }`}
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  {emailCheck.valid ? 'check_circle' : 'error'}
                </span>
                {emailCheck.message}
              </span>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Membership Tier
              </span>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value as MemberTier)}
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:outline-none"
              >
                <option value="Standard">Standard (5 loans)</option>
                <option value="Faculty Plus">Faculty Plus (15 loans)</option>
                <option value="Researcher">Researcher (25 loans)</option>
              </select>
            </label>

            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-surface-container-high dark:border-dark-surface-container-high">
              <button
                type="submit"
                className="w-full px-gutter-md py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container dark:hover:opacity-90 transition-colors"
              >
                Register Member
              </button>
            </div>
          </form>
        </aside>
      </div>

      {/* System Feedback States: Empty State, Loading Skeleton, Error State */}
      <section aria-label="System UI states" className="flex flex-col gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
            UI Feedback States
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Standardized empty, loading skeleton, and error recovery patterns across LibraFlow.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {/* Empty State */}
          <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col items-center text-center justify-center gap-gutter-sm">
            <span className="w-11 h-11 rounded-full bg-indigo-tint text-on-indigo-tint flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                search_off
              </span>
            </span>
            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              No matching reservations
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No hold requests match your current filter criteria.
            </p>
            <button
              type="button"
              onClick={() => {
                setTierFilter('All');
                setGlobalSearch('');
                showToast('Reservation filters cleared.');
              }}
              className="mt-gutter-xs px-gutter-md py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-primary dark:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
            >
              Clear Filters
            </button>
          </article>

          {/* Loading Skeleton State */}
          <article
            aria-busy="true"
            aria-label="Loading member records"
            className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md"
          >
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Loading Catalog Sync...
              </span>
              <button
                type="button"
                onClick={handleTriggerSync}
                className="font-mono text-mono-sm text-light-primary dark:text-dark-primary hover:underline"
              >
                {isSyncing ? 'SYNCING' : 'FETCHING'}
              </button>
            </div>
            <div className="flex flex-col gap-gutter-sm animate-pulse">
              <div className="flex items-center gap-gutter-sm">
                <div className="w-10 h-10 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high" />
                <div className="flex-1 flex flex-col gap-gutter-xs">
                  <div className="h-3.5 w-3/4 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high" />
                  <div className="h-3 w-1/2 rounded bg-light-surface-container dark:bg-dark-surface-container-highest" />
                </div>
              </div>
              <div className="h-3 w-full rounded bg-light-surface-container dark:bg-dark-surface-container-highest" />
              <div className="h-3 w-5/6 rounded bg-light-surface-container dark:bg-dark-surface-container-highest" />
            </div>
          </article>

          {/* Error Recovery State */}
          {marcStatus === 'connected' ? (
            <article className="bg-success-container/40 border border-success rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-start gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-headline-md text-success shrink-0"
                  aria-hidden="true"
                >
                  cloud_done
                </span>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-md text-on-success-container dark:text-dark-on-surface">
                    MARC21 Service Connected
                  </h3>
                  <p className="font-body text-body-sm text-on-success-container dark:text-dark-on-surface-variant">
                    External bibliographic metadata lookup is online and ready.
                  </p>
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setMarcStatus('error')}
                  className="px-gutter-md py-gutter-xs rounded border border-success text-success font-label text-label-md hover:bg-success/10"
                >
                  Simulate Outage
                </button>
              </div>
            </article>
          ) : (
            <article
              role="alert"
              className="bg-light-error-container/40 dark:bg-dark-error-container/30 border border-light-error dark:border-dark-error rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm"
            >
              <div className="flex items-start gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-headline-md text-light-error dark:text-dark-error shrink-0"
                  aria-hidden="true"
                >
                  cloud_off
                </span>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-md text-light-on-error-container dark:text-dark-on-error-container">
                    ISBN Lookup Unavailable
                  </h3>
                  <p className="font-body text-body-sm text-light-on-error-container dark:text-dark-on-error-container">
                    Unable to reach external MARC21 metadata service (HTTP 503).
                  </p>
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleRetryMarc}
                  disabled={marcStatus === 'retrying'}
                  className="px-gutter-md py-gutter-xs rounded bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error font-label text-label-md hover:opacity-90 disabled:opacity-60"
                >
                  {marcStatus === 'retrying' ? 'Connecting...' : 'Retry Connection'}
                </button>
              </div>
            </article>
          )}
        </div>
      </section>
    </div>
  );
};
