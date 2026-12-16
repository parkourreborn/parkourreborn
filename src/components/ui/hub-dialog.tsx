'use client';

import * as React from 'react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { X } from 'lucide-react';
import { Dialog, DialogClose, DialogOverlay, DialogPortal, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

// Every modal on the site uses this shell: one scrim, one card, a screenshot
// banner with the title on it, and the same close button in the same corner.

type HubDialogSize = 'sm' | 'md' | 'lg' | 'xl';

function HubDialog({ open = true, onOpenChange, ...props }: React.ComponentProps<typeof Dialog>) {
  return <Dialog open={open} onOpenChange={onOpenChange} {...props} />;
}

type HubDialogContentProps = React.ComponentProps<typeof DialogPrimitive.Content> & {
  /** Max width: sm 400, md 560, lg 780, xl 920. */
  size?: HubDialogSize;
  /** Picture behind the title. Defaults to the site header. */
  banner?: string;
};

function HubDialogContent({ className, size = 'xl', banner, style, onCloseAutoFocus, ...props }: HubDialogContentProps) {
  const bannerStyle = banner ? ({ '--modal-banner': `url("${banner}")` } as React.CSSProperties) : undefined;
  // These modals mount already open and have no Radix trigger, so Radix has
  // nothing to send focus back to. Remember what was focused when the modal
  // first rendered (before any autoFocus inside it) and return there on close.
  const [returnFocus] = React.useState<Element | null>(() => (typeof document === 'undefined' ? null : document.activeElement));

  return (
    <DialogPortal>
      <div className="hub-modal-layer">
        <DialogOverlay className="hub-modal-scrim" />
        <DialogPrimitive.Content
          data-slot="dialog-content"
          className={cn('hub-modal', `hub-modal--${size}`, className)}
          style={{ ...bannerStyle, ...style }}
          onCloseAutoFocus={(event) => {
            onCloseAutoFocus?.(event);
            if (event.defaultPrevented) return;
            if (returnFocus instanceof HTMLElement && returnFocus.isConnected) {
              event.preventDefault();
              returnFocus.focus();
            }
          }}
          {...props}
        />
      </div>
    </DialogPortal>
  );
}

function HubDialogClose({ className, ...props }: React.ComponentProps<'button'>) {
  return (
    <DialogClose asChild>
      <button className={cn('hub-icon-btn', className)} type="button" aria-label="Close" {...props}>
        <X aria-hidden="true" />
      </button>
    </DialogClose>
  );
}

type HubDialogHeaderProps = {
  title: React.ReactNode;
  /** Extra icon buttons shown before the close button. */
  actions?: React.ReactNode;
  /** Props for the close button, e.g. disabled or autoFocus. */
  close?: React.ComponentProps<'button'>;
};

function HubDialogHeader({ title, actions, close }: HubDialogHeaderProps) {
  return (
    <header className="hub-modal__head">
      <DialogTitle asChild>
        <h2>{title}</h2>
      </DialogTitle>
      <div className="hub-modal__actions">
        {actions}
        <HubDialogClose {...close} />
      </div>
    </header>
  );
}

function HubDialogBody({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('hub-modal__body', className)} {...props} />;
}

export { HubDialog, HubDialogBody, HubDialogClose, HubDialogContent, HubDialogHeader };
