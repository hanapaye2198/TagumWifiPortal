<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Voucher;
use App\Support\VoucherCodeGenerator;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Str;

class VoucherAdminController extends Controller
{
    public function index(): Response
    {
        $this->expireStaleVouchers();

        $vouchers = Voucher::query()->orderByDesc('id')->get();

        return Inertia::render('admin/vouchers', [
            'vouchers' => $vouchers->map(fn (Voucher $v) => $this->toFrontendArray($v))->values()->all(),
        ]);
    }

    public function bulkStore(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'duration' => ['required', 'in:1h,3h,1d'],
            'price' => ['required', 'numeric', 'min:0'],
            'quantity' => ['required', 'integer', 'min:1', 'max:500'],
        ]);

        $batchId = Str::uuid()->toString();
        $codes = VoucherCodeGenerator::generateUniqueBatch($validated['quantity']);

        foreach ($codes as $code) {
            Voucher::query()->create([
                'code' => $code,
                'duration' => $validated['duration'],
                'price' => $validated['price'],
                'status' => 'unused',
                'batch_id' => $batchId,
                'assigned_to' => null,
                'assigned_at' => null,
                'expires_at' => null,
            ]);
        }

        return redirect()->back()->with('success', $validated['quantity'].' vouchers generated successfully');
    }

    public function activate(Request $request, Voucher $voucher): RedirectResponse
    {
        if ($voucher->status !== 'unused') {
            return redirect()->back()->withErrors(['voucher' => 'Only unused vouchers can be activated.']);
        }

        $seconds = match ($voucher->duration) {
            '1h' => 3600,
            '3h' => 10800,
            '1d' => 86400,
            default => 3600,
        };

        $voucher->update([
            'status' => 'active',
            'expires_at' => now()->addSeconds($seconds),
        ]);

        return redirect()->back();
    }

    public function expire(Voucher $voucher): RedirectResponse
    {
        if ($voucher->status !== 'active') {
            return redirect()->back()->withErrors(['voucher' => 'Only active vouchers can be expired.']);
        }

        $voucher->update([
            'status' => 'expired',
            'expires_at' => now(),
        ]);

        return redirect()->back();
    }

    public function destroy(Voucher $voucher): RedirectResponse
    {
        $voucher->delete();

        return redirect()->back();
    }

    private function expireStaleVouchers(): void
    {
        Voucher::query()
            ->where('status', 'active')
            ->whereNotNull('expires_at')
            ->where('expires_at', '<=', now())
            ->update(['status' => 'expired']);
    }

    /**
     * @return array<string, mixed>
     */
    private function toFrontendArray(Voucher $v): array
    {
        return [
            'id' => (string) $v->id,
            'code' => $v->code,
            'duration' => $v->duration,
            'price' => (float) $v->price,
            'status' => $v->status,
            'batch_id' => $v->batch_id,
            'assigned_to' => $v->assigned_to,
            'assigned_at' => $v->assigned_at?->toIso8601String() ?? null,
            'created_at' => $v->created_at->toIso8601String(),
            'expires_at' => $v->expires_at?->toIso8601String() ?? null,
        ];
    }
}
