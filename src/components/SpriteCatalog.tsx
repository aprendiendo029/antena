import React from 'react';
import { MainSpriteKey, MotifFilter, SPRITES } from '../data/sprites';
import { MacTheme } from '../utils/theme';
import { MacWindow } from './ui/MacWindow';
import { SpritePreview } from './ui/SpritePreview';

export interface SpriteCatalogProps {
  theme: MacTheme;
  toastMessage: string | null;
  onSelectCategory: (category: MotifFilter, label: string) => void;
}

export const SpriteCatalog: React.FC<SpriteCatalogProps> = ({
  theme,
  toastMessage,
  onSelectCategory,
}) => {
  const spriteEntries = Object.entries(SPRITES) as [
    MainSpriteKey,
    (typeof SPRITES)[MainSpriteKey],
  ][];

  return (
    <MacWindow
      id="sprite-catalog"
      as="section"
      size="sm"
      title="Catálogo_de_Pixeles (16×16)"
    >
      <div className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <p className="text-xs sm:text-sm text-[var(--mac-muted)]">
            Personajes y elementos en retícula de 16×16 píxeles: perros, gatos,
            pájaros y paisajes de parque. Haz clic en cualquiera para filtrar el
            fondo.
          </p>
          <span
            id="status-toast"
            className={`font-mono-mac text-xs font-semibold px-2.5 py-1 rounded border transition-opacity duration-300 border-[var(--mac-border)] bg-[var(--mac-surface-alt)] ${
              toastMessage ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {toastMessage || 'Actualizado'}
          </span>
        </div>

        {/* 16x16 Sprite Preview Grid */}
        <div
          id="catalog-grid"
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3"
        >
          {spriteEntries.map(([key, sprite]) => (
            <button
              key={key}
              type="button"
              title={`Filtrar tapete por ${sprite.label}`}
              onClick={() => onSelectCategory(sprite.category, sprite.label)}
              className="mac-btn p-3 flex flex-col items-center gap-2 text-center"
            >
              <SpritePreview
                spriteKey={key}
                theme={theme}
                width={48}
                height={48}
                className="w-12 h-12"
              />
              <span className="font-mono-mac text-[11px] font-semibold leading-tight">
                {sprite.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </MacWindow>
  );
};
