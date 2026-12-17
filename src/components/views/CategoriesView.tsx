import React, { useState } from 'react';
import { useLibrary } from '../../context/LibraryContext';

export const CategoriesView: React.FC = () => {
  const { categories, addCategory, setActiveSection } = useLibrary();

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!name.trim() || !code.trim()) return;
    addCategory({
      name,
      code,
      description: description || 'Library subject classification and shelf index.',
    });
    setName('');
    setCode('');
    setDescription('');
    setSubmitted(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Subject Categories
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Classification schedules, active loan share, and shelf call-number ranges.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-gutter-lg items-start">
        <section className="xl:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {categories.map((cat) => (
            <article
              key={cat.id}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary">
                    {cat.code}
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {cat.catalogCount.toLocaleString()} vols
                  </span>
                </div>
                <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {cat.name}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {cat.description}
                </p>
              </div>

              <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-light-surface-container-high dark:border-dark-surface-container-high">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Circulation share
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {cat.sharePercent}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                  <div
                    className="h-full bg-light-secondary dark:bg-dark-secondary rounded-full"
                    style={{ width: `${Math.min(100, cat.sharePercent)}%` }}
                  />
                </div>
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveSection('books')}
                    className="font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline"
                  >
                    Browse titles
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* Add Category Form */}
        <aside className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex flex-col gap-gutter-xs border-b border-light-surface-container-high dark:border-dark-surface-container-high pb-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              Add Classification
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Create a subject shelf group for new acquisitions.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Category Name *
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Cognitive Science"
                className={`w-full rounded border bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none ${
                  submitted && !name.trim()
                    ? 'border-light-error'
                    : 'border-light-outline-variant dark:border-dark-outline-variant focus:border-light-secondary'
                }`}
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                LCC / Shelf Code *
              </span>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. BF 311"
                className={`w-full rounded border bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none ${
                  submitted && !code.trim()
                    ? 'border-light-error'
                    : 'border-light-outline-variant dark:border-dark-outline-variant focus:border-light-secondary'
                }`}
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Scope Description
              </span>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Subject topics covered by this shelf section..."
                className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-secondary focus:outline-none"
              />
            </label>

            <button
              type="submit"
              className="w-full px-gutter-md py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:bg-light-primary-container dark:hover:opacity-90"
            >
              Add Category
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
};
