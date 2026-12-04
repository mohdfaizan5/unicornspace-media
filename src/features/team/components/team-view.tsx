"use client";

import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toastManager } from "@/components/ui/toast";
import { ROLE_LABEL } from "@/features/auth/lib/permissions";
import { RequirePermission } from "@/features/studio/components/studio-gate";
import { EmptyState, PageHeader, Pill, Section, SimpleSelect, UserAvatar } from "@/features/studio/components/ui-bits";
import { formatDay } from "@/features/studio/lib/format";
import { useCurrentUser, useStudio } from "@/features/studio/lib/store";
import type { Role, User } from "@/features/studio/lib/types";
import { setAccountStatus, setRole } from "../lib/actions";

const ROLE_OPTIONS = (Object.keys(ROLE_LABEL) as Role[]).map((value) => ({ value, label: ROLE_LABEL[value] }));

function Person({ user }: { user: User }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <UserAvatar name={user.name} />
      <div className="min-w-0">
        <p className="truncate font-medium text-sm">{user.name}</p>
        <p className="truncate text-muted-foreground text-xs">{user.email}</p>
      </div>
    </div>
  );
}

function Team() {
  const me = useCurrentUser();
  const { users } = useStudio();
  const pending = users.filter((u) => u.status === "pending");
  const others = users.filter((u) => u.status !== "pending");

  const decide = (user: User, status: "approved" | "rejected") => {
    setAccountStatus(user.id, status);
    toastManager.add({ title: `${user.name} ${status}`, type: status === "approved" ? "success" : "info" });
  };

  return (
    <>
      <PageHeader description="Approve new accounts and manage roles." title="Team & access" />
      <Section title={`Pending requests (${pending.length})`}>
        {pending.length === 0 ? (
          <EmptyState description="New sign-ups appear here." title="Nothing to approve" />
        ) : (
          <ul className="divide-y">
            {pending.map((u) => (
              <li className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0" key={u.id}>
                <Person user={u} />
                <div className="flex gap-2">
                  <Button onClick={() => decide(u, "rejected")} size="sm" variant="destructive-outline">Reject</Button>
                  <Button onClick={() => decide(u, "approved")} size="sm">Approve</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>
      <Section title="Members">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Person</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="text-end">Access</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {others.map((u) => (
              <TableRow key={u.id}>
                <TableCell><Person user={u} /></TableCell>
                <TableCell>{formatDay(u.joinedAt)}</TableCell>
                <TableCell><Pill tone={u.status === "approved" ? "success" : "danger"}>{u.status}</Pill></TableCell>
                <TableCell>
                  {u.id === me.id ? (
                    <span className="text-muted-foreground text-sm">{ROLE_LABEL[u.role]} (you)</span>
                  ) : (
                    <SimpleSelect
                      className="w-36"
                      label={`Role for ${u.name}`}
                      onChange={(role) => {
                        const result = setRole(u.id, role);
                        toastManager.add(result.ok ? { title: `${u.name} is now ${ROLE_LABEL[role]}`, type: "success" } : { title: result.error, type: "error" });
                      }}
                      options={ROLE_OPTIONS}
                      size="sm"
                      value={u.role}
                    />
                  )}
                </TableCell>
                <TableCell className="text-end">
                  {u.id !== me.id && (
                    <Button onClick={() => decide(u, u.status === "approved" ? "rejected" : "approved")} size="sm" variant="ghost">
                      {u.status === "approved" ? "Revoke" : "Restore"}
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>
    </>
  );
}

export const TeamView = () => (
  <RequirePermission permission="team:manage">
    <Team />
  </RequirePermission>
);
