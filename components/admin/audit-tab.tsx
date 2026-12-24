"use client";

import { ShieldIcon } from "@/components/icons";
import { Badge, EmptyState } from "@/components/ui";
import type { AuditLogRecord } from "@/lib/types";

export function AuditTab({ logs }: { logs: AuditLogRecord[] }) {
  if (logs.length === 0) {
    return (
      <EmptyState
        icon={<ShieldIcon className="h-5 w-5" />}
        title="No audit activity yet"
        description="Admin actions like product updates, order status changes, and coupon edits will be recorded here."
      />
    );
  }

  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-muted/60 text-xs font-medium text-text-muted">
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Admin</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Entity</th>
              <th className="px-4 py-3">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {logs.map((log) => (
              <tr
                key={log.id}
                className="hover:bg-surface-hover/50 transition-colors"
              >
                <td className="px-4 py-3 font-mono text-xs text-text-subtle whitespace-nowrap">
                  {new Date(log.createdAt).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-xs text-text">
                  {log.actorEmail}
                </td>
                <td className="px-4 py-3">
                  <Badge tone="accent">{log.action}</Badge>
                </td>
                <td className="px-4 py-3 text-xs text-text-muted">
                  {log.entity}
                  {log.entityId && (
                    <span className="ml-1 font-mono text-text-subtle">
                      #{log.entityId.slice(0, 8)}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 font-mono text-[11px] text-text-subtle max-w-xs truncate">
                  {log.metadata ? JSON.stringify(log.metadata) : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
