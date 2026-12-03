'use client';

import { useEffect, useId, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
    cancelLabel?: string;
    loading?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export default function ConfirmDialog({
    open,
    title,
    description,
    confirmLabel = 'Delete',
    cancelLabel = 'Cancel',
    loading = false,
    onConfirm,
    onCancel,
}: ConfirmDialogProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();
    const descId = useId();
    const pressedOutsideRef = useRef(false);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (open && !dialog.open) {
            dialog.showModal();
        } else if (!open && dialog.open) {
            dialog.close();
        }
    }, [open]);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        const handleClose = () => {
            dialog.returnValue = '';
            onCancel();
        };

        dialog.addEventListener('close', handleClose);
        return () => dialog.removeEventListener('close', handleClose);
    }, [onCancel]);

    const isOutside = (e: React.PointerEvent<HTMLDialogElement>, dialog: HTMLDialogElement) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            aria-describedby={descId}
            {...({ closedby: 'any' } as Record<string, string>)}
            onPointerDown={(e) => {
                if (dialogRef.current) {
                    pressedOutsideRef.current = isOutside(e, dialogRef.current);
                }
            }}
            onPointerUp={(e) => {
                if (dialogRef.current && pressedOutsideRef.current && isOutside(e, dialogRef.current)) {
                    onCancel();
                }
                pressedOutsideRef.current = false;
            }}
            className="m-auto w-[min(92vw,28rem)] rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-2xl"
        >
            <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/12 text-destructive">
                        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                        <h1 id={titleId} className="text-base font-semibold text-foreground">
                            {title}
                        </h1>
                        <p id={descId} className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                            {description}
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={onCancel}
                    aria-label="Close dialog"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
                >
                    <X className="h-4 w-4" aria-hidden="true" />
                </button>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
                <button
                    type="button"
                    autoFocus
                    onClick={onCancel}
                    disabled={loading}
                    className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground hover:bg-secondary transition-colors cursor-pointer disabled:opacity-50"
                >
                    {cancelLabel}
                </button>
                <button
                    type="button"
                    onClick={onConfirm}
                    disabled={loading}
                    className="inline-flex h-9 items-center justify-center rounded-lg bg-destructive px-4 text-sm font-semibold text-destructive-foreground hover:bg-destructive/90 transition-colors cursor-pointer disabled:opacity-50"
                >
                    {loading ? 'Deleting...' : confirmLabel}
                </button>
            </div>
        </dialog>
    );
}
