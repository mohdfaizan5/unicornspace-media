"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Form } from "@/components/ui/form";
import { Frame, FrameDescription, FrameFooter, FrameHeader, FramePanel, FrameTitle } from "@/components/ui/frame";
import { Input } from "@/components/ui/input";
import { signUp } from "../lib/actions";

export function SignupForm() {
  const router = useRouter();
  const [error, setError] = useState("");

  return (
    <Frame>
      <FrameHeader>
        <FrameTitle>Request access</FrameTitle>
        <FrameDescription>An admin approves every new account.</FrameDescription>
      </FrameHeader>
      <FramePanel>
        <Form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const result = signUp({
              name: String(data.get("name")),
              email: String(data.get("email")),
              title: String(data.get("title")),
            });
            if (result.ok) router.push("/pending-approval");
            else setError(result.error);
          }}
        >
          <Field name="name">
            <FieldLabel>Full name</FieldLabel>
            <Input autoComplete="name" pattern=".*\S.*" required type="text" />
            <FieldError />
          </Field>
          <Field invalid={!!error} name="email">
            <FieldLabel>Email</FieldLabel>
            <Input autoComplete="email" onChange={() => setError("")} required type="email" />
            {error ? <FieldError match>{error}</FieldError> : <FieldError />}
          </Field>
          <Field name="title">
            <FieldLabel>Job title (optional)</FieldLabel>
            <Input placeholder="Video Editor" type="text" />
          </Field>
          <Field name="password">
            <FieldLabel>Password</FieldLabel>
            <Input autoComplete="new-password" minLength={8} required type="password" />
            <FieldError />
          </Field>
          <Button className="w-full" type="submit">Request access</Button>
        </Form>
      </FramePanel>
      <FrameFooter>
        <p className="text-muted-foreground text-sm">
          Already approved? <Link className="text-foreground underline underline-offset-4" href="/login">Sign in</Link>
        </p>
      </FrameFooter>
    </Frame>
  );
}
