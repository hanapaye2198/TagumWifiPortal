import type { DashboardConnection } from '@/types/dashboard';

function formatConnected(iso: string): string {
    try {
        return new Date(iso).toLocaleString('en-PH', {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
    } catch {
        return iso;
    }
}

export interface ConnectionsTableProps {
    connections: DashboardConnection[];
}

export function ConnectionsTable({ connections }: ConnectionsTableProps) {
    return (
        <div className="border-sidebar-border/70 dark:border-sidebar-border overflow-hidden rounded-lg border">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-sm">
                    <thead className="bg-muted/50">
                        <tr className="border-sidebar-border/70 dark:border-sidebar-border border-b text-left">
                            <th className="text-foreground px-4 py-3 font-medium">IP Address</th>
                            <th className="text-foreground px-4 py-3 font-medium">Voucher Code</th>
                            <th className="text-foreground px-4 py-3 font-medium">Device</th>
                            <th className="text-foreground px-4 py-3 font-medium">Time Connected</th>
                        </tr>
                    </thead>
                    <tbody>
                        {connections.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="text-muted-foreground px-4 py-10 text-center">
                                    No active connections recorded.
                                </td>
                            </tr>
                        ) : (
                            connections.map((row) => (
                                <tr
                                    key={row.id}
                                    className="border-sidebar-border/70 dark:border-sidebar-border border-b last:border-0"
                                >
                                    <td className="text-foreground font-mono text-xs px-4 py-3">{row.ipAddress}</td>
                                    <td className="text-foreground font-mono text-xs px-4 py-3">{row.voucherCode}</td>
                                    <td className="text-muted-foreground px-4 py-3">{row.device}</td>
                                    <td className="text-muted-foreground whitespace-nowrap px-4 py-3">
                                        {formatConnected(row.timeConnected)}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
