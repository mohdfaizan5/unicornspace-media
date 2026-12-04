"use client";

import Link from "next/link";
import { ArrowLeftIcon, InboxIcon, StarIcon } from "lucide-react";
import type * as React from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { badgeVariants } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Frame, FrameDescription, FrameHeader, FramePanel, FrameTitle } from "@/components/ui/frame";
import { Meter, MeterIndicator, MeterTrack } from "@/components/ui/meter";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { initials } from "../lib/format";

export function PageHeader({
  title,
  description,
  back,
  children,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  back?: { href: string; label: string };
  children?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-3">
      {back && (
        <Button className="-ms-2 w-fit text-muted-foreground" render={<Link href={back.href} />} size="sm" variant="ghost">
          <ArrowLeftIcon aria-hidden /> {back.label}
        </Button>
      )}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h1 className="text-balance font-semibold text-2xl tracking-tight">{title}</h1>
          {description && <p className="text-pretty text-muted-foreground text-sm">{description}</p>}
        </div>
        {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
      </div>
    </header>
  );
}

export function Section({
  title,
  description,
  action,
  children,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Frame className={className}>
      <FrameHeader className="flex-row items-center justify-between gap-3">
        <div className="min-w-0">
          <FrameTitle>{title}</FrameTitle>
          {description && <FrameDescription>{description}</FrameDescription>}
        </div>
        {action}
      </FrameHeader>
      <FramePanel className="min-w-0">{children}</FramePanel>
    </Frame>
  );
}

export function StatCard({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <Frame>
      <FramePanel className="h-full space-y-1">
        <p className="text-muted-foreground text-xs">{label}</p>
        <p className="font-semibold text-2xl tabular-nums tracking-tight">{value}</p>
        {hint && <p className="text-muted-foreground text-xs">{hint}</p>}
      </FramePanel>
    </Frame>
  );
}

export const StatGrid = ({ children }: { children: React.ReactNode }) => (
  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{children}</div>
);

/** Horizontal comparison bars. Each row is a labelled coss Meter. */
export function BarList({
  rows,
  max,
  format = (v) => String(v),
}: {
  rows: { id: string; label: string; value: number | null }[];
  max?: number;
  format?: (value: number) => string;
}) {
  const ceiling = max ?? Math.max(1, ...rows.map((r) => r.value ?? 0));
  if (!rows.length) return <p className="text-muted-foreground text-sm">No data for this period.</p>;
  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li className="grid grid-cols-[minmax(0,7rem)_1fr_2.5rem] items-center gap-3 text-sm" key={row.id}>
          <span className="truncate">{row.label}</span>
          <Meter aria-label={row.label} max={ceiling} value={row.value ?? 0}>
            <MeterTrack className="rounded-full">
              <MeterIndicator className="rounded-full" />
            </MeterTrack>
          </Meter>
          <span className="text-end tabular-nums">{row.value === null ? "—" : format(row.value)}</span>
        </li>
      ))}
    </ul>
  );
}

export function UserAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <Avatar className={cn("size-7", className)} title={name}>
      <AvatarFallback className="font-medium text-[0.65rem]">{initials(name)}</AvatarFallback>
    </Avatar>
  );
}

export type Tone = "neutral" | "info" | "warning" | "success" | "danger";

const TONES: Record<Tone, string> = {
  neutral: "bg-muted text-muted-foreground",
  info: "bg-info/10 text-info-foreground",
  warning: "bg-warning/10 text-warning-foreground",
  success: "bg-success/10 text-success-foreground",
  danger: "bg-destructive/10 text-destructive-foreground",
};

/** A span, unlike <Badge>, so it stays valid inside paragraphs and buttons. */
export function Pill({ tone = "neutral", className, ...props }: { tone?: Tone } & React.ComponentProps<"span">) {
  return <span className={cn(badgeVariants({ variant: "outline" }), "gap-1 whitespace-nowrap border-transparent", TONES[tone], className)} {...props} />;
}

export function KpiName({ name, important }: { name: string; important: boolean }) {
  return (
    <span className="inline-flex items-center gap-1">
      {name}
      {important && (
        <>
          <span aria-hidden className="text-destructive-foreground">*</span>
          <StarIcon aria-hidden className="size-3 fill-warning text-warning" />
          <span className="sr-only">(important)</span>
        </>
      )}
    </span>
  );
}

export function EmptyState({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <Empty className="py-10 md:py-12">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <InboxIcon />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {children && <EmptyContent>{children}</EmptyContent>}
    </Empty>
  );
}

export interface Option<T extends string = string> {
  value: T;
  label: string;
}

export function SimpleSelect<T extends string>({
  options,
  value,
  onChange,
  placeholder = "Select…",
  label,
  className,
  size,
}: {
  options: Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
  placeholder?: string;
  label: string;
  className?: string;
  size?: "sm" | "default";
}) {
  return (
    <Select items={options} onValueChange={(next) => next !== null && onChange(next as T)} value={value}>
      <SelectTrigger aria-label={label} className={className} size={size}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectPopup alignItemWithTrigger={false}>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectPopup>
    </Select>
  );
}

export function MultiSelect({
  options,
  value,
  onChange,
  placeholder,
  label,
}: {
  options: Option[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder: string;
  label: string;
}) {
  return (
    <Select items={options} multiple onValueChange={(next) => onChange(next as string[])} value={value}>
      <SelectTrigger aria-label={label}>
        <SelectValue>
          {(selected: string[]) =>
            selected.length ? (
              options.filter((o) => selected.includes(o.value)).map((o) => o.label).join(", ")
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )
          }
        </SelectValue>
      </SelectTrigger>
      <SelectPopup alignItemWithTrigger={false}>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectPopup>
    </Select>
  );
}
