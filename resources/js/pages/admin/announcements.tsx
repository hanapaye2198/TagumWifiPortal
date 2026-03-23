import InputError from '@/components/input-error';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, Megaphone, Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';

type AdminAnnouncementStatus = 'draft' | 'approved';

type AnnouncementCategory =
    | 'city-hall'
    | 'health'
    | 'education'
    | 'traffic'
    | 'tourism'
    | 'disaster'
    | 'social-welfare';

type AnnouncementPriority = 'standard' | 'priority' | 'urgent';

type AdminAnnouncement = {
    id: string;
    title: string;
    summary: string;
    body: string;
    category: AnnouncementCategory;
    priority: AnnouncementPriority;
    officeId: string;
    barangayId: string | null;
    tags: string[];
    isPinned: boolean;
    status: AdminAnnouncementStatus;
    createdAt: string | null;
    updatedAt: string | null;
    approvedAt: string | null;
};

type SelectOption = {
    id: string;
    name: string;
};

type PageProps = SharedData & {
    announcements: AdminAnnouncement[];
    officeOptions: SelectOption[];
    barangayOptions: SelectOption[];
};

type AnnouncementForm = {
    title: string;
    summary: string;
    body: string;
    category: AnnouncementCategory;
    priority: AnnouncementPriority;
    office_id: string;
    barangay_id: string;
    is_pinned: boolean;
    tags: string;
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Announcements', href: '/announcements' },
];

const categoryOptions: { value: AnnouncementCategory; label: string }[] = [
    { value: 'city-hall', label: 'City Hall' },
    { value: 'health', label: 'Health' },
    { value: 'education', label: 'Education' },
    { value: 'traffic', label: 'Traffic' },
    { value: 'tourism', label: 'Tourism' },
    { value: 'disaster', label: 'Disaster' },
    { value: 'social-welfare', label: 'Social Welfare' },
];

const priorityOptions: { value: AnnouncementPriority; label: string }[] = [
    { value: 'standard', label: 'Standard' },
    { value: 'priority', label: 'Priority' },
    { value: 'urgent', label: 'Urgent' },
];

function formatDate(iso: string | null): string {
    if (!iso) {
        return 'Not published';
    }

    try {
        return new Date(iso).toLocaleString();
    } catch {
        return iso;
    }
}

function emptyForm(officeId: string): AnnouncementForm {
    return {
        title: '',
        summary: '',
        body: '',
        category: 'city-hall',
        priority: 'standard',
        office_id: officeId,
        barangay_id: '',
        is_pinned: false,
        tags: '',
    };
}

export default function Announcements() {
    const { announcements, officeOptions, barangayOptions, flash } = usePage<PageProps>().props;
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<AdminAnnouncement | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<AdminAnnouncement | null>(null);
    const defaultOfficeId = officeOptions[0]?.id ?? 'city-information-office';

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm<AnnouncementForm>(
        emptyForm(defaultOfficeId),
    );

    const flashSuccess = flash?.success;
    const isEditing = editing !== null;

    const openCreate = () => {
        setEditing(null);
        reset();
        clearErrors();
        setData(emptyForm(defaultOfficeId));
        setFormOpen(true);
    };

    const openEdit = (announcement: AdminAnnouncement) => {
        setEditing(announcement);
        clearErrors();
        setData({
            title: announcement.title,
            summary: announcement.summary,
            body: announcement.body,
            category: announcement.category,
            priority: announcement.priority,
            office_id: announcement.officeId,
            barangay_id: announcement.barangayId ?? '',
            is_pinned: announcement.isPinned,
            tags: announcement.tags.join(', '),
        });
        setFormOpen(true);
    };

    const closeForm = () => {
        setFormOpen(false);
        setEditing(null);
        reset();
        clearErrors();
    };

    const submitForm = () => {
        const options = {
            preserveScroll: true,
            onSuccess: () => closeForm(),
        };

        if (editing) {
            put(route('announcements.update', { announcement: editing.id }), options);
            return;
        }

        post(route('announcements.store'), options);
    };

    const publishAnnouncement = (announcement: AdminAnnouncement) => {
        router.post(
            route('announcements.approve', { announcement: announcement.id }),
            {},
            { preserveScroll: true },
        );
    };

    const moveToDraft = (announcement: AdminAnnouncement) => {
        router.post(
            route('announcements.draft', { announcement: announcement.id }),
            {},
            { preserveScroll: true },
        );
    };

    const confirmDelete = () => {
        if (!deleteTarget) {
            return;
        }

        router.delete(route('announcements.destroy', { announcement: deleteTarget.id }), {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Announcements" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight">Announcements</h1>
                        <p className="text-muted-foreground max-w-2xl text-sm">
                            Create drafts for public updates, then approve them to publish the announcement feed used by
                            the mobile app.
                        </p>
                    </div>
                    <Button type="button" onClick={openCreate} className="shrink-0 gap-2">
                        <Plus className="size-4" />
                        New announcement
                    </Button>
                </div>

                {flashSuccess ? (
                    <Alert className="border-emerald-500/35 bg-emerald-500/10 text-emerald-950 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-50">
                        <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                        <AlertTitle>Announcement updated</AlertTitle>
                        <AlertDescription>{flashSuccess}</AlertDescription>
                    </Alert>
                ) : null}

                <Card className="border-sidebar-border/70 dark:border-sidebar-border shadow-xs">
                    <CardHeader>
                        <CardTitle>Public mobile feed</CardTitle>
                        <CardDescription>
                            Only approved announcements are exposed through <code>/api/announcements</code>. Drafts stay
                            private in the admin panel until you publish them.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="border-sidebar-border/70 dark:border-sidebar-border overflow-hidden rounded-lg border">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[900px] text-sm">
                                    <thead className="bg-muted/50">
                                        <tr className="border-sidebar-border/70 dark:border-sidebar-border border-b text-left">
                                            <th className="px-4 py-3 font-medium">Announcement</th>
                                            <th className="px-4 py-3 font-medium">Status</th>
                                            <th className="px-4 py-3 font-medium">Category</th>
                                            <th className="px-4 py-3 font-medium">Published</th>
                                            <th className="w-[280px] px-4 py-3 text-right font-medium">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {announcements.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="text-muted-foreground px-4 py-10 text-center">
                                                    No announcements yet. Create one, then approve it to make it public in the
                                                    app.
                                                </td>
                                            </tr>
                                        ) : (
                                            announcements.map((announcement) => (
                                                <tr
                                                    key={announcement.id}
                                                    className="border-sidebar-border/70 dark:border-sidebar-border border-b align-top last:border-0"
                                                >
                                                    <td className="px-4 py-4">
                                                        <div className="flex max-w-md flex-col gap-2">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <span className="font-medium">{announcement.title}</span>
                                                                {announcement.isPinned ? (
                                                                    <Badge variant="secondary">Pinned</Badge>
                                                                ) : null}
                                                                <Badge
                                                                    variant={
                                                                        announcement.priority === 'urgent'
                                                                            ? 'destructive'
                                                                            : announcement.priority === 'priority'
                                                                              ? 'default'
                                                                              : 'outline'
                                                                    }
                                                                >
                                                                    {announcement.priority}
                                                                </Badge>
                                                            </div>
                                                            <p className="text-muted-foreground line-clamp-2">
                                                                {announcement.summary}
                                                            </p>
                                                            {announcement.tags.length > 0 ? (
                                                                <div className="flex flex-wrap gap-1">
                                                                    {announcement.tags.map((tag) => (
                                                                        <Badge key={tag} variant="outline">
                                                                            {tag}
                                                                        </Badge>
                                                                    ))}
                                                                </div>
                                                            ) : null}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <Badge
                                                            variant={
                                                                announcement.status === 'approved' ? 'default' : 'secondary'
                                                            }
                                                            className="capitalize"
                                                        >
                                                            {announcement.status}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-4 py-4 capitalize">
                                                        {announcement.category.replace('-', ' ')}
                                                    </td>
                                                    <td className="text-muted-foreground px-4 py-4 whitespace-nowrap">
                                                        {formatDate(announcement.approvedAt)}
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <div className="flex flex-wrap justify-end gap-2">
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => openEdit(announcement)}
                                                                className="gap-2"
                                                            >
                                                                <Pencil className="size-4" />
                                                                Edit
                                                            </Button>

                                                            {announcement.status === 'approved' ? (
                                                                <Button
                                                                    type="button"
                                                                    variant="secondary"
                                                                    size="sm"
                                                                    onClick={() => moveToDraft(announcement)}
                                                                    className="gap-2"
                                                                >
                                                                    <Megaphone className="size-4" />
                                                                    Move to draft
                                                                </Button>
                                                            ) : (
                                                                <Button
                                                                    type="button"
                                                                    size="sm"
                                                                    onClick={() => publishAnnouncement(announcement)}
                                                                    className="gap-2"
                                                                >
                                                                    <ShieldCheck className="size-4" />
                                                                    Approve
                                                                </Button>
                                                            )}

                                                            <Button
                                                                type="button"
                                                                variant="destructive"
                                                                size="sm"
                                                                onClick={() => setDeleteTarget(announcement)}
                                                                className="gap-2"
                                                            >
                                                                <Trash2 className="size-4" />
                                                                Delete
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
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{isEditing ? 'Edit announcement' : 'New announcement'}</DialogTitle>
                        <DialogDescription>
                            Save drafts here, then approve them from the table to push them to the mobile app.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-4 py-2">
                        <div className="grid gap-2">
                            <Label htmlFor="announcement-title">Title</Label>
                            <Input
                                id="announcement-title"
                                value={data.title}
                                onChange={(event) => setData('title', event.target.value)}
                                placeholder="e.g. Weekend maintenance advisory"
                                autoComplete="off"
                            />
                            <InputError message={errors.title} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="announcement-summary">Summary</Label>
                            <Input
                                id="announcement-summary"
                                value={data.summary}
                                onChange={(event) => setData('summary', event.target.value)}
                                placeholder="Short preview text for cards in the app"
                                autoComplete="off"
                            />
                            <InputError message={errors.summary} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="announcement-body">Body</Label>
                            <textarea
                                id="announcement-body"
                                value={data.body}
                                onChange={(event) => setData('body', event.target.value)}
                                rows={7}
                                placeholder="Write the full announcement body. Separate paragraphs with a blank line."
                                className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring min-h-[160px] w-full rounded-md border px-3 py-2 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2"
                            />
                            <InputError message={errors.body} />
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="grid gap-2">
                                <Label>Category</Label>
                                <Select
                                    value={data.category}
                                    onValueChange={(value: AnnouncementCategory) => setData('category', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categoryOptions.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.category} />
                            </div>

                            <div className="grid gap-2">
                                <Label>Priority</Label>
                                <Select
                                    value={data.priority}
                                    onValueChange={(value: AnnouncementPriority) => setData('priority', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select priority" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {priorityOptions.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.priority} />
                            </div>

                            <div className="grid gap-2">
                                <Label>Publishing office</Label>
                                <Select value={data.office_id} onValueChange={(value) => setData('office_id', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select office" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {officeOptions.map((option) => (
                                            <SelectItem key={option.id} value={option.id}>
                                                {option.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.office_id} />
                            </div>

                            <div className="grid gap-2">
                                <Label>Related barangay</Label>
                                <Select
                                    value={data.barangay_id || 'none'}
                                    onValueChange={(value) => setData('barangay_id', value === 'none' ? '' : value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Optional barangay" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">No related barangay</SelectItem>
                                        {barangayOptions.map((option) => (
                                            <SelectItem key={option.id} value={option.id}>
                                                {option.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.barangay_id} />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="announcement-tags">Tags</Label>
                            <Input
                                id="announcement-tags"
                                value={data.tags}
                                onChange={(event) => setData('tags', event.target.value)}
                                placeholder="wifi, city-hall, advisory"
                                autoComplete="off"
                            />
                            <InputError message={errors.tags} />
                        </div>

                        <div className="flex items-start gap-3 rounded-lg border p-3">
                            <Checkbox
                                id="announcement-pinned"
                                checked={data.is_pinned}
                                onCheckedChange={(checked) => setData('is_pinned', checked === true)}
                            />
                            <div className="grid gap-1">
                                <Label htmlFor="announcement-pinned">Pin this announcement</Label>
                                <p className="text-muted-foreground text-sm">
                                    Pinned announcements are prioritized on the home screen and announcement list.
                                </p>
                            </div>
                        </div>
                        <InputError message={errors.is_pinned} />
                    </div>

                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button type="button" variant="outline" onClick={closeForm}>
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            onClick={submitForm}
                            disabled={processing || data.title.trim() === ''}
                        >
                            {processing ? 'Saving...' : isEditing ? 'Save changes' : 'Save draft'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete announcement?</DialogTitle>
                        <DialogDescription>
                            This removes the entry from the admin panel and the public mobile feed if it was already
                            approved.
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
