import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { ADMIN_PROFILE } from '../../data/seedData';
import { SafeAvatar } from '../common/SafeMedia';
import { NAV_ITEMS } from './Sidebar';

interface TopHeaderProps {
  onOpenMobileMenu: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ onOpenMobileMenu }) => {
  const {
    activeSection,
    setActiveSection,
    globalSearch,
    setGlobalSearch,
    books,
    members,
    borrowings,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    stats,
  } = useLibrary();

  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const notifContainerRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      }
      if (e.key === 'Escape') {
        setSearchFocused(false);
        setNotifOpen(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
      }
      if (
        notifContainerRef.current &&
        !notifContainerRef.current.contains(e.target as Node)
      ) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return null;

    const matchedBooks = books
      .filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.isbn.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q)
      )
      .slice(0, 4);

    const matchedMembers = members
      .filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q) ||
          m.cardId.toLowerCase().includes(q)
      )
      .slice(0, 3);

    const matchedLoans = borrowings
      .filter(
        (l) =>
          l.bookTitle.toLowerCase().includes(q) ||
          l.memberName.toLowerCase().includes(q) ||
          l.memberCardId.toLowerCase().includes(q)
      )
      .slice(0, 3);

    return { matchedBooks, matchedMembers, matchedLoans };
  }, [globalSearch, books, members, borrowings]);

  const hasAnyMatches =
    searchResults &&
    (searchResults.matchedBooks.length > 0 ||
      searchResults.matchedMembers.length > 0 ||
      searchResults.matchedLoans.length > 0);

  return (
    <>
      <header className="h-16 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant px-gutter-md lg:px-gutter-lg flex items-center justify-between gap-gutter-md sticky top-0 z-30">
        {/* Left: Tablet/Mobile Menu + Compact Brand OR Desktop Search */}
        <div className="flex items-center gap-gutter-sm lg:hidden shrink-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              menu
            </span>
          </button>
          <div className="flex items-center gap-gutter-xs">
            <div className="w-7 h-7 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                local_library
              </span>
            </div>
            <span className="font-headline text-title-md text-light-primary dark:text-dark-primary whitespace-nowrap">
              LibraFlow
            </span>
          </div>
        </div>

        {/* Global Search Input */}
        <div ref={searchContainerRef} className="relative flex-1 max-w-xs sm:max-w-md">
          <label className="relative flex items-center w-full">
            <span
              className="material-symbols-outlined text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              ref={searchInputRef}
              type="search"
              value={globalSearch}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setGlobalSearch(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Search books, ISBN-13, or members..."
              aria-label="Global catalog and member search"
              className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container pl-10 pr-12 py-1.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:bg-light-surface-container-lowest dark:focus:bg-dark-surface-container-high focus:border-light-secondary dark:focus:border-dark-secondary focus:ring-2 focus:ring-light-secondary/20 focus:outline-none"
            />
            <span className="hidden sm:inline-block absolute right-2.5 px-gutter-xs rounded bg-light-surface-container-high dark:bg-dark-surface-container-highest font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none">
              ⌘K
            </span>
          </label>

          {/* Instant Search Dropdown */}
          {searchFocused && searchResults && (
            <div className="absolute left-0 right-0 top-full mt-1.5 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-lg overflow-hidden z-40">
              {!hasAnyMatches ? (
                <div className="p-gutter-md text-center">
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    No books, members, or loans matched "{globalSearch}".
                  </p>
                </div>
              ) : (
                <div className="max-h-80 overflow-y-auto divide-y divide-light-surface-container-high dark:divide-dark-surface-container-high">
                  {searchResults.matchedBooks.length > 0 && (
                    <div className="p-gutter-sm">
                      <p className="px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Books
                      </p>
                      {searchResults.matchedBooks.map((book) => (
                        <button
                          key={book.id}
                          type="button"
                          onClick={() => {
                            setActiveSection('books');
                            setSearchFocused(false);
                          }}
                          className="w-full px-gutter-sm py-1.5 rounded flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
                        >
                          <div className="min-w-0">
                            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface truncate">
                              {book.title}
                            </p>
                            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                              {book.author} · <span className="font-mono">{book.isbn}</span>
                            </p>
                          </div>
                          <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary shrink-0">
                            {book.availableCopies}/{book.totalCopies} avail
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.matchedMembers.length > 0 && (
                    <div className="p-gutter-sm">
                      <p className="px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Members
                      </p>
                      {searchResults.matchedMembers.map((member) => (
                        <button
                          key={member.id}
                          type="button"
                          onClick={() => {
                            setActiveSection('members');
                            setSearchFocused(false);
                          }}
                          className="w-full px-gutter-sm py-1.5 rounded flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
                        >
                          <div className="min-w-0">
                            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface truncate">
                              {member.name}
                            </p>
                            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                              {member.email} · <span className="font-mono">{member.cardId}</span>
                            </p>
                          </div>
                          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                            {member.tier}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {searchResults.matchedLoans.length > 0 && (
                    <div className="p-gutter-sm">
                      <p className="px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Borrowings
                      </p>
                      {searchResults.matchedLoans.map((loan) => (
                        <button
                          key={loan.id}
                          type="button"
                          onClick={() => {
                            setActiveSection('borrowings');
                            setSearchFocused(false);
                          }}
                          className="w-full px-gutter-sm py-1.5 rounded flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
                        >
                          <div className="min-w-0">
                            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface truncate">
                              {loan.bookTitle}
                            </p>
                            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                              {loan.memberName} · Due {loan.dueDate}
                            </p>
                          </div>
                          <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary shrink-0">
                            {loan.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Notifications & Librarian Profile */}
        <div className="flex items-center gap-gutter-sm lg:gap-gutter-md shrink-0">
          <div ref={notifContainerRef} className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label={`${unreadCount} unread notifications`}
              aria-expanded={notifOpen}
              className="relative inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary transition-colors duration-150"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                notifications
              </span>
              {unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-label text-label-sm flex items-center justify-center tabular-nums"
                >
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md shadow-lg z-40 overflow-hidden">
                <div className="px-gutter-md py-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                  <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Circulation Alerts
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="divide-y divide-light-surface-container-high dark:divide-dark-surface-container-high max-h-80 overflow-y-auto">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(n.id);
                        setActiveSection(n.targetSection);
                        setNotifOpen(false);
                      }}
                      className={`w-full px-gutter-md py-gutter-sm text-left flex flex-col gap-0.5 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors ${
                        !n.read ? 'bg-indigo-tint/25 dark:bg-dark-secondary-container/20' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-md font-semibold text-light-on-surface dark:text-dark-on-surface">
                          {n.title}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                          {n.time}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {n.detail}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div
            className="hidden sm:block h-6 w-px bg-light-outline-variant dark:bg-dark-outline-variant"
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={() => setActiveSection('settings')}
            className="flex items-center gap-gutter-sm rounded px-1 py-0.5 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors text-left"
          >
            <SafeAvatar src={ADMIN_PROFILE.avatarUrl} name={ADMIN_PROFILE.name} sizeClass="w-9 h-9" />
            <div className="hidden sm:flex flex-col">
              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface leading-tight whitespace-nowrap">
                {ADMIN_PROFILE.name}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-tight whitespace-nowrap">
                {ADMIN_PROFILE.role}
              </span>
            </div>
          </button>
        </div>
      </header>

      {/* Tablet / Mobile Horizontal Quick Nav Strip (matches Tablet Stitch Artifact) */}
      <nav
        aria-label="Section shortcuts"
        className="lg:hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-xs flex items-center gap-gutter-xs overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
              className={`px-gutter-md py-gutter-xs rounded font-label text-label-md whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'bg-indigo-tint text-on-indigo-tint dark:bg-dark-secondary-container dark:text-dark-on-secondary-container'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
              }`}
            >
              {item.showBadge ? `${item.label} (${stats.activeBadgeCount})` : item.label}
            </button>
          );
        })}
      </nav>
    </>
  );
};
