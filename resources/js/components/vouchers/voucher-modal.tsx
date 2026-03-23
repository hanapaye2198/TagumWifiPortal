import { Button } from '@/components/ui/button';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { type VoucherDurationKey, VOUCHER_DURATION_OPTIONS } from '@/types/voucher';
import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';

export interface BulkGeneratePayload {
    duration: VoucherDurationKey;
    price: number;
    quantity: number;
}

export interface VoucherModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (payload: BulkGeneratePayload) => void | Promise<void>;
}

const MAX_QUANTITY = 500;

export function VoucherModal({ open, onOpenChange, onSubmit }: VoucherModalProps) {
    const [duration, setDuration] = useState<VoucherDurationKey>('1h');
    const [price, setPrice] = useState('50');
    const [quantity, setQuantity] = useState('10');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (open) {
            setDuration('1h');
            setPrice('50');
            setQuantity('10');
            setSubmitting(false);
        }
    }, [open]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const n = Number.parseFloat(price);
        const q = Number.parseInt(quantity, 10);
        if (!Number.isFinite(n) || n < 0) {
            return;
        }
        if (!Number.isFinite(q) || q < 1 || q > MAX_QUANTITY) {
            return;
        }
        setSubmitting(true);
        try {
            await new Promise<void>((resolve) => {
                window.setTimeout(resolve, Math.min(350 + Math.min(q, 100) * 8, 2200));
            });
            await Promise.resolve(
                onSubmit({
                    duration,
                    price: Math.round(n * 100) / 100,
                    quantity: q,
                }),
            );
            onOpenChange(false);
        } finally {
            setSubmitting(false);
        }
    };

    const quantityNum = Number.parseInt(quantity, 10);
    const quantityInvalid = !Number.isFinite(quantityNum) || quantityNum < 1 || quantityNum > MAX_QUANTITY;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="border-sidebar-border/70 dark:border-sidebar-border sm:max-w-md">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>Bulk generate vouchers</DialogTitle>
                        <DialogDescription>
                            One batch per run: same duration and price for every code. Codes are single-use; GatewayHub will
                            allocate from the unused pool after payment.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="voucher-duration">Duration</Label>
                            <Select value={duration} onValueChange={(v) => setDuration(v as VoucherDurationKey)} disabled={submitting}>
                                <SelectTrigger id="voucher-duration" className="w-full">
                                    <SelectValue placeholder="Select duration" />
                                </SelectTrigger>
                                <SelectContent>
                                    {VOUCHER_DURATION_OPTIONS.map((opt) => (
                                        <SelectItem key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="voucher-price">Price per voucher (PHP)</Label>
                            <Input
                                id="voucher-price"
                                type="number"
                                inputMode="decimal"
                                min={0}
                                step={0.01}
                                value={price}
                                onChange={(ev) => setPrice(ev.target.value)}
                                placeholder="0.00"
                                disabled={submitting}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="voucher-qty">Quantity</Label>
                            <Input
                                id="voucher-qty"
                                type="number"
                                inputMode="numeric"
                                min={1}
                                max={MAX_QUANTITY}
                                value={quantity}
                                onChange={(ev) => setQuantity(ev.target.value)}
                                disabled={submitting}
                            />
                            <p className="text-muted-foreground text-xs">Between 1 and {MAX_QUANTITY} per batch.</p>
                            {quantityInvalid && quantity !== '' && (
                                <p className="text-destructive text-xs">Enter a valid quantity (1–{MAX_QUANTITY}).</p>
                            )}
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={submitting || quantityInvalid}>
                            {submitting ? (
                                <>
                                    <Loader2 className="size-4 animate-spin" />
                                    Generating…
                                </>
                            ) : (
                                'Generate batch'
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
