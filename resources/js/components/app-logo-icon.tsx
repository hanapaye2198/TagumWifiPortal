import { cn } from '@/lib/utils';
import { Wifi } from 'lucide-react';
import type { LucideProps } from 'lucide-react';

export default function AppLogoIcon({ className, strokeWidth = 2.25, ...props }: LucideProps) {
    return <Wifi aria-hidden className={cn('shrink-0', className)} strokeWidth={strokeWidth} {...props} />;
}
