"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ClockIcon, ShieldXIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useSessionUser, useStudio } from "@/features/studio/lib/store";
import { signInAs, signOut } from "../lib/actions";

export function PendingScreen() {
  const user = useSessionUser();
  const { users } = useStudio();
  const router = useRouter();
  const admin = users.find((u) => u.role === "admin" && u.status === "approved");

  if (!user) {
    return (
      <div className="space-y-3 text-center">
        <p className="text-muted-foreground text-sm">You aren&apos;t signed in.</p>
        <Button render={<Link href="/login" />}>Go to sign in</Button>
      </div>
    );
  }

  const approved = user.status === "approved";
  const rejected = user.status === "rejected";

  return (
    <div className="space-y-4">
      <Alert variant={approved ? "success" : rejected ? "error" : "warning"}>
        {rejected ? <ShieldXIcon /> : <ClockIcon />}
        <AlertTitle>{approved ? "You're approved" : rejected ? "Request declined" : "Waiting for approval"}</AlertTitle>
        <AlertDescription>
          {approved
            ? "Your account is ready."
            : rejected
              ? "An admin declined this request."
              : `Thanks ${user.name.split(" ")[0]}. An admin needs to approve ${user.email} before you can get in.`}
        </AlertDescription>
      </Alert>
      <div className="flex flex-wrap gap-2">
        {approved && <Button render={<Link href="/dashboard" />}>Open dashboard</Button>}
        {/* Demo shortcut so the approval flow can be tried end to end. */}
        {!approved && admin && (
          <Button
            onClick={() => {
              signInAs(admin.id);
              router.push("/team");
            }}
          >
            Demo: review as admin
          </Button>
        )}
        <Button
          onClick={() => {
            signOut();
            router.push("/login");
          }}
          variant="outline"
        >
          Sign out
        </Button>
      </div>
    </div>
  );
}
