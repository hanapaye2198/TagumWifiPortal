<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Support\MobileAppContent;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AnnouncementAdminController extends Controller
{
    public function index(): Response
    {
        $announcements = Announcement::query()
            ->orderByDesc('approved_at')
            ->orderByDesc('created_at')
            ->get();

        return Inertia::render('admin/announcements', [
            'announcements' => $announcements->map(fn (Announcement $announcement) => $announcement->toAdminArray())->values()->all(),
            'officeOptions' => collect(MobileAppContent::offices())
                ->map(fn (array $office) => ['id' => $office['id'], 'name' => $office['name']])
                ->values()
                ->all(),
            'barangayOptions' => collect(MobileAppContent::barangays())
                ->map(fn (array $barangay) => ['id' => $barangay['id'], 'name' => $barangay['name']])
                ->values()
                ->all(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Announcement::query()->create([
            ...$this->validatedPayload($request),
            'status' => Announcement::STATUS_DRAFT,
            'approved_at' => null,
        ]);

        return to_route('announcements')->with('success', 'Announcement saved as draft.');
    }

    public function update(Request $request, Announcement $announcement): RedirectResponse
    {
        $announcement->update($this->validatedPayload($request));

        return to_route('announcements')->with('success', 'Announcement updated.');
    }

    public function approve(Announcement $announcement): RedirectResponse
    {
        $announcement->update([
            'status' => Announcement::STATUS_APPROVED,
            'approved_at' => now(),
        ]);

        return to_route('announcements')->with('success', 'Announcement approved and now visible in the app.');
    }

    public function draft(Announcement $announcement): RedirectResponse
    {
        $announcement->update([
            'status' => Announcement::STATUS_DRAFT,
            'approved_at' => null,
        ]);

        return to_route('announcements')->with('success', 'Announcement moved back to draft.');
    }

    public function destroy(Announcement $announcement): RedirectResponse
    {
        $announcement->delete();

        return to_route('announcements')->with('success', 'Announcement deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validatedPayload(Request $request): array
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'summary' => ['nullable', 'string', 'max:500'],
            'body' => ['nullable', 'string', 'max:5000'],
            'category' => ['required', Rule::in(Announcement::CATEGORIES)],
            'priority' => ['required', Rule::in(Announcement::PRIORITIES)],
            'office_id' => ['required', Rule::in($this->officeIds())],
            'barangay_id' => ['nullable', Rule::in($this->barangayIds())],
            'is_pinned' => ['nullable', 'boolean'],
            'tags' => ['nullable', 'string', 'max:255'],
        ]);

        $title = trim($validated['title']);
        $body = trim((string) ($validated['body'] ?? ''));
        $summary = $this->normalizeSummary(
            Arr::get($validated, 'summary'),
            $body,
            $title,
        );

        return [
            'title' => $title,
            'summary' => $summary,
            'body' => $body !== '' ? $body : null,
            'category' => $validated['category'],
            'priority' => $validated['priority'],
            'office_id' => $validated['office_id'],
            'barangay_id' => $validated['barangay_id'] ?: null,
            'is_pinned' => (bool) ($validated['is_pinned'] ?? false),
            'tags' => $this->normalizeTags($validated['tags'] ?? ''),
        ];
    }

    /**
     * @return array<int, string>
     */
    private function officeIds(): array
    {
        return array_values(array_column(MobileAppContent::offices(), 'id'));
    }

    /**
     * @return array<int, string>
     */
    private function barangayIds(): array
    {
        return array_values(array_column(MobileAppContent::barangays(), 'id'));
    }

    private function normalizeSummary(?string $summary, string $body, string $title): string
    {
        $candidate = trim((string) $summary);
        if ($candidate !== '') {
            return $candidate;
        }

        if ($body !== '') {
            return Str::limit(preg_replace('/\s+/u', ' ', $body) ?? $body, 180);
        }

        return $title;
    }

    /**
     * @return array<int, string>
     */
    private function normalizeTags(string $tags): array
    {
        $items = array_map(
            static fn (string $tag): string => Str::limit(trim($tag), 32, ''),
            explode(',', $tags),
        );

        return array_slice(array_values(array_unique(array_filter($items))), 0, 8);
    }
}
