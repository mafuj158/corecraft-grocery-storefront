import { FiUser } from "react-icons/fi";
import { AuthUser } from "@/lib/types";

interface ProfileUserCardProps {
  user: AuthUser;
}

export function ProfileUserCard({ user }: ProfileUserCardProps) {
  const fullName = `${user.firstName} ${user.lastName}`.trim();

  return (
    <section className="mt-5 flex items-center gap-4 rounded-lg border border-border bg-surface p-4 sm:p-5">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
        <FiUser className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <h2 className="truncate font-heading text-lg font-bold">{fullName}</h2>
        <p className="truncate text-sm text-muted">{user.email}</p>
        <p className="mt-0.5 text-xs text-muted">@{user.username}</p>
      </div>
    </section>
  );
}
