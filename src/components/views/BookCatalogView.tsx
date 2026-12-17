import React, { useMemo, useState } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { Book, BookStatus } from '../../types/library';
import { validateIsbn13 } from '../../utils/validation';
import { SafeBookCover } from '../common/SafeMedia';

function getBookStatusInfo(book: Book): {
  status: BookStatus;
  label: string;
  badgeClass: string;
} {
  if (book.availableCopies > 0) {
    return {
      status: 'Available',
      label: `Available (${book.availableCopies}/${book.totalCopies})`,
      badgeClass: 'bg-success-container text-on-success-container',
    };
  }
  if (book.reservedCopies > 0) {
    return {
      status: 'Reserved',
      label: `Reserved (${book.reservedCopies}/${book.totalCopies})`,
      badgeClass: 'bg-indigo-tint text-on-indigo-tint',
    };
  }
  return {
    status: 'Checked Out',
    label: `Checked Out (0/${book.totalCopies})`,
    badgeClass: 'bg-warning-container text-on-warning-container',
  };
}

export const BookCatalogView: React.FC = () => {
  const { books, globalSearch, setGlobalSearch, addBook, updateBook, deleteBook } = useLibrary();

  const [categoryFilter, setCategoryFilter] = useState('All Categories');
  const [statusFilter, setStatusFilter] = useState('All Status');

  // Form state (supports both Add New Book and Edit Book)
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [isbn, setIsbn] = useState('978-0-14-312774-1');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('Donella H. Meadows');
  const [category, setCategory] = useState('Systems');
  const [copies, setCopies] = useState(4);
  const [titleTouched, setTitleTouched] = useState(true); // Mirrors Stitch validation preview until user types
  const [authorTouched, setAuthorTouched] = useState(false);

  const isbnCheck = useMemo(() => validateIsbn13(isbn), [isbn]);
  const titleError = titleTouched && !title.trim();
  const authorError = authorTouched && !author.trim();

  const categoryOptions = useMemo(() => {
    const base = ['Computer Science', 'Architecture', 'Literature', 'Physics & Math', 'Systems'];
    const dynamic = Array.from(new Set(books.map((b) => b.category)));
    return Array.from(new Set([...base, ...dynamic]));
  }, [books]);

  const filteredBooks = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return books.filter((book) => {
      if (categoryFilter !== 'All Categories' && book.category !== categoryFilter) {
        return false;
      }
      const statusInfo = getBookStatusInfo(book);
      if (statusFilter !== 'All Status' && statusInfo.status !== statusFilter) {
        return false;
      }
      if (q) {
        const matches =
          book.title.toLowerCase().includes(q) ||
          book.author.toLowerCase().includes(q) ||
          book.isbn.toLowerCase().includes(q) ||
          book.category.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [books, categoryFilter, statusFilter, globalSearch]);

  const resetForm = () => {
    setEditingBookId(null);
    setIsbn('');
    setTitle('');
    setAuthor('');
    setCategory('Computer Science');
    setCopies(1);
    setTitleTouched(false);
    setAuthorTouched(false);
  };

  const handleEditBook = (book: Book) => {
    setEditingBookId(book.id);
    setIsbn(book.isbn);
    setTitle(book.title);
    setAuthor(book.author);
    setCategory(book.category);
    setCopies(book.totalCopies);
    setTitleTouched(false);
    setAuthorTouched(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTitleTouched(true);
    setAuthorTouched(true);

    if (!isbnCheck.valid || !title.trim() || !author.trim()) {
      return;
    }

    const parsedCopies = Math.max(1, Number(copies) || 1);

    if (editingBookId) {
      const existing = books.find((b) => b.id === editingBookId);
      const checkedOutCount = existing
        ? Math.max(0, existing.totalCopies - existing.availableCopies)
        : 0;
      updateBook(editingBookId, {
        isbn: isbnCheck.formatted,
        title: title.trim(),
        author: author.trim(),
        category,
        totalCopies: parsedCopies,
        availableCopies: Math.max(0, parsedCopies - checkedOutCount),
      });
      resetForm();
      return;
    }

    addBook({
      isbn: isbnCheck.formatted,
      title: title.trim(),
      author: author.trim(),
      category,
      totalCopies: parsedCopies,
      availableCopies: parsedCopies,
    });
    resetForm();
  };

  const clearFilters = () => {
    setCategoryFilter('All Categories');
    setStatusFilter('All Status');
    setGlobalSearch('');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header & Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Book Catalog
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Manage volumes, ISBN-13 records, cover editions, and shelf availability.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:ring-2 focus:ring-light-secondary/20 focus:outline-none"
          >
            <option>All Categories</option>
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by availability"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:ring-2 focus:ring-light-secondary/20 focus:outline-none"
          >
            <option>All Status</option>
            <option>Available</option>
            <option>Checked Out</option>
            <option>Reserved</option>
          </select>
        </div>
      </div>

      {/* 2-Column Split: Book Management Grid + Add Book Validation Form */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-gutter-lg items-start">
        {/* Book Catalog Grid (2/3 width) */}
        <section aria-label="Book inventory" className="xl:col-span-2">
          {filteredBooks.length === 0 ? (
            <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-xl flex flex-col items-center text-center justify-center gap-gutter-sm">
              <span className="w-11 h-11 rounded-full bg-indigo-tint text-on-indigo-tint flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  search_off
                </span>
              </span>
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                No matching volumes
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No books in the catalog match your active filters or search query.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-gutter-xs px-gutter-md py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-primary dark:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              {filteredBooks.map((book) => {
                const statusInfo = getBookStatusInfo(book);
                const isEditingThis = editingBookId === book.id;
                return (
                  <article
                    key={book.id}
                    className={`bg-light-surface-container-lowest dark:bg-dark-surface-container border rounded-md p-gutter-md flex gap-gutter-md transition-colors ${
                      isEditingThis
                        ? 'border-light-secondary dark:border-dark-secondary ring-2 ring-light-secondary/15'
                        : 'border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  >
                    <SafeBookCover
                      src={book.coverUrl}
                      title={book.title}
                      author={book.author}
                      category={book.category}
                    />
                    <div className="flex flex-col justify-between flex-1 min-w-0 gap-gutter-xs">
                      <div className="flex flex-col gap-gutter-xs">
                        <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface leading-snug">
                          {book.title}
                        </h2>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {book.author} · {book.category}
                        </p>
                        <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          ISBN {book.isbn}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-gutter-xs border-t border-light-surface-container-high dark:border-dark-surface-container-high">
                        <span
                          className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap ${statusInfo.badgeClass}`}
                        >
                          {statusInfo.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleEditBook(book)}
                          className="font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline"
                        >
                          {isEditingThis ? 'Editing' : 'Edit'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Add / Edit Book Form with Real Validation States (1/3 width) */}
        <aside className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex flex-col gap-gutter-xs border-b border-light-surface-container-high dark:border-dark-surface-container-high pb-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              {editingBookId ? 'Edit Volume' : 'Add New Book'}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {editingBookId
                ? 'Update catalog metadata, ISBN-13, or copy allocation.'
                : 'Register a volume with ISBN-13 checksum validation.'}
            </p>
          </header>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
            {/* ISBN-13 Field */}
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                ISBN-13 *
              </span>
              <input
                type="text"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                placeholder="978-0-14-312774-1"
                aria-invalid={!isbnCheck.valid}
                aria-describedby="isbn-validation-msg"
                className={`w-full rounded border bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 ${
                  isbnCheck.valid
                    ? 'border-success focus:border-success focus:ring-success/20'
                    : 'border-light-error focus:border-light-error focus:ring-light-error/20'
                }`}
              />
              <span
                id="isbn-validation-msg"
                role={isbnCheck.valid ? undefined : 'alert'}
                className={`font-body text-body-sm flex items-center gap-gutter-xs ${
                  isbnCheck.valid
                    ? 'text-success'
                    : 'text-light-error dark:text-dark-error'
                }`}
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  {isbnCheck.valid ? 'check_circle' : 'error'}
                </span>
                {isbnCheck.message}
              </span>
            </label>

            {/* Book Title Field */}
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Book Title *
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={() => setTitleTouched(true)}
                placeholder="Enter full book title"
                aria-invalid={titleError}
                aria-describedby="title-error-msg"
                className={`w-full rounded border bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-2 ${
                  titleError
                    ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                    : 'border-light-outline-variant dark:border-dark-outline-variant focus:border-light-secondary focus:ring-light-secondary/20'
                }`}
              />
              {titleError && (
                <span
                  id="title-error-msg"
                  role="alert"
                  className="font-body text-body-sm text-light-error dark:text-dark-error flex items-center gap-gutter-xs"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    error
                  </span>
                  Book title is required before saving to catalog.
                </span>
              )}
            </label>

            {/* Primary Author */}
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Primary Author *
              </span>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                onBlur={() => setAuthorTouched(true)}
                placeholder="Author full name"
                aria-invalid={authorError}
                className={`w-full rounded border bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 ${
                  authorError
                    ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                    : 'border-light-outline-variant dark:border-dark-outline-variant focus:border-light-secondary focus:ring-light-secondary/20'
                }`}
              />
              {authorError && (
                <span
                  role="alert"
                  className="font-body text-body-sm text-light-error dark:text-dark-error flex items-center gap-gutter-xs"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    error
                  </span>
                  Primary author is required.
                </span>
              )}
            </label>

            {/* Category & Copies */}
            <div className="grid grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Category
                </span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-sm py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:outline-none"
                >
                  {categoryOptions.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Copies
                </span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={copies}
                  onChange={(e) => setCopies(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-sm py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-light-secondary focus:outline-none"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-surface-container-high dark:border-dark-surface-container-high">
              {editingBookId && (
                <button
                  type="button"
                  onClick={() => {
                    deleteBook(editingBookId);
                    resetForm();
                  }}
                  className="mr-auto px-gutter-sm py-gutter-sm rounded text-light-error dark:text-dark-error font-label text-label-md hover:bg-light-error-container/30"
                >
                  Delete
                </button>
              )}
              <button
                type="button"
                onClick={resetForm}
                className="px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high whitespace-nowrap"
              >
                {editingBookId ? 'Cancel' : 'Reset'}
              </button>
              <button
                type="submit"
                className="px-gutter-md py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container dark:hover:opacity-90 whitespace-nowrap"
              >
                {editingBookId ? 'Update Book' : 'Save Book'}
              </button>
            </div>
          </form>
        </aside>
      </div>
    </div>
  );
};
