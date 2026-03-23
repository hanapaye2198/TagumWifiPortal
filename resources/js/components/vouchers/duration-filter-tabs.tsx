import { Button } from '@/components/ui/button';
import { DURATION_FILTER_OPTIONS, type DurationFilter } from '@/types/voucher';

export interface DurationFilterTabsProps {
    value: DurationFilter;
    onChange: (value: DurationFilter) => void;
}

export function DurationFilterTabs({ value, onChange }: DurationFilterTabsProps) {
    return (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter vouchers by duration">
            {DURATION_FILTER_OPTIONS.map(({ value: v, label }) => (
                <Button
                    key={v}
                    type="button"
                    size="sm"
                    variant={value === v ? 'default' : 'outline'}
                    onClick={() => onChange(v)}
                    role="tab"
                    aria-selected={value === v}
                >
                    {label}
                </Button>
            ))}
        </div>
    );
}
