import React from 'react';

export interface MacWindowProps {
  id?: string;
  title?: string;
  titleId?: string;
  as?: 'section' | 'aside' | 'div';
  size?: 'md' | 'sm';
  className?: string;
  children: React.ReactNode;
}

export const MacWindow: React.FC<MacWindowProps> = ({
  id,
  title,
  titleId,
  as: Component = 'section',
  size = 'md',
  className = '',
  children,
}) => {
  const boxSizeClass = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const pillPaddingClass =
    size === 'sm'
      ? 'px-2.5 py-0.5 text-xs font-mono-mac font-bold rounded-sm'
      : 'px-3 py-0.5 text-xs font-mono-mac font-bold tracking-wide rounded-sm';

  return (
    <Component id={id} className={`mac-window ${className}`.trim()}>
      {title && (
        <div className="mac-titlebar px-3 py-1.5 flex items-center justify-between">
          <div
            className={`${boxSizeClass} border-2 rounded-sm shrink-0 bg-[var(--mac-surface)] border-[var(--mac-border)]`}
            aria-hidden="true"
          />
          <span id={titleId} className={`mac-title-pill ${pillPaddingClass}`}>
            {title}
          </span>
          <div className={`${boxSizeClass} shrink-0`} aria-hidden="true" />
        </div>
      )}
      {children}
    </Component>
  );
};
