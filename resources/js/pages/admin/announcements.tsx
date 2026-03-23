import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

type Announcement = {
    id: string;
    title: string;
    body: string;
    createdAt: string;
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Announcements', href: '/announcements' },
];

function formatDate(iso: string): string {
    try {
        return new Date(iso).toLocaleString();
    } catch {
        return iso;
    }
}

export default function Announcements() {
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [formOpen, setFormOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [deleteTarget, setDeleteTarget] = useState<Announcement | null>(null);

    const isEditing = editingId !== null;

    const resetForm = useCallback(() => {
        setTitle('');
        setBody('');
        setEditingId(null);
    }, []);

    const openCreate = () => {
        resetForm();
        setFormOpen(true);
    };

    const openEdit = (row: Announcement) => {
        setEditingId(row.id);
        setTitle(row.title);
        setBody(row.body);
        setFormOpen(true);
    };

    const closeForm = () => {
        setFormOpen(false);
        resetForm();
    };

    const saveAnnouncement = () => {
        const trimmedTitle = title.trim();
        if (!trimmedTitle) {
            return;
        }
        const now = new Date().toISOString();
        if (isEditing && editingId) {
            setAnnouncements((prev) =>
                prev.map((a) =>
                    a.id === editingId
                        ? { ...a, title: trimmedTitle, body: body.trim(), createdAt: a.createdAt }
                        : a,
                ),
            );
        } else {
            setAnnouncements((prev) => [
                {
                    id: crypto.randomUUID(),
                    title: trimmedTitle,
                    body: body.trim(),
                    createdAt: now,
                },
                ...prev,
            ]);
        }
        closeForm();
    };

    const confirmDelete = () => {
        if (!deleteTarget) {
            return;
        }
        setAnnouncements((prev) => prev.filter((a) => a.id !== deleteTarget.id));
        setDeleteTarget(null);
    };

    const sorted = useMemo(
        () => [...announcements].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
        [announcements],
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Announcements" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">Announcements</h1>
                        <p className="text-muted-foreground text-sm">Manage public announcements (local preview — useState only).</p>
                    </div>
                    <Button type="button" onClick={openCreate} className="shrink-0 gap-2">
                        <Plus className="size-4" />
                        New announcement
                    </Button>
                </div>

                <Card className="border-sidebar-border/70 dark:border-sidebar-border shadow-xs">
                    <CardHeader>
                        <CardTitle>All announcements</CardTitle>
                        <CardDescription>Create, edit, or remove entries. Data resets when you refresh the page.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="border-sidebar-border/70 dark:border-sidebar-border overflow-hidden rounded-lg border">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[640px] text-sm">
                                    <thead className="bg-muted/50">
                                        <tr className="border-sidebar-border/70 dark:border-sidebar-border border-b text-left">
                                            <th className="text-foreground px-4 py-3 font-medium">Title</th>
                                            <th className="text-foreground px-4 py-3 font-medium">Preview</th>
                                            <th className="text-foreground px-4 py-3 font-medium">Created</th>
                                            <th className="text-foreground w-32 px-4 py-3 text-right font-medium">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {sorted.length === 0 ? (
                                            <tr>
                                                <td colSpan={4} className="text-muted-foreground px-4 py-10 text-center">
                                                    No announcements yet. Click &quot;New announcement&quot; to add one.
                                                </td>
                                            </tr>
                                        ) : (
                                            sorted.map((row) => (
                                                <tr
                                                    key={row.id}
                                                    className="border-sidebar-border/70 dark:border-sidebar-border border-b last:border-0"
                                                >
                                                    <td className="text-foreground max-w-[200px] truncate px-4 py-3 font-medium">
                                                        {row.title}
                                                    </td>
                                                    <td className="text-muted-foreground max-w-xs truncate px-4 py-3">
                                                        {row.body || '—'}
                                                    </td>
                                                    <td className="text-muted-foreground whitespace-nowrap px-4 py-3">
                                                        {formatDate(row.createdAt)}
                                                    </td>
                                                    <td className="px-4 py-3 text-right">
                                                        <div className="flex justify-end gap-1">
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon"
                                                                className="size-9"
                                                                onClick={() => openEdit(row)}
                                                                aria-label={`Edit ${row.title}`}
                                                            >
                                                                <Pencil className="size-4" />
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon"
                                                                className="text-destructive hover:text-destructive size-9"
                                                                onClick={() => setDeleteTarget(row)}
                                                                aria-label={`Delete ${row.title}`}
                                                            >
                                                                <Trash2 className="size-4" />
                                                            </Button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Dialog open={formOpen} onOpenChange={(open) => !open && closeForm()}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{isEditing ? 'Edit announcement' : 'New announcement'}</DialogTitle>
                        <DialogDescription>
                            {isEditing ? 'Update the title and body below.' : 'Add a title and optional body text.'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-2">
                        <div className="grid gap-2">
                            <Label htmlFor="announcement-title">Title</Label>
                            <Input
                                id="announcement-title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g. Maintenance window"
                                autoComplete="off"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="announcement-body">Body</Label>
                            <textarea
                                id="announcement-body"
                                value={body}
                                onChange={(e) => setBody(e.target.value)}
                                rows={4}
                                placeholder="Optional details…"
                                className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[100px] w-full rounded-md border px-3 py-2 text-base focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                            />
                        </div>
                    </div>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button type="button" variant="outline" onClick={closeForm}>
                            Cancel
                        </Button>
                        <Button type="button" onClick={saveAnnouncement} disabled={!title.trim()}>
                            {isEditing ? 'Save changes' : 'Create'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete announcement?</DialogTitle>
                        <DialogDescription>
                            This cannot be undone. The entry &quot;{deleteTarget?.title}&quot; will be removed from the list.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                        <Button type="button" variant="destructive" onClick={confirmDelete}>
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
