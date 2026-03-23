import { type PortalVisitor } from '@/types/analytics';

function formatTime(iso: string): string {
    try {
        return new Date(iso).toLocaleString();
    } catch {
        return iso;
    }
}

interface VisitorTableProps {
    visitors: PortalVisitor[];
}

export function VisitorTable({ visitors }: VisitorTableProps) {
    return (
        <div className="border-sidebar-border/70 dark:border-sidebar-border overflow-hidden rounded-lg border">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm">
                    <thead className="bg-muted/50">
                        <tr className="border-sidebar-border/70 dark:border-sidebar-border border-b text-left">
                            <th className="text-foreground px-4 py-3 font-medium">IP Address</th>
                            <th className="text-foreground px-4 py-3 font-medium">Device</th>
                            <th className="text-foreground px-4 py-3 font-medium">Page visited</th>
                            <th className="text-foreground px-4 py-3 font-medium">Time</th>
                        </tr>
                    </thead>
                    <tbody>
                        {visitors.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="text-muted-foreground px-4 py-10 text-center">
                                    No visits match the current filters.
                                </td>
                            </tr>
                        ) : (
                            visitors.map((row) => (
                                <tr
                                    key={row.id}
                                    className="border-sidebar-border/70 dark:border-sidebar-border border-b last:border-0"
                                >
                                    <td className="text-foreground font-mono text-xs px-4 py-3">{row.ip_address}</td>
                                    <td className="text-muted-foreground px-4 py-3">{row.device}</td>
                                    <td className="text-foreground px-4 py-3">{row.page}</td>
                                    <td className="text-muted-foreground whitespace-nowrap px-4 py-3">{formatTime(row.timestamp)}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
