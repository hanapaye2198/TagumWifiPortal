import { Button } from '@/components/ui/button';
import { ASSIGNMENT_FILTER_OPTIONS, type AssignmentFilter } from '@/types/voucher';

export interface AssignmentFilterTabsProps {
    value: AssignmentFilter;
    onChange: (value: AssignmentFilter) => void;
}

export function AssignmentFilterTabs({ value, onChange }: AssignmentFilterTabsProps) {
    return (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by assignment">
            {ASSIGNMENT_FILTER_OPTIONS.map(({ value: v, label }) => (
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
