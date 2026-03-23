import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

export type ConfirmActionType = 'approve' | 'reject' | 'restore';

interface ConfirmActionDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    type: ConfirmActionType | null;
    articleTitle: string;
    onConfirm: () => void;
}

const copy: Record<
    ConfirmActionType,
    { title: string; description: string; confirm: string }
> = {
    approve: {
        title: 'Approve article?',
        description: 'This will mark the item as approved. Ensure the content is suitable for the public portal.',
        confirm: 'Approve',
    },
    reject: {
        title: 'Reject article?',
        description: 'This will mark the item as rejected. It will not be published.',
        confirm: 'Reject',
    },
    restore: {
        title: 'Restore to pending?',
        description: 'This sends the item back to the pending queue for another review.',
        confirm: 'Restore',
    },
};

export function ConfirmActionDialog({ open, onOpenChange, type, articleTitle, onConfirm }: ConfirmActionDialogProps) {
    if (!type) {
        return null;
    }
    const cfg = copy[type];

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{cfg.title}</DialogTitle>
                    <DialogDescription asChild>
                        <div>
                            <span className="text-foreground line-clamp-2 block font-medium">{articleTitle}</span>
                            <span className="text-muted-foreground mt-2 block">{cfg.description}</span>
                        </div>
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="gap-2 sm:gap-0">
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    {type === 'reject' ? (
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => {
                                onConfirm();
                                onOpenChange(false);
                            }}
                        >
                            {cfg.confirm}
                        </Button>
                    ) : (
                        <Button
                            type="button"
                            variant="default"
                            className={
                                type === 'approve'
                                    ? 'bg-emerald-600 text-white hover:bg-emerald-600/90 dark:bg-emerald-600 dark:hover:bg-emerald-600/90'
                                    : 'bg-amber-500 text-amber-950 hover:bg-amber-500/90 dark:bg-amber-500 dark:text-amber-950'
                            }
                            onClick={() => {
                                onConfirm();
                                onOpenChange(false);
                            }}
                        >
                            {cfg.confirm}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
