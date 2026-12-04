"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { Frame, FrameDescription, FrameFooter, FrameHeader, FramePanel, FrameTitle } from "@/components/ui/frame";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { UserAvatar } from "@/features/studio/components/ui-bits";
import { useStudio } from "@/features/studio/lib/store";
import { signIn, signInAs } from "../lib/actions";
import { ROLE_LABEL } from "../lib/permissions";

export function LoginForm() {
  const router = useRouter();
  const { users } = useStudio();
  const [error, setError] = useState("");

  const enter = () => router.push("/dashboard");

  return (
    <Frame>
      <FrameHeader>
        <FrameTitle>Sign in</FrameTitle>
        <FrameDescription>Demo mode: any password works and nothing is sent anywhere.</FrameDescription>
      </FrameHeader>
      <FramePanel className="space-y-5">
        <Form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            const email = String(new FormData(event.currentTarget).get("email"));
            const result = signIn(email);
            if (result.ok) enter();
            else setError(result.error);
          }}
        >
          <Field invalid={!!error} name="email">
            <FieldLabel>Email</FieldLabel>
            <Input autoComplete="email" onChange={() => setError("")} placeholder="you@studio.com" required type="email" />
            {error ? <FieldError match>{error}</FieldError> : <FieldError />}
          </Field>
          <Field name="password">
            <FieldLabel>Password</FieldLabel>
            <Input autoComplete="current-password" required type="password" />
            <FieldError />
          </Field>
          <Button className="w-full" type="submit">Sign in</Button>
        </Form>
        <Separator />
        <div className="space-y-2">
          <p className="text-muted-foreground text-xs">Or jump in as a demo user</p>
          {users.filter((u) => u.status === "approved").map((u) => (
            <Button
              className="h-auto w-full justify-start py-1.5 sm:h-auto"
              key={u.id}
              onClick={() => {
                signInAs(u.id);
                enter();
              }}
              variant="outline"
            >
              <UserAvatar className="size-6" name={u.name} />
              <span className="flex-1 truncate text-start">{u.name}</span>
              <span className="text-muted-foreground text-xs">{ROLE_LABEL[u.role]}</span>
            </Button>
          ))}
        </div>
      </FramePanel>
      <FrameFooter>
        <p className="text-muted-foreground text-sm">
          New editor? <Link className="text-foreground underline underline-offset-4" href="/signup">Request access</Link>
        </p>
      </FrameFooter>
    </Frame>
  );
}
