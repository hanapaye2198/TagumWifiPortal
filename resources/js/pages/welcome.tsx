import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef, useState } from 'react';
import {
    ArrowRight,
    CheckCircle2,
    ChevronRight,
    Download,
    Globe,
    Info,
    Megaphone,
    Newspaper,
    Smartphone,
    Sparkles,
    Ticket,
    Wifi,
    Zap,
    Shield,
    Clock,
    Award,
} from 'lucide-react';

const appName = import.meta.env.VITE_APP_NAME || 'Tagum Wifi Portal';

interface FeedItem {
    id: number;
    title: string;
    content: string;
    image?: string;
    created_at: string;
}

interface WelcomeProps extends SharedData {
    announcements: FeedItem[];
    news: FeedItem[];
}

const steps = [
    {
        icon: Download,
        title: 'Download App',
        desc: 'Install the official app from the link below.',
        color: 'from-blue-500 to-cyan-500',
        bgColor: 'bg-blue-500/10',
    },
    {
        icon: Ticket,
        title: 'Buy Voucher',
        desc: 'Purchase credits via GCash or accredited vendors.',
        color: 'from-purple-500 to-pink-500',
        bgColor: 'bg-purple-500/10',
    },
    {
        icon: CheckCircle2,
        title: 'Connect',
        desc: 'Enter your code and enjoy reliable city Wi-Fi.',
        color: 'from-green-500 to-emerald-500',
        bgColor: 'bg-green-500/10',
    },
] as const;

const features = [
    {
        icon: Zap,
        title: 'Lightning Fast',
        desc: 'High-speed connectivity optimized for streaming and browsing.',
    },
    {
        icon: Shield,
        title: 'Secure Connection',
        desc: 'Enterprise-grade encryption to protect your data.',
    },
    {
        icon: Clock,
        title: '24/7 Support',
        desc: 'Round-the-clock assistance for all your connectivity needs.',
    },
    {
        icon: Award,
        title: 'City Approved',
        desc: 'Officially endorsed by Tagum City government.',
    },
];

export default function Welcome() {
    const { auth, announcements = [], news = [] } = usePage<WelcomeProps>().props;
    const [voucherCode, setVoucherCode] = useState('');
    const heroRef = useRef<HTMLElement>(null);
    const { scrollYProgress } = useScroll({
        target: heroRef,
        offset: ["start start", "end start"]
    });
    const opacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
    const scale = useTransform(scrollYProgress, [0, 1], [1, 0.95]);

    const fadeInUp = {
        initial: { opacity: 0, y: 30 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.6 }
    };

    const staggerChildren = {
        animate: {
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-white dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
            <Head title={`Welcome — ${appName}`} />

            {/* Mobile CTA */}
            <motion.div
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="fixed bottom-0 left-0 right-0 z-50 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden"
            >
                <a
                    href="#download"
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-4 text-base font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-xl hover:shadow-blue-500/30 active:scale-[0.98]"
                >
                    <Download className="size-5 shrink-0" aria-hidden />
                    Download app to connect
                </a>
            </motion.div>

            {/* Header */}
            <motion.header
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                transition={{ type: "spring", stiffness: 100 }}
                className="sticky top-0 z-40 w-full border-b border-gray-200/20 bg-white/80 backdrop-blur-xl dark:border-gray-800/20 dark:bg-gray-950/80"
            >
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
                    <Link href={route('home')} className="group flex min-w-0 items-center gap-2.5 rounded-lg outline-offset-2 focus-visible:ring-2 focus-visible:ring-blue-500">
                        <motion.span
                            whileHover={{ scale: 1.05 }}
                            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/20"
                        >
                            <AppLogoIcon className="size-5 text-white" />
                        </motion.span>
                        <span className="truncate text-base font-semibold tracking-tight sm:text-lg bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
                            {appName}
                        </span>
                    </Link>
                    <nav className="flex shrink-0 items-center gap-2 sm:gap-3">
                        {auth.user ? (
                            <Button variant="outline" size="sm" className="rounded-full border-gray-200 dark:border-gray-700 hover:border-blue-500 transition-colors" asChild>
                                <Link href={route('dashboard')}>Dashboard</Link>
                            </Button>
                        ) : (
                            <>
                                <Button variant="ghost" size="sm" className="rounded-full hover:bg-gray-100 dark:hover:bg-gray-800" asChild>
                                    <Link href={route('login')}>Log in</Link>
                                </Button>
                                <Button size="sm" className="rounded-full bg-gradient-to-r from-gray-900 to-gray-800 text-white hover:from-gray-800 hover:to-gray-700 dark:from-white dark:to-gray-200 dark:text-gray-900 dark:hover:from-gray-100 dark:hover:to-gray-300" asChild>
                                    <Link href={route('register')}>Sign up</Link>
                                </Button>
                            </>
                        )}
                    </nav>
                </div>
            </motion.header>

            <main className="mx-auto max-w-7xl px-4 pb-36 pt-2 sm:px-6 sm:pb-32 lg:pb-24">
                {/* Hero Section */}
                <motion.section
                    ref={heroRef}
                    style={{ opacity, scale }}
                    className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-gray-50 to-blue-50/30 dark:from-gray-900 dark:via-gray-900 dark:to-blue-950/30 shadow-xl"
                >
                    {/* Animated Background */}
                    <div className="absolute inset-0 overflow-hidden">
                        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-gradient-to-r from-blue-400/30 to-cyan-400/30 blur-3xl animate-pulse" />
                        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-gradient-to-r from-purple-400/30 to-pink-400/30 blur-3xl animate-pulse delay-1000" />
                    </div>

                    <div className="relative px-6 py-20 sm:px-10 sm:py-24 lg:px-6 lg:py-28">
                        <motion.div
                            initial="initial"
                            animate="animate"
                            variants={staggerChildren}
                            className="relative mx-auto flex max-w-3xl flex-col items-center text-center lg:max-w-4xl"
                        >
                            <motion.div
                                variants={fadeInUp}
                                className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200/50 bg-blue-50/80 backdrop-blur-sm px-4 py-1.5 text-sm font-medium text-blue-700 dark:border-blue-500/30 dark:bg-blue-950/50 dark:text-blue-300"
                            >
                                <Sparkles className="size-4" aria-hidden />
                                Fast, secure public Wi-Fi for Tagum City
                            </motion.div>

                            <motion.h1
                                variants={fadeInUp}
                                className="text-balance text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl"
                            >
                                Welcome to{' '}
                                <span className="bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 bg-clip-text text-transparent animate-gradient-x">
                                    {appName}
                                </span>
                            </motion.h1>

                            <motion.p
                                variants={fadeInUp}
                                className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-gray-600 dark:text-gray-400"
                            >
                                Connect across hotspots with affordable vouchers, real-time updates, and a portal built for residents and visitors.
                            </motion.p>

                            <motion.div
                                variants={fadeInUp}
                                className="mt-10 flex w-full max-w-md flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center"
                            >
                                <Button
                                    size="lg"
                                    className="h-12 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 px-8 text-base font-semibold shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 transition-all hover:scale-105"
                                    asChild
                                >
                                    <Link href={route('login')}>
                                        Connect now
                                        <ChevronRight className="ml-2 size-4" />
                                    </Link>
                                </Button>
                                <Button size="lg" variant="outline" className="h-12 rounded-2xl border-gray-300 bg-white/80 backdrop-blur-sm text-base font-semibold hover:bg-gray-50 hover:border-blue-300 dark:border-gray-600 dark:bg-gray-900/80 dark:hover:bg-gray-800" asChild>
                                    <a href="#download">Download app</a>
                                </Button>
                            </motion.div>

                            {/* Stats */}
                            <motion.div
                                variants={fadeInUp}
                                className="mt-16 grid grid-cols-3 gap-8 border-t border-gray-200/50 pt-12 dark:border-gray-800/50"
                            >
                                <div className="text-center">
                                    <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">50+</div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Hotspots</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">10k+</div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Active Users</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">99.9%</div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Uptime</div>
                                </div>
                            </motion.div>
                        </motion.div>
                    </div>
                </motion.section>

                {/* Features Section */}
                <motion.section
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mt-20 lg:mt-24"
                >
                    <div className="text-center mb-12">
                        <p className="text-sm font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">Why Choose Us</p>
                        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Premium Features</h2>
                        <p className="mt-4 text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                            Experience the best internet connectivity with our cutting-edge features
                        </p>
                    </div>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;
                            return (
                                <motion.div
                                    key={feature.title}
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.1 }}
                                    whileHover={{ y: -5 }}
                                    className="group relative rounded-2xl bg-white dark:bg-gray-900 p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50 dark:border-gray-800/50"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/0 to-blue-500/0 group-hover:from-blue-500/5 group-hover:via-blue-500/5 group-hover:to-blue-500/5 rounded-2xl transition-all duration-500" />
                                    <div className="relative">
                                        <div className="mb-4 inline-flex p-3 rounded-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10">
                                            <Icon className="size-6 text-blue-600 dark:text-blue-400" />
                                        </div>
                                        <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                                        <p className="text-gray-600 dark:text-gray-400 text-sm">{feature.desc}</p>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </motion.section>

                {/* App Download Section */}
                <motion.section
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mt-20 scroll-mt-24 lg:mt-24"
                    id="download"
                >
                    <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-blue-50 via-white to-cyan-50 dark:from-blue-950/30 dark:via-gray-900 dark:to-cyan-950/30 border border-gray-200/50 dark:border-gray-800/50 shadow-xl">
                        <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16 p-8 lg:p-12 lg:px-14">
                            <motion.div
                                initial={{ opacity: 0, x: -50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6 }}
                                className="text-center lg:text-left"
                            >
                                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Get the mobile app</h2>
                                <p className="mt-4 text-pretty text-gray-600 dark:text-gray-400">
                                    Manage your connection, buy vouchers, and stay informed — all in one place, optimized for life on the go.
                                </p>
                                <div className="mt-8 flex flex-wrap justify-center gap-4 lg:justify-start">
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        type="button"
                                        className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-5 py-3.5 text-left shadow-sm transition-all hover:shadow-md hover:border-blue-300 dark:border-gray-700 dark:bg-gray-800"
                                    >
                                        <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-gray-900 to-gray-800 text-white dark:from-white dark:to-gray-200 dark:text-gray-900">
                                            <Smartphone className="size-5" aria-hidden />
                                        </span>
                                        <span>
                                            <span className="block text-[11px] font-medium uppercase tracking-wide text-gray-500">Download for</span>
                                            <span className="block text-sm font-bold">Android APK</span>
                                        </span>
                                    </motion.button>
                                </div>
                            </motion.div>
                            <motion.div
                                initial={{ opacity: 0, x: 50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6 }}
                                className="flex justify-center lg:justify-end"
                            >
                                <div className="relative">
                                    <div className="absolute inset-0 -z-10 scale-110 rounded-full bg-gradient-to-br from-blue-400/30 to-cyan-500/20 blur-2xl animate-pulse" />
                                    <div className="relative h-[min(22rem,70vh)] w-[11rem] overflow-hidden rounded-[2.5rem] border-[6px] border-gray-900 bg-gradient-to-b from-gray-900 to-gray-800 shadow-2xl shadow-black/40 ring-1 ring-white/10 dark:border-gray-950">
                                        <div className="absolute inset-x-0 top-0 z-10 flex justify-center pt-2">
                                            <div className="h-2 w-12 rounded-full bg-gray-950/80" />
                                        </div>
                                        <div className="flex h-full flex-col items-center justify-center p-4 pt-8 text-center">
                                            <motion.div
                                                animate={{
                                                    scale: [1, 1.1, 1],
                                                    rotate: [0, 10, -10, 0]
                                                }}
                                                transition={{
                                                    duration: 3,
                                                    repeat: Infinity,
                                                    repeatDelay: 2
                                                }}
                                                className="mb-4 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 p-4"
                                            >
                                                <Wifi className="size-10 text-blue-400" aria-hidden />
                                            </motion.div>
                                            <div className="h-2 w-20 rounded-full bg-gray-700 animate-pulse" />
                                            <div className="mt-2 h-2 w-14 rounded-full bg-gray-700/70 animate-pulse delay-150" />
                                            <p className="mt-6 text-center text-[10px] font-medium uppercase tracking-widest text-gray-500">Ready to Connect</p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </motion.section>

                {/* Steps Section */}
                <motion.section
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mt-20 lg:mt-24"
                >
                    <div className="mb-12 text-center">
                        <p className="text-sm font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">How it works</p>
                        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Three simple steps</h2>
                        <p className="mt-4 text-gray-600 dark:text-gray-400">Get connected in minutes with our easy-to-follow process</p>
                    </div>
                    <div className="relative mt-8 grid gap-8 md:grid-cols-3 md:gap-8">
                        {steps.map((step, i) => {
                            const Icon = step.icon;
                            return (
                                <motion.div
                                    key={step.title}
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.2 }}
                                    whileHover={{ y: -5 }}
                                    className="relative flex flex-col items-center rounded-2xl bg-white dark:bg-gray-900 p-6 text-center shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50 dark:border-gray-800/50"
                                >
                                    <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white flex items-center justify-center text-sm font-bold">
                                        {i + 1}
                                    </div>
                                    <div className={`mb-4 flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br ${step.color} text-white shadow-lg`}>
                                        <Icon className="size-7" strokeWidth={1.5} aria-hidden />
                                    </div>
                                    <h3 className="text-lg font-semibold">{step.title}</h3>
                                    <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">{step.desc}</p>
                                </motion.div>
                            );
                        })}
                    </div>
                </motion.section>

                {/* Feed Grid */}
                <div className="mt-20 grid gap-12 lg:mt-24 lg:grid-cols-2 lg:gap-14">
                    <motion.section
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                    >
                        <div className="mb-6 flex items-center gap-3">
                            <span className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10">
                                <Megaphone className="size-5 text-blue-600 dark:text-blue-400" aria-hidden />
                            </span>
                            <div>
                                <h2 className="text-xl font-bold tracking-tight">Announcements</h2>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Official notices from the city</p>
                            </div>
                        </div>
                        <div className="space-y-4">
                            {announcements.length > 0 ? (
                                announcements.map((item, index) => (
                                    <motion.article
                                        key={item.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: index * 0.1 }}
                                        whileHover={{ x: 5 }}
                                        className="group rounded-2xl bg-white dark:bg-gray-900 p-5 shadow-md hover:shadow-lg transition-all duration-300 border border-gray-200/50 dark:border-gray-800/50"
                                    >
                                        <div className="flex gap-3 border-l-4 border-blue-500 pl-4">
                                            <div className="min-w-0 flex-1">
                                                <h3 className="font-semibold">{item.title}</h3>
                                                <p className="mt-1.5 text-sm leading-relaxed text-gray-600 dark:text-gray-400">{item.content}</p>
                                                <time className="mt-3 block text-[11px] font-medium uppercase tracking-wider text-gray-400">{item.created_at}</time>
                                            </div>
                                        </div>
                                    </motion.article>
                                ))
                            ) : (
                                <div className="flex items-start gap-4 rounded-2xl border border-dashed border-gray-200 bg-gray-50/50 p-6 dark:border-gray-700 dark:bg-gray-900/50">
                                    <Info className="mt-0.5 size-5 shrink-0 text-gray-400" aria-hidden />
                                    <p className="text-sm leading-relaxed text-gray-500 dark:text-gray-400">No new announcements at this time. Check back soon.</p>
                                </div>
                            )}
                        </div>
                    </motion.section>

                    <motion.section
                        initial={{ opacity: 0, x: 30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                    >
                        <div className="mb-6 flex items-center gap-3">
                            <span className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10">
                                <Newspaper className="size-5 text-purple-600 dark:text-purple-400" aria-hidden />
                            </span>
                            <div>
                                <h2 className="text-xl font-bold tracking-tight">Latest news</h2>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Stories and updates</p>
                            </div>
                        </div>
                        <div className="space-y-4">
                            {news.length > 0 ? (
                                news.map((item, index) => (
                                    <motion.article
                                        key={item.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: index * 0.1 }}
                                        whileHover={{ x: 5 }}
                                        className="group flex gap-4 rounded-2xl bg-white dark:bg-gray-900 p-4 shadow-md hover:shadow-lg transition-all duration-300 border border-gray-200/50 dark:border-gray-800/50"
                                    >
                                        {item.image ? (
                                            <img
                                                src={item.image}
                                                alt={item.title}
                                                className="size-20 shrink-0 rounded-xl object-cover ring-1 ring-black/5 dark:ring-white/10"
                                            />
                                        ) : (
                                            <div className="flex size-20 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700">
                                                <Newspaper className="size-8 text-gray-400 dark:text-gray-500" aria-hidden />
                                            </div>
                                        )}
                                        <div className="min-w-0 flex-1">
                                            <h3 className="line-clamp-2 font-semibold">{item.title}</h3>
                                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-gray-600 dark:text-gray-400">{item.content}</p>
                                            <Link
                                                href="#"
                                                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-500 dark:text-blue-400 transition-colors"
                                            >
                                                Read more
                                                <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
                                            </Link>
                                        </div>
                                    </motion.article>
                                ))
                            ) : (
                                <div className="flex min-h-[140px] items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/50 px-6 text-center dark:border-gray-800 dark:bg-gray-900/30">
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Stay tuned — news will appear here.</p>
                                </div>
                            )}
                        </div>
                    </motion.section>
                </div>

                {/* Voucher CTA */}
                <motion.section
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="mt-20 lg:mt-24"
                >
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 via-gray-900 to-blue-950 px-6 py-12 text-center text-white shadow-2xl sm:px-10 lg:px-12 lg:py-16">
                        <div className="absolute inset-0 overflow-hidden">
                            <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl animate-pulse" />
                            <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl animate-pulse delay-1000" />
                        </div>
                        <div className="relative mx-auto max-w-xl">
                            <motion.div
                                animate={{
                                    scale: [1, 1.1, 1],
                                    rotate: [0, 5, -5, 0]
                                }}
                                transition={{
                                    duration: 4,
                                    repeat: Infinity,
                                    repeatDelay: 3
                                }}
                                className="mx-auto mb-6 w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center"
                            >
                                <Wifi className="size-8 text-white" aria-hidden />
                            </motion.div>
                            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Already have a voucher?</h2>
                            <p className="mt-4 text-pretty text-gray-300 sm:text-base">Enter your code on the hotspot login page or below to start browsing.</p>
                            <div className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
                                <Input
                                    type="text"
                                    placeholder="Enter voucher code"
                                    value={voucherCode}
                                    onChange={(e) => setVoucherCode(e.target.value)}
                                    className="h-12 w-full rounded-xl border-none bg-white/10 backdrop-blur-sm text-white placeholder:text-gray-400 focus-visible:ring-2 focus-visible:ring-blue-400"
                                />
                                <Button
                                    type="button"
                                    className="h-12 shrink-0 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-8 font-semibold hover:from-blue-600 hover:to-cyan-600 transition-all shadow-lg hover:shadow-xl"
                                >
                                    Connect Now
                                    <ArrowRight className="ml-2 size-4" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </motion.section>
            </main>

            {/* Footer */}
            <footer className="border-t border-gray-200 bg-white/50 backdrop-blur-sm dark:border-gray-800 dark:bg-gray-950/50">
                <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
                    <div className="grid gap-10 md:grid-cols-3 md:gap-12">
                        <div>
                            <div className="mb-4 flex items-center gap-2.5">
                                <span className="flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                                    <AppLogoIcon className="size-4 text-white" />
                                </span>
                                <span className="font-semibold tracking-tight bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
                                    {appName}
                                </span>
                            </div>
                            <p className="text-sm leading-relaxed text-gray-500 dark:text-gray-400">
                                Quality public internet for Tagum — fast, secure, and built for everyday use.
                            </p>
                        </div>
                        <div>
                            <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-400">Contact</h4>
                            <ul className="space-y-2.5 text-sm text-gray-600 dark:text-gray-400">
                                <li className="flex items-center gap-2">
                                    <Globe className="size-3" />
                                    support@tagumwifi.ph
                                </li>
                                <li>+63 (084) 123-4567</li>
                                <li>City Hall, Tagum City</li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-400">Legal</h4>
                            <ul className="space-y-2.5 text-sm">
                                <li>
                                    <Link href="#" className="text-gray-600 transition-colors hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400">
                                        Terms of service
                                    </Link>
                                </li>
                                <li>
                                    <Link href="#" className="text-gray-600 transition-colors hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400">
                                        Privacy policy
                                    </Link>
                                </li>
                                <li>
                                    <Link href="#" className="text-gray-600 transition-colors hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400">
                                        Refund policy
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </div>
                    <div className="mt-12 border-t border-gray-200 pt-8 text-center text-xs text-gray-400 dark:border-gray-800">
                        © {new Date().getFullYear()} {appName}. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
}
