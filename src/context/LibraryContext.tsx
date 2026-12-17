import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_BOOKS,
  INITIAL_BORROWINGS,
  INITIAL_CATEGORIES,
  INITIAL_MEMBERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SETTINGS,
  KPI_BASELINE,
} from '../data/seedData';
import {
  Book,
  Borrowing,
  CategoryRecord,
  LibraryNotification,
  LibrarySettings,
  Member,
  MemberTier,
  NavSection,
} from '../types/library';

interface PersistedState {
  books: Book[];
  members: Member[];
  borrowings: Borrowing[];
  categories: CategoryRecord[];
  notifications: LibraryNotification[];
  settings: LibrarySettings;
}

interface LibraryContextValue extends PersistedState {
  activeSection: NavSection;
  setActiveSection: (section: NavSection) => void;
  globalSearch: string;
  setGlobalSearch: (query: string) => void;
  stats: {
    totalBooks: number;
    activeMembers: number;
    booksBorrowed: number;
    overdueBooks: number;
    activeBadgeCount: number;
  };
  toastMessage: string | null;
  showToast: (msg: string) => void;
  addBook: (book: Omit<Book, 'id' | 'addedAt' | 'reservedCopies' | 'shelfLocation'>) => void;
  updateBook: (id: string, patch: Partial<Book>) => void;
  deleteBook: (id: string) => void;
  addMember: (input: { name: string; email: string; tier: MemberTier }) => Member;
  toggleMemberHold: (id: string) => void;
  issueBorrowing: (input: { bookId: string; memberId: string; dueDays?: number }) => boolean;
  returnBorrowing: (borrowingId: string) => void;
  renewBorrowing: (borrowingId: string) => void;
  addCategory: (input: { name: string; code: string; description: string }) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (patch: Partial<LibrarySettings>) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'libraflow_admin_state_v1';

const defaultPersistedState: PersistedState = {
  books: INITIAL_BOOKS,
  members: INITIAL_MEMBERS,
  borrowings: INITIAL_BORROWINGS,
  categories: INITIAL_CATEGORIES,
  notifications: INITIAL_NOTIFICATIONS,
  settings: INITIAL_SETTINGS,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultPersistedState;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      books: Array.isArray(parsed.books) && parsed.books.length > 0 ? parsed.books : INITIAL_BOOKS,
      members:
        Array.isArray(parsed.members) && parsed.members.length > 0 ? parsed.members : INITIAL_MEMBERS,
      borrowings:
        Array.isArray(parsed.borrowings) && parsed.borrowings.length > 0
          ? parsed.borrowings
          : INITIAL_BORROWINGS,
      categories:
        Array.isArray(parsed.categories) && parsed.categories.length > 0
          ? parsed.categories
          : INITIAL_CATEGORIES,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : INITIAL_NOTIFICATIONS,
      settings: parsed.settings ? { ...INITIAL_SETTINGS, ...parsed.settings } : INITIAL_SETTINGS,
    };
  } catch {
    return defaultPersistedState;
  }
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

export const LibraryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.darkMode]);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const stats = useMemo(() => {
    const totalCopies = state.books.reduce((acc, b) => acc + b.totalCopies, 0);
    const activeLoansCount = state.borrowings.filter((l) => l.status !== 'Returned').length;
    const overdueCount = state.borrowings.filter((l) => l.status === 'Overdue').length;

    return {
      totalBooks: KPI_BASELINE.totalBooksBase + totalCopies,
      activeMembers: KPI_BASELINE.activeMembersBase + state.members.length,
      booksBorrowed: KPI_BASELINE.borrowedBase + activeLoansCount,
      overdueBooks: Math.max(0, KPI_BASELINE.overdueBase + overdueCount),
      activeBadgeCount: 5 + activeLoansCount, // Matches "12" initially (5 + 7 active loans) and updates live
    };
  }, [state.books, state.members, state.borrowings]);

  const addBook = (bookInput: Omit<Book, 'id' | 'addedAt' | 'reservedCopies' | 'shelfLocation'>) => {
    const newBook: Book = {
      ...bookInput,
      id: `book-${Date.now()}`,
      reservedCopies: 0,
      shelfLocation: 'New Acquisitions · Desk B',
      addedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      books: [newBook, ...prev.books],
    }));
    showToast(`Added "${newBook.title}" to catalog.`);
  };

  const updateBook = (id: string, patch: Partial<Book>) => {
    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
    showToast('Catalog record updated.');
  };

  const deleteBook = (id: string) => {
    setState((prev) => ({
      ...prev,
      books: prev.books.filter((b) => b.id !== id),
    }));
    showToast('Book removed from catalog.');
  };

  const addMember = (input: { name: string; email: string; tier: MemberTier }): Member => {
    const randomDigits = Math.floor(2000 + Math.random() * 7900);
    const newMember: Member = {
      id: `member-${Date.now()}`,
      cardId: `LF-${randomDigits}`,
      name: input.name.trim(),
      email: input.email.trim(),
      tier: input.tier,
      status: 'Active',
      activeLoans: 0,
      overdueCount: 0,
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      members: [newMember, ...prev.members],
    }));
    showToast(`Issued library card ${newMember.cardId} to ${newMember.name}.`);
    return newMember;
  };

  const toggleMemberHold = (id: string) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === id
          ? { ...m, status: m.status === 'Hold Active' ? 'Active' : 'Hold Active' }
          : m
      ),
    }));
    showToast('Member account status updated.');
  };

  const issueBorrowing = ({
    bookId,
    memberId,
    dueDays,
  }: {
    bookId: string;
    memberId: string;
    dueDays?: number;
  }): boolean => {
    const book = state.books.find((b) => b.id === bookId);
    const member = state.members.find((m) => m.id === memberId);
    if (!book || !member || book.availableCopies <= 0) {
      return false;
    }

    const now = new Date('2026-12-17T12:00:00');
    const days = dueDays ?? state.settings.loanPeriodDays;
    const due = new Date(now.getTime() + days * 86400000);
    const fmt = (d: Date) =>
      d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

    const newLoan: Borrowing = {
      id: `loan-${Date.now()}`,
      memberId: member.id,
      memberName: member.name,
      memberAvatarUrl: member.avatarUrl,
      memberCardId: member.cardId,
      bookId: book.id,
      bookTitle: book.title,
      bookIsbn: book.isbn,
      issueDate: fmt(now),
      dueDate: fmt(due),
      status: days <= 2 ? 'Due Soon' : 'Active',
    };

    setState((prev) => ({
      ...prev,
      borrowings: [newLoan, ...prev.borrowings],
      books: prev.books.map((b) =>
        b.id === book.id ? { ...b, availableCopies: Math.max(0, b.availableCopies - 1) } : b
      ),
      members: prev.members.map((m) =>
        m.id === member.id ? { ...m, activeLoans: m.activeLoans + 1 } : m
      ),
    }));
    showToast(`Checked out "${book.title}" to ${member.name}.`);
    return true;
  };

  const returnBorrowing = (borrowingId: string) => {
    const target = state.borrowings.find((l) => l.id === borrowingId);
    if (!target || target.status === 'Returned') return;

    const todayStr = 'Dec 17, 2026';

    setState((prev) => ({
      ...prev,
      borrowings: prev.borrowings.map((l) =>
        l.id === borrowingId ? { ...l, status: 'Returned', returnedDate: todayStr } : l
      ),
      books: prev.books.map((b) =>
        b.id === target.bookId
          ? { ...b, availableCopies: Math.min(b.totalCopies, b.availableCopies + 1) }
          : b
      ),
      members: prev.members.map((m) => {
        if (m.id !== target.memberId) return m;
        const nextOverdue =
          target.status === 'Overdue' ? Math.max(0, m.overdueCount - 1) : m.overdueCount;
        return {
          ...m,
          activeLoans: Math.max(0, m.activeLoans - 1),
          overdueCount: nextOverdue,
          status: nextOverdue === 0 ? 'Active' : m.status,
        };
      }),
    }));
    showToast(`Checked in "${target.bookTitle}".`);
  };

  const renewBorrowing = (borrowingId: string) => {
    const target = state.borrowings.find((l) => l.id === borrowingId);
    if (!target || target.status === 'Returned') return;

    const parsedDue = new Date(target.dueDate);
    const nextDue = Number.isNaN(parsedDue.getTime())
      ? new Date('2026-12-31T12:00:00')
      : new Date(parsedDue.getTime() + 7 * 86400000);

    const nextDueStr = nextDue.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });

    setState((prev) => ({
      ...prev,
      borrowings: prev.borrowings.map((l) =>
        l.id === borrowingId ? { ...l, dueDate: nextDueStr, status: 'Active' } : l
      ),
    }));
    showToast(`Extended loan for "${target.bookTitle}" to ${nextDueStr}.`);
  };

  const addCategory = (input: { name: string; code: string; description: string }) => {
    const newCat: CategoryRecord = {
      id: `cat-${Date.now()}`,
      name: input.name.trim(),
      code: input.code.trim().toUpperCase(),
      description: input.description.trim(),
      sharePercent: 6,
      catalogCount: 120,
    };
    setState((prev) => ({
      ...prev,
      categories: [...prev.categories, newCat],
    }));
    showToast(`Category "${newCat.name}" added.`);
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const updateSettings = (patch: Partial<LibrarySettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
    showToast('Console preferences saved.');
  };

  const resetDemoData = () => {
    setState(defaultPersistedState);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    showToast('Demo catalog and circulation records restored.');
  };

  return (
    <LibraryContext.Provider
      value={{
        ...state,
        activeSection,
        setActiveSection,
        globalSearch,
        setGlobalSearch,
        stats,
        toastMessage,
        showToast,
        addBook,
        updateBook,
        deleteBook,
        addMember,
        toggleMemberHold,
        issueBorrowing,
        returnBorrowing,
        renewBorrowing,
        addCategory,
        markNotificationRead,
        markAllNotificationsRead,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
};

export function useLibrary(): LibraryContextValue {
  const ctx = useContext(LibraryContext);
  if (!ctx) {
    throw new Error('useLibrary must be used within LibraryProvider');
  }
  return ctx;
}
