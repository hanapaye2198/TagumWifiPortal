import { Button } from '@/components/ui/button';
import { FILTER_OPTIONS, type VoucherFilter } from '@/types/voucher';

export interface FilterTabsProps {
    value: VoucherFilter;
    onChange: (value: VoucherFilter) => void;
}

export function FilterTabs({ value, onChange }: FilterTabsProps) {
    return (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by voucher status">
            {FILTER_OPTIONS.map(({ value: v, label }) => (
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
