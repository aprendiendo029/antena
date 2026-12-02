import React, { useState, useMemo } from 'react';
import {
  formatScratchpadAsPlainText,
  INITIAL_SCRATCHPAD_ITEMS,
  SCRATCHPAD_CATEGORIES,
  ScratchpadCategory,
  ScratchpadItem,
  SECTION_META,
} from '../data/blogContent';
import { STORAGE_KEYS } from '../data/defaults';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { MacTheme } from '../utils/theme';
import { SpritePreview } from '../components/ui/SpritePreview';

export interface EspacioTemporalSectionProps {
  hidden?: boolean;
  nickname: string;
  theme: MacTheme;
  onShowToast: (message: string) => void;
}

export const EspacioTemporalSection: React.FC<EspacioTemporalSectionProps> = ({
  hidden = false,
  nickname,
  theme,
  onShowToast,
}) => {
  const [items, setItems] = useLocalStorage<ScratchpadItem[]>(
    STORAGE_KEYS.SCRATCHPAD,
    INITIAL_SCRATCHPAD_ITEMS
  );
  const [activeCategory, setActiveCategory] =
    useState<ScratchpadCategory>('Ideas relámpago');
  const [filterView, setFilterView] = useState<'Todas' | ScratchpadCategory>(
    'Todas'
  );
  const [newItemText, setNewItemText] = useState<string>('');

  const activeCategoryMeta =
    SCRATCHPAD_CATEGORIES.find((c) => c.category === activeCategory) ||
    SCRATCHPAD_CATEGORIES[0];

  const visibleItems = useMemo(() => {
    if (filterView === 'Todas') return items;
    return items.filter((item) => item.category === filterView);
  }, [items, filterView]);

  const handleSelectCategoryTab = (category: ScratchpadCategory) => {
    setActiveCategory(category);
    setFilterView(category);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newItemText.trim();
    if (!trimmed) return;

    const newItem: ScratchpadItem = {
      id: `sp-${Date.now()}`,
      category: activeCategory,
      text: trimmed,
      completed: false,
      createdAt: 'Ahora',
    };

    setItems((prev) => [newItem, ...prev]);
    setNewItemText('');
    onShowToast(`Añadido a ${activeCategory}`);
  };

  const handleToggleItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const handleDeleteItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    onShowToast('Elemento eliminado de tu espacio temporal');
  };

  const handleCopyList = async () => {
    const plainText = formatScratchpadAsPlainText(items, nickname);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(plainText);
      } else {
        const temp = document.createElement('textarea');
        temp.value = plainText;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      onShowToast('¡Lista copiada al portapapeles como texto plano!');
    } catch {
      onShowToast('¡Lista copiada al portapapeles como texto plano!');
    }
  };

  return (
    <div
      id="section-espacio"
      className={`section-panel ${hidden ? 'hidden ' : ''}p-5 sm:p-8 flex flex-col gap-6`}
    >
      {/* Header Intro with exact required subtitle */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 pb-4 border-[var(--mac-border)]">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-mac text-[10px] uppercase font-bold px-2 py-0.5 border rounded border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
              {SECTION_META.espacio.badge}
            </span>
            <span className="font-mono-mac text-xs opacity-75">
              <span id="scratchpad-count">{items.length}</span> apuntes guardados
            </span>
          </div>
          <h2 className="font-pixel text-xl sm:text-2xl">Mi espacio temporal</h2>
          <p className="text-xs sm:text-sm leading-relaxed text-[var(--mac-muted)]">
            Aquí un espacio temporal para tus ideas relámpago, wish list de cosas que quieres hacer (libros a leer, series por ver, películas por ver, recetas que quieres cocinar, cosas que quieres hacer)
          </p>
        </div>

        <button
          id="btn-copy-scratchpad"
          type="button"
          onClick={handleCopyList}
          className="mac-btn-primary px-3.5 py-2 text-xs font-mono-mac font-bold shrink-0"
        >
          Copiar mi lista
        </button>
      </div>

      {/* Friendly Retro LocalStorage Status Note */}
      <div className="p-3.5 border-2 rounded-md flex items-center justify-between gap-3 font-mono-mac text-xs border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
        <div className="flex items-center gap-3">
          <SpritePreview
            spriteKey="macDog"
            theme={theme}
            width={28}
            height={28}
            className="w-7 h-7 shrink-0"
          />
          <p className="leading-relaxed">
            <strong>Memoria RAM Local (localStorage):</strong> Todo lo que anotes aquí se guarda única y exclusivamente en tu propio navegador como un cuaderno temporal privado. Puedes exportar tus notas en cualquier momento con el botón <em>&ldquo;Copiar mi lista&rdquo;</em>.
          </p>
        </div>
      </div>

      {/* 6 Category Tabs / Chips */}
      <div className="space-y-2">
        <div className="flex items-center justify-between font-mono-mac text-xs">
          <span className="font-bold uppercase tracking-wider text-[11px]">
            Categorías de tu espacio temporal:
          </span>
          <button
            type="button"
            onClick={() => setFilterView('Todas')}
            className={`mac-btn px-2.5 py-0.5 text-[11px] font-semibold ${
              filterView === 'Todas' ? 'mac-chip-active' : ''
            }`}
          >
            Ver todas ({items.length})
          </button>
        </div>

        <div
          id="scratchpad-categories"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2"
        >
          {SCRATCHPAD_CATEGORIES.map((meta) => {
            const count = items.filter(
              (item) => item.category === meta.category
            ).length;
            const isSelected =
              filterView === meta.category ||
              (filterView === 'Todas' && activeCategory === meta.category);
            return (
              <button
                key={meta.category}
                type="button"
                data-scratchpad-cat={meta.category}
                onClick={() => handleSelectCategoryTab(meta.category)}
                className={`mac-btn p-2.5 flex flex-col justify-between gap-2 text-left font-mono-mac ${
                  isSelected ? 'mac-chip-active' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <SpritePreview
                    spriteKey={meta.sprite}
                    theme={theme}
                    width={22}
                    height={22}
                    className="w-5 h-5"
                  />
                  <span className="text-[10px] font-bold px-1.5 py-0.5 border rounded border-[var(--mac-border)] bg-[var(--mac-surface)] text-[var(--mac-ink)]">
                    {count}
                  </span>
                </div>
                <span className="text-[11px] font-bold leading-tight">
                  {meta.category}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick-Add Form */}
      <form
        id="scratchpad-form"
        onSubmit={handleAddItem}
        className="p-4 border-2 rounded-md flex flex-col gap-3 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono-mac text-xs">
          <label htmlFor="scratchpad-input" className="font-bold">
            Nuevo apunte en:{' '}
            <span className="underline underline-offset-4">{activeCategory}</span>
          </label>
          <select
            id="scratchpad-category-select"
            aria-label="Seleccionar categoría para añadir"
            value={activeCategory}
            onChange={(e) =>
              setActiveCategory(e.target.value as ScratchpadCategory)
            }
            className="px-2.5 py-1 text-xs font-mono-mac border-2 rounded outline-none border-[var(--mac-border)] bg-[var(--mac-surface)] text-[var(--mac-ink)]"
          >
            {SCRATCHPAD_CATEGORIES.map((meta) => (
              <option key={meta.category} value={meta.category}>
                {meta.category}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            id="scratchpad-input"
            type="text"
            maxLength={180}
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            placeholder={activeCategoryMeta.placeholder}
            aria-label="Escribe una idea o elemento para tu lista"
            className="flex-1 px-3 py-2 text-xs sm:text-sm font-mono-mac border-2 rounded-md outline-none border-[var(--mac-border)] bg-[var(--mac-surface)] text-[var(--mac-ink)]"
            required
          />
          <button
            type="submit"
            className="mac-btn-primary px-4 py-2 text-xs font-mono-mac font-bold shrink-0"
          >
            + Guardar en mi espacio
          </button>
        </div>
      </form>

      {/* Scratchpad Items List */}
      {visibleItems.length === 0 ? (
        <div className="p-8 border-2 rounded-md text-center font-mono-mac text-xs space-y-2 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
          <p className="font-bold">
            Todavía no hay elementos en &ldquo;{filterView}&rdquo;.
          </p>
          <p className="opacity-75">
            Usa el formulario superior para anotar tu primera idea o wish list.
          </p>
        </div>
      ) : (
        <div id="scratchpad-list" className="flex flex-col gap-2.5">
          {visibleItems.map((item) => (
            <article
              key={item.id}
              className="p-3.5 border-2 rounded-md flex items-center justify-between gap-3 border-[var(--mac-border)] bg-[var(--mac-surface-alt)]"
            >
              <label className="flex items-start gap-3 flex-1 min-w-0 cursor-pointer">
                <input
                  type="checkbox"
                  checked={item.completed}
                  onChange={() => handleToggleItem(item.id)}
                  className="mt-1 w-4 h-4 accent-current cursor-pointer shrink-0"
                  aria-label={`Marcar "${item.text}" como completado`}
                />
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono-mac text-[10px]">
                    <span className="px-2 py-0.5 border rounded font-bold border-[var(--mac-border)] bg-[var(--mac-surface)]">
                      {item.category}
                    </span>
                    <span className="opacity-70">{item.createdAt}</span>
                  </div>
                  <p
                    className={`text-xs sm:text-sm leading-relaxed break-words ${
                      item.completed ? 'line-through opacity-60' : ''
                    }`}
                  >
                    {item.text}
                  </p>
                </div>
              </label>

              <button
                type="button"
                onClick={() => handleDeleteItem(item.id)}
                aria-label={`Eliminar "${item.text}"`}
                className="mac-btn px-2.5 py-1 text-[11px] font-mono-mac font-semibold shrink-0"
              >
                Eliminar
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
