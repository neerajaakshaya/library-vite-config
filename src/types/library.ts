export type NavSection =
  | 'dashboard'
  | 'books'
  | 'members'
  | 'borrowings'
  | 'returns'
  | 'categories'
  | 'settings';

export type BookStatus = 'Available' | 'Checked Out' | 'Reserved';

export interface Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
  category: string;
  totalCopies: number;
  availableCopies: number;
  reservedCopies: number;
  coverUrl?: string;
  shelfLocation: string;
  addedAt: string;
}

export type MemberTier = 'Standard' | 'Faculty Plus' | 'Researcher';
export type MemberStatus = 'Active' | 'Hold Active';

export interface Member {
  id: string;
  cardId: string;
  name: string;
  email: string;
  tier: MemberTier;
  status: MemberStatus;
  activeLoans: number;
  overdueCount: number;
  avatarUrl?: string;
  joinedAt: string;
}

export type BorrowingStatus = 'Active' | 'Due Soon' | 'Overdue' | 'Returned';

export interface Borrowing {
  id: string;
  memberId: string;
  memberName: string;
  memberAvatarUrl?: string;
  memberCardId: string;
  bookId: string;
  bookTitle: string;
  bookIsbn: string;
  issueDate: string;
  dueDate: string;
  returnedDate?: string;
  status: BorrowingStatus;
}

export interface CategoryRecord {
  id: string;
  name: string;
  code: string;
  description: string;
  sharePercent: number;
  catalogCount: number;
}

export interface LibraryNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  severity: 'overdue' | 'warning' | 'info';
  read: boolean;
  targetSection: NavSection;
}

export interface LibrarySettings {
  branchName: string;
  loanPeriodDays: number;
  maxRenewals: number;
  autoOverdueNotices: boolean;
  darkMode: boolean;
}

export type ChartRange = '6m' | '12m' | 'ytd';

export interface MonthlyChartPoint {
  month: string;
  borrowed: number;
  returned: number;
  borrowedPct: number;
  returnedPct: number;
  highlight?: boolean;
}
