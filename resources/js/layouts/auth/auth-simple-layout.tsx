import AppLogoIcon from '@/components/app-logo-icon';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from '@inertiajs/react';
import { ShieldCheck, Wifi } from 'lucide-react';

const appName = import.meta.env.VITE_APP_NAME || 'Tagum Wifi Portal';

interface AuthLayoutProps {
    children: React.ReactNode;
    name?: string;
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({ children, title, description }: AuthLayoutProps) {
    return (
        <div className="relative min-h-svh overflow-x-hidden bg-gradient-to-br from-slate-50 via-background to-sky-50/50 dark:from-zinc-950 dark:via-zinc-950 dark:to-slate-900/80">
            {/* subtle grid */}
            <div
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.06)_1px,transparent_1px)] bg-[length:2.5rem_2.5rem] dark:bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)]"
                aria-hidden
            />

            <div className="relative flex min-h-svh w-full flex-col lg:grid lg:grid-cols-2 lg:px-0">
                {/* Brand panel — desktop */}
                <aside className="relative hidden flex-col justify-between bg-gradient-to-br from-slate-900 via-slate-800 to-sky-950 px-10 py-12 text-white lg:flex xl:px-14">
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_20%_20%,rgba(56,189,248,0.18),transparent)]" aria-hidden />
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_80%_80%,rgba(99,102,241,0.12),transparent)]" aria-hidden />

                    <div className="relative z-10">
                        <Link
                            href={route('home')}
                            className="inline-flex items-center gap-3 rounded-xl outline-offset-4 transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-sky-400/80"
                        >
                            <span className="flex size-11 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15 backdrop-blur-sm">
                                <AppLogoIcon className="size-6 text-white" />
                            </span>
                            <span className="text-lg font-semibold tracking-tight">{appName}</span>
                        </Link>

                        <div className="mt-14 max-w-xl space-y-6">
                            <h2 className="text-balance text-3xl font-semibold leading-tight tracking-tight xl:text-4xl">
                                Your gateway to city Wi-Fi and services
                            </h2>
                            <p className="text-base leading-relaxed text-slate-300">
                                Sign in securely to manage vouchers, stay updated on announcements, and access admin tools when you need them.
                            </p>
                        </div>
                    </div>

                    <ul className="relative z-10 mt-auto space-y-4 pt-12 text-sm text-slate-300">
                        <li className="flex items-start gap-3">
                            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                                <Wifi className="size-4 text-sky-300" aria-hidden />
                            </span>
                            <span>Fast, reliable connectivity across Tagum hotspots</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                                <ShieldCheck className="size-4 text-emerald-300" aria-hidden />
                            </span>
                            <span>Protected sign-in with industry-standard encryption</span>
                        </li>
                    </ul>
                </aside>

                {/* Form column */}
                <div className="flex min-h-0 flex-1 flex-col justify-center px-4 py-10 sm:px-6 sm:py-12 lg:min-h-svh lg:px-12 lg:py-14 xl:px-20">
                    <div className="mx-auto w-full max-w-xl sm:max-w-2xl">
                        {/* Mobile / compact header */}
                        <div className="mb-8 flex flex-col items-center gap-4 lg:hidden">
                            <Link
                                href={route('home')}
                                className="flex flex-col items-center gap-3 rounded-xl outline-offset-4 transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 ring-1 ring-border">
                                    <AppLogoIcon className="size-7 text-foreground" />
                                </span>
                                <span className="text-center text-base font-semibold tracking-tight">{appName}</span>
                            </Link>
                        </div>

                        <Card className="border-border/80 bg-card/85 shadow-xl shadow-black/[0.06] ring-1 ring-black/[0.04] backdrop-blur-md dark:bg-card/90 dark:shadow-black/30 dark:ring-white/[0.06]">
                            <CardHeader className="space-y-1 px-6 pb-2 pt-8 text-center sm:px-8 sm:text-left">
                                <CardTitle className="text-2xl font-semibold tracking-tight">{title}</CardTitle>
                                <CardDescription className="text-base leading-relaxed">{description}</CardDescription>
                            </CardHeader>
                            <CardContent className="px-6 pb-8 pt-2 sm:px-8">{children}</CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
