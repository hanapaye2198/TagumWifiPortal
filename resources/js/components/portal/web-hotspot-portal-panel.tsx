import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, ExternalLink, Loader2, RefreshCw, ShieldCheck, Smartphone, Ticket, Wifi } from 'lucide-react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

type PaymentMethod = 'gcash' | 'maya' | 'coins';
type VoucherStatus = 'unused' | 'active' | 'expired';

type Registration = { mobileNumber: string; userId: string; registeredAt: string };
type Plan = { id: string; name: string; pricePhp: number; validityLabel: string; speedLabel: string; description: string };
type Payment = { gateway_reference: string; payment_url: string };
type Voucher = {
    code: string;
    duration: string;
    status: VoucherStatus;
    assigned_at?: string | null;
    expires_at: string | null;
    payment_method?: PaymentMethod | null;
};
type VoucherLookup = { voucher: Voucher | null; instructions: string };
type Pending = { paymentUrl: string; reference: string; previousCode: string | null };

class PortalRequestError extends Error {
    status?: number;

    constructor(message: string, status?: number) {
        super(message);
        this.status = status;
    }
}

const paymentMethods: { value: PaymentMethod; label: string }[] = [
    { value: 'gcash', label: 'GCash' },
    { value: 'maya', label: 'Maya' },
    { value: 'coins', label: 'Coins' },
];

export default function WebHotspotPortalPanel() {
    const [hotspotConfirmed, setHotspotConfirmed] = useState(false);
    const [mobileNumber, setMobileNumber] = useState('');
    const [registration, setRegistration] = useState<Registration | null>(null);
    const [plans, setPlans] = useState<Plan[]>([]);
    const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('gcash');
    const [voucher, setVoucher] = useState<VoucherLookup | null>(null);
    const [pending, setPending] = useState<Pending | null>(null);
    const [redeemCode, setRedeemCode] = useState('');
    const [loadingPlans, setLoadingPlans] = useState(true);
    const [registering, setRegistering] = useState(false);
    const [paying, setPaying] = useState(false);
    const [checkingVoucher, setCheckingVoucher] = useState(false);
    const [redeeming, setRedeeming] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const lookupLockRef = useRef(false);
    const selectedPlan = useMemo(() => plans.find((plan) => plan.id === selectedPlanId) ?? null, [plans, selectedPlanId]);

    useEffect(() => {
        void loadPlans();
    }, []);

    useEffect(() => {
        if (selectedPlanId === null && plans.length > 0) {
            setSelectedPlanId(plans[0].id);
        }
    }, [plans, selectedPlanId]);

    useEffect(() => {
        if (!pending || !registration?.mobileNumber) {
            return;
        }

        let cancelled = false;
        let timeoutId: number | undefined;

        const poll = async (attempt: number) => {
            const latest = await lookupVoucher({ silent: true, previousCode: pending.previousCode });
            if (cancelled) {
                return;
            }

            if (latest) {
                setPending(null);
                setSuccess(`Payment confirmed. Voucher ${latest.voucher?.code} is ready for hotspot login.`);
                return;
            }

            if (attempt >= 15) {
                setPending(null);
                setError('Checkout opened, but voucher assignment is still pending. Check again in a moment.');
                return;
            }

            timeoutId = window.setTimeout(() => void poll(attempt + 1), 2500);
        };

        void poll(0);

        return () => {
            cancelled = true;
            if (timeoutId !== undefined) {
                window.clearTimeout(timeoutId);
            }
        };
    }, [pending, registration?.mobileNumber]);

    async function loadPlans() {
        setLoadingPlans(true);
        setError(null);
        try {
            const payload = await requestJson<Plan[]>('/api/wifi/voucher-plans');
            setPlans(payload);
        } catch (caughtError) {
            setError(extractMessage(caughtError, 'Voucher plans could not be loaded.'));
        } finally {
            setLoadingPlans(false);
        }
    }

    async function handleRegister() {
        if (!mobileNumber.trim()) {
            setError('Enter your mobile number first.');
            return;
        }

        if (!hotspotConfirmed) {
            setError('Confirm you are on the official Tagum City WiFi hotspot first.');
            return;
        }

        setRegistering(true);
        setError(null);
        setSuccess(null);

        try {
            const payload = await requestJson<Registration>('/api/portal/registrations', {
                method: 'POST',
                body: {
                    mobileNumber,
                    scannedWifiQr: { isTagumOfficial: true, accessMethod: 'direct', ssid: 'Tagum City WiFi' },
                },
            });

            setRegistration(payload);
            setMobileNumber(payload.mobileNumber);
            setSuccess('Hotspot account saved. You can now buy or check vouchers from this web portal.');
            await lookupVoucher({ silent: true, identifier: payload.mobileNumber });
        } catch (caughtError) {
            setError(extractMessage(caughtError, 'Hotspot account setup failed.'));
        } finally {
            setRegistering(false);
        }
    }

    async function handlePay() {
        if (!registration) {
            setError('Save your hotspot account before buying a voucher.');
            return;
        }

        if (!selectedPlan) {
            setError('Select a voucher plan first.');
            return;
        }

        setPaying(true);
        setError(null);
        setSuccess(null);

        const checkoutWindow = window.open('', '_blank', 'noopener,noreferrer');

        try {
            const payload = await requestJson<Payment>('/api/payments/initiate', {
                method: 'POST',
                body: {
                    duration: selectedPlan.id,
                    payment_method: paymentMethod,
                    user_identifier: registration.mobileNumber,
                },
            });

            if (checkoutWindow && !checkoutWindow.closed) {
                checkoutWindow.location.href = payload.payment_url;
            }

            setPending({
                paymentUrl: payload.payment_url,
                reference: payload.gateway_reference,
                previousCode: voucher?.voucher?.code ?? null,
            });
            setSuccess(
                checkoutWindow && !checkoutWindow.closed
                    ? `Checkout opened for ${selectedPlan.name}. Finish payment in the opened tab.`
                    : `Checkout prepared for ${selectedPlan.name}. Use Open Checkout below if a new tab did not open.`,
            );
        } catch (caughtError) {
            checkoutWindow?.close();
            setError(extractMessage(caughtError, 'Voucher checkout could not be started.'));
        } finally {
            setPaying(false);
        }
    }

    async function handleCheckVoucher() {
        const latest = await lookupVoucher();
        if (latest?.voucher?.code) {
            setSuccess(`Assigned voucher ${latest.voucher.code} is loaded.`);
            return;
        }

        setSuccess('No assigned voucher is available for this account yet.');
    }

    async function handleRedeem() {
        const code = redeemCode.trim().toUpperCase();
        if (!code) {
            setError('Enter a voucher code to start the session.');
            return;
        }

        setRedeeming(true);
        setError(null);
        setSuccess(null);

        try {
            const payload = await requestJson<{ expires_at: string; duration: string }>('/api/vouchers/redeem', {
                method: 'POST',
                body: { code },
            });

            setVoucher((current) =>
                current && current.voucher && current.voucher.code === code
                    ? {
                          ...current,
                          voucher: {
                              ...current.voucher,
                              status: 'active',
                              expires_at: payload.expires_at,
                          },
                      }
                    : current,
            );
            setSuccess(`Session started for ${code}. Expires ${formatOptionalDate(payload.expires_at, 'soon')}.`);
        } catch (caughtError) {
            setError(extractMessage(caughtError, 'Voucher redemption failed.'));
        } finally {
            setRedeeming(false);
        }
    }

    async function lookupVoucher(options?: { silent?: boolean; identifier?: string; previousCode?: string | null }) {
        const identifier = options?.identifier ?? registration?.mobileNumber;
        if (!identifier || lookupLockRef.current) {
            return null;
        }

        lookupLockRef.current = true;
        if (!options?.silent) {
            setCheckingVoucher(true);
            setError(null);
            setSuccess(null);
        }

        try {
            const payload = await requestJson<VoucherLookup>(
                `${route('portal.user-voucher')}?user_identifier=${encodeURIComponent(identifier)}`,
            );

            if (options?.previousCode && payload.voucher?.code === options.previousCode) {
                return null;
            }

            setVoucher(payload);
            if (payload.voucher?.code) {
                setRedeemCode((current) => current || payload.voucher?.code || '');
            }
            return payload;
        } catch (caughtError) {
            if (caughtError instanceof PortalRequestError && caughtError.status === 404) {
                if (!options?.previousCode) {
                    setVoucher(null);
                }
                return null;
            }

            if (!options?.silent) {
                setError(extractMessage(caughtError, 'Voucher lookup failed.'));
            }
            return null;
        } finally {
            lookupLockRef.current = false;
            if (!options?.silent) {
                setCheckingVoucher(false);
            }
        }
    }

    return (
        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-6">
                <div className="flex flex-wrap gap-2">
                    <Badge variant={hotspotConfirmed ? 'default' : 'outline'}>
                        <ShieldCheck className="mr-1 size-3" />
                        {hotspotConfirmed ? 'Hotspot confirmed' : 'Hotspot not confirmed'}
                    </Badge>
                    <Badge variant={registration ? 'default' : 'outline'}>
                        <Smartphone className="mr-1 size-3" />
                        {registration ? 'Account ready' : 'Account required'}
                    </Badge>
                    <Badge variant={voucher?.voucher ? 'default' : 'outline'}>
                        <Ticket className="mr-1 size-3" />
                        {voucher?.voucher ? 'Voucher loaded' : 'No voucher loaded'}
                    </Badge>
                </div>

                {error ? (
                    <Alert variant="destructive">
                        <AlertTitle>Portal Error</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                ) : null}

                {success ? (
                    <Alert className="border-emerald-500/35 bg-emerald-500/10 text-emerald-950 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-50">
                        <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                        <AlertTitle>Portal Update</AlertTitle>
                        <AlertDescription>{success}</AlertDescription>
                    </Alert>
                ) : null}

                <Card className="border-white/20 bg-white/85 shadow-xl backdrop-blur dark:border-white/10 dark:bg-gray-950/75">
                    <CardHeader>
                        <CardTitle>Hotspot Account Setup</CardTitle>
                        <CardDescription>Confirm the official hotspot and save the mobile number used for voucher lookup.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <label className="flex items-start gap-3 rounded-2xl border border-cyan-200/70 bg-cyan-50/70 p-4 text-sm dark:border-cyan-900/50 dark:bg-cyan-950/20">
                            <input
                                type="checkbox"
                                checked={hotspotConfirmed}
                                onChange={(event) => setHotspotConfirmed(event.target.checked)}
                                className="mt-1 size-4"
                            />
                            <span>I confirm that I am using the official Tagum City WiFi hotspot from this web portal.</span>
                        </label>
                        <div className="grid gap-3 md:grid-cols-[1fr_auto]">
                            <Input value={mobileNumber} onChange={(event) => setMobileNumber(event.target.value)} placeholder="0917 123 4567" />
                            <Button type="button" onClick={() => void handleRegister()} disabled={registering || !mobileNumber.trim()}>
                                {registering ? <Loader2 className="size-4 animate-spin" /> : <Smartphone className="size-4" />}
                                Save Account
                            </Button>
                        </div>
                        {registration ? (
                            <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/80 p-4 text-sm dark:border-emerald-900/50 dark:bg-emerald-950/20">
                                <p className="font-semibold">{registration.userId}</p>
                                <p className="mt-1 text-muted-foreground">{registration.mobileNumber}</p>
                                <p className="mt-1 text-muted-foreground">Registered {formatOptionalDate(registration.registeredAt, 'just now')}</p>
                            </div>
                        ) : null}
                    </CardContent>
                </Card>

                <Card className="border-white/20 bg-white/85 shadow-xl backdrop-blur dark:border-white/10 dark:bg-gray-950/75">
                    <CardHeader>
                        <CardTitle>Buy Voucher Online</CardTitle>
                        <CardDescription>Select a backend-powered plan and open the checkout flow.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between gap-3">
                            <p className="text-sm font-medium">Voucher Plans</p>
                            <Button type="button" variant="ghost" size="sm" onClick={() => void loadPlans()} disabled={loadingPlans}>
                                {loadingPlans ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
                                Refresh
                            </Button>
                        </div>
                        <div className="grid gap-3 lg:grid-cols-3">
                            {plans.map((plan) => (
                                <button
                                    key={plan.id}
                                    type="button"
                                    onClick={() => setSelectedPlanId(plan.id)}
                                    className={`rounded-2xl border p-4 text-left transition-all ${
                                        selectedPlanId === plan.id
                                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30'
                                            : 'border-gray-200 bg-white dark:border-white/10 dark:bg-gray-900/60'
                                    }`}
                                >
                                    <p className="font-semibold">{plan.name}</p>
                                    <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">{plan.validityLabel}</p>
                                    <p className="mt-3 text-lg font-bold text-blue-700 dark:text-blue-300">PHP {plan.pricePhp}</p>
                                    <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
                                    <p className="mt-2 text-xs text-cyan-700 dark:text-cyan-300">{plan.speedLabel}</p>
                                </button>
                            ))}
                        </div>
                        {!loadingPlans && plans.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-gray-300/80 bg-gray-50/80 p-4 text-sm text-muted-foreground dark:border-white/10 dark:bg-gray-900/60">
                                No voucher plans are available right now. Try refreshing in a moment.
                            </div>
                        ) : null}
                        <div className="flex flex-wrap gap-2">
                            {paymentMethods.map((option) => (
                                <Button
                                    key={option.value}
                                    type="button"
                                    variant={paymentMethod === option.value ? 'default' : 'outline'}
                                    className="rounded-full"
                                    onClick={() => setPaymentMethod(option.value)}
                                >
                                    {option.label}
                                </Button>
                            ))}
                        </div>
                        <Button type="button" onClick={() => void handlePay()} disabled={paying || !selectedPlan || !registration} className="w-full">
                            {paying ? <Loader2 className="size-4 animate-spin" /> : <ExternalLink className="size-4" />}
                            {selectedPlan ? `Pay PHP ${selectedPlan.pricePhp}` : 'Start Checkout'}
                        </Button>
                        {pending ? (
                            <div className="rounded-2xl border border-amber-300/70 bg-amber-50/80 p-4 text-sm dark:border-amber-900/50 dark:bg-amber-950/20">
                                <p className="font-semibold">Waiting for payment confirmation</p>
                                <p className="mt-1 text-muted-foreground">Reference {pending.reference}</p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                    <Button type="button" variant="outline" size="sm" onClick={() => window.open(pending.paymentUrl, '_blank', 'noopener,noreferrer')}>
                                        <ExternalLink className="size-4" />
                                        Open Checkout
                                    </Button>
                                    <Button type="button" variant="outline" size="sm" onClick={() => void handleCheckVoucher()}>
                                        <RefreshCw className="size-4" />
                                        Check Voucher
                                    </Button>
                                </div>
                            </div>
                        ) : null}
                    </CardContent>
                </Card>
            </div>

            <Card className="border-white/20 bg-white/85 shadow-xl backdrop-blur dark:border-white/10 dark:bg-gray-950/75">
                <CardHeader>
                    <CardTitle>Voucher Desk</CardTitle>
                    <CardDescription>Review the latest assigned voucher or start a session with an existing code.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {voucher?.voucher ? (
                        <div className="rounded-3xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-5 dark:border-emerald-900/50 dark:from-emerald-950/20 dark:via-gray-950 dark:to-teal-950/20">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-300">Assigned Voucher</p>
                                    <p className="mt-3 font-mono text-3xl font-bold tracking-[0.14em]">{voucher.voucher.code}</p>
                                </div>
                                <Badge variant={voucher.voucher.status === 'active' ? 'default' : 'outline'}>
                                    {voucher.voucher.status === 'unused' ? 'Ready to Use' : voucher.voucher.status}
                                </Badge>
                            </div>
                            <div className="mt-5 grid gap-3 sm:grid-cols-2">
                                <InfoRow label="Duration" value={voucher.voucher.duration} />
                                <InfoRow label="Paid Via" value={formatPaymentMethod(voucher.voucher.payment_method ?? null)} />
                                <InfoRow label="Assigned" value={formatOptionalDate(voucher.voucher.assigned_at ?? null, 'Pending')} />
                                <InfoRow label="Session Window" value={formatOptionalDate(voucher.voucher.expires_at, 'Starts when you connect')} />
                            </div>
                            <p className="mt-4 text-sm text-muted-foreground">{voucher.instructions}</p>
                            <div className="mt-4 flex flex-wrap gap-2">
                                <Button type="button" variant="outline" size="sm" onClick={() => void handleCheckVoucher()} disabled={checkingVoucher || !registration}>
                                    {checkingVoucher ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
                                    Check Voucher
                                </Button>
                                {voucher.voucher.status === 'unused' ? (
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={() => {
                                            setRedeemCode(voucher.voucher?.code ?? '');
                                            void handleRedeem();
                                        }}
                                        disabled={redeeming}
                                    >
                                        {redeeming ? <Loader2 className="size-4 animate-spin" /> : <Wifi className="size-4" />}
                                        Start Session
                                    </Button>
                                ) : null}
                            </div>
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-gray-300/80 bg-gray-50/80 p-5 text-sm text-muted-foreground dark:border-white/10 dark:bg-gray-900/60">
                            No assigned voucher is loaded yet. Buy a plan or check your current assignment.
                        </div>
                    )}

                    <div className="space-y-3 rounded-2xl border border-gray-200/80 bg-white/70 p-4 dark:border-white/10 dark:bg-gray-900/60">
                        <p className="font-medium">Start Session with Existing Code</p>
                        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                            <Input
                                value={redeemCode}
                                onChange={(event) => setRedeemCode(event.target.value.toUpperCase())}
                                placeholder="Enter voucher code"
                                className="font-mono tracking-[0.12em]"
                            />
                            <Button type="button" onClick={() => void handleRedeem()} disabled={redeeming || !redeemCode.trim()}>
                                {redeeming ? <Loader2 className="size-4 animate-spin" /> : <Wifi className="size-4" />}
                                Redeem
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

async function requestJson<T>(url: string, options?: { method?: 'GET' | 'POST'; body?: unknown }) {
    const response = await fetch(url, {
        method: options?.method ?? 'GET',
        headers: {
            Accept: 'application/json',
            ...(options?.body ? { 'Content-Type': 'application/json' } : {}),
        },
        body: options?.body ? JSON.stringify(options.body) : undefined,
    });
    const text = await response.text();
    let payload: unknown = null;

    if (text) {
        try {
            payload = JSON.parse(text) as unknown;
        } catch {
            payload = null;
        }
    }

    if (!response.ok) {
        throw new PortalRequestError(normalizeMessage(payload, `Request failed with status ${response.status}.`), response.status);
    }

    return payload as T;
}

function normalizeMessage(payload: unknown, fallback: string) {
    if (!payload || typeof payload !== 'object') {
        return fallback;
    }

    const candidate = payload as { message?: unknown; error?: unknown };
    if (typeof candidate.message === 'string' && candidate.message.trim()) {
        return candidate.message;
    }

    if (typeof candidate.error === 'string' && candidate.error.trim()) {
        return candidate.error;
    }

    return fallback;
}

function extractMessage(error: unknown, fallback: string) {
    if (error instanceof Error && error.message.trim()) {
        return error.message;
    }

    return fallback;
}

function formatOptionalDate(value: string | null, fallback: string) {
    return value
        ? new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
        : fallback;
}

function formatPaymentMethod(value: PaymentMethod | null) {
    if (value === 'gcash') return 'GCash';
    if (value === 'maya') return 'Maya';
    if (value === 'coins') return 'Coins';
    return 'Pending';
}

function InfoRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-2xl border border-white/50 bg-white/80 p-3 dark:border-white/10 dark:bg-gray-950/50">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
            <p className="mt-1 text-sm font-medium">{value}</p>
        </div>
    );
}
