import { createId } from "@/features/studio/lib/ids";
import { getState, mutate } from "@/features/studio/lib/store";

/**
 * BACKEND (Neon Auth = Managed Better Auth, via `@neon/auth`):
 *  - signIn   -> auth.signIn.email({ email, password })
 *  - signUp   -> auth.signUp.email(...) then insert public.profiles (status 'pending')
 *  - signOut  -> auth.signOut()
 *  - session  -> auth.getSession() on the server, joined to public.profiles for role + status
 * Passwords are intentionally never read or stored by this mock.
 */
type Result = { ok: true } | { ok: false; error: string };

export function signIn(email: string): Result {
  const user = getState().users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user) return { ok: false, error: "No account found for that email." };
  signInAs(user.id);
  return { ok: true };
}

export function signInAs(userId: string) {
  mutate((d) => void (d.sessionUserId = userId));
}

export function signUp(input: { name: string; email: string; title: string }): Result {
  const email = input.email.trim().toLowerCase();
  if (getState().users.some((u) => u.email.toLowerCase() === email)) {
    return { ok: false, error: "An account with that email already exists." };
  }
  mutate((d) => {
    const id = createId("u");
    d.users.push({
      id,
      email,
      name: input.name.trim(),
      title: input.title.trim() || "Video Editor",
      role: "editor",
      status: "pending",
      joinedAt: new Date().toISOString(),
    });
    d.sessionUserId = id;
  });
  return { ok: true };
}

export function signOut() {
  mutate((d) => void (d.sessionUserId = null));
}
