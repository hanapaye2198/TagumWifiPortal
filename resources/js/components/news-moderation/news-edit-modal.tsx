import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { type NewsItem } from '@/types/news-moderation';
import { useEffect, useState } from 'react';

interface NewsEditModalProps {
    item: NewsItem | null;
    onClose: () => void;
    onSave: (id: string, title: string, content: string) => void;
    /** When true, action buttons in parent should be disabled */
    saving?: boolean;
}

export function NewsEditModal({ item, onClose, onSave, saving = false }: NewsEditModalProps) {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');

    useEffect(() => {
        if (item) {
            setTitle(item.title);
            setContent(item.content);
        }
    }, [item]);

    const handleSave = () => {
        if (!item) {
            return;
        }
        const t = title.trim();
        if (!t) {
            return;
        }
        onSave(item.id, t, content.trim());
        onClose();
    };

    return (
        <Dialog
            open={item !== null}
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            {item ? (
                <DialogContent className="max-h-[90vh] max-w-2xl gap-0 overflow-hidden p-0 sm:max-w-2xl">
                    <DialogHeader className="border-sidebar-border/70 dark:border-sidebar-border shrink-0 border-b px-6 py-4 text-left">
                        <DialogTitle className="text-left">Edit scraped content</DialogTitle>
                        <DialogDescription className="text-left">
                            Correct bad titles or excerpts from the scraper, then save. Approve or reject when the text
                            looks right.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="max-h-[min(55vh,420px)] space-y-4 overflow-y-auto px-6 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="edit-title">Title</Label>
                            <Input
                                id="edit-title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                disabled={saving}
                                autoComplete="off"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="edit-content">Content</Label>
                            <textarea
                                id="edit-content"
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                disabled={saving}
                                rows={8}
                                className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[160px] w-full rounded-md border px-3 py-2 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            />
                        </div>
                        <p className="text-muted-foreground text-xs">Source: {item.source}</p>
                    </div>
                    <DialogFooter className="border-sidebar-border/70 dark:border-sidebar-border gap-2 border-t px-6 py-4 sm:justify-end">
                        <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            className="bg-blue-600 text-white hover:bg-blue-600/90 dark:bg-blue-600 dark:hover:bg-blue-600/90"
                            onClick={handleSave}
                            disabled={saving || !title.trim()}
                        >
                            Save changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            ) : null}
        </Dialog>
    );
}
