"use client";

import Link from "next/link";
import { useState } from "react";
import { EllipsisIcon, PlusIcon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Menu, MenuGroup, MenuGroupLabel, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";
import { toastManager } from "@/components/ui/toast";
import { can, canWorkOn } from "@/features/auth/lib/permissions";
import { activeEditors } from "@/features/editors/lib/stats";
import { PageHeader, SimpleSelect } from "@/features/studio/components/ui-bits";
import { useCurrentUser, useStudio } from "@/features/studio/lib/store";
import { VIDEO_STATUSES, type Video, type VideoStatus } from "@/features/studio/lib/types";
import { cn } from "@/lib/utils";
import { moveVideo } from "../lib/actions";
import { isAssigned, MANUAL_STATUSES, STATUS_LABEL, visibleVideos } from "../lib/selectors";
import { VideoCard } from "./video-card";

const ALL = "all";

function move(videoId: string, status: VideoStatus) {
  const result = moveVideo(videoId, status);
  if (!result.ok) toastManager.add({ title: "Can't move there", description: result.error, type: "warning" });
}

/** Keyboard and touch alternative to dragging. */
function MoveMenu({ video }: { video: Video }) {
  return (
    <Menu>
      <MenuTrigger render={<Button aria-label={`Move ${video.title}`} size="icon-xs" variant="ghost" />}>
        <EllipsisIcon />
      </MenuTrigger>
      <MenuPopup align="end">
        <MenuGroup>
          <MenuGroupLabel>Move to</MenuGroupLabel>
          {MANUAL_STATUSES.filter((s) => s !== video.status).map((status) => (
            <MenuItem key={status} onClick={() => move(video.id, status)}>{STATUS_LABEL[status]}</MenuItem>
          ))}
        </MenuGroup>
      </MenuPopup>
    </Menu>
  );
}

export function Board() {
  const user = useCurrentUser();
  const { videos, users } = useStudio();
  const [query, setQuery] = useState("");
  const [editor, setEditor] = useState(ALL);
  const [over, setOver] = useState<VideoStatus | null>(null);
  const seesAll = can(user, "projects:viewAll");

  const filtered = visibleVideos(videos, user).filter(
    (v) => v.title.toLowerCase().includes(query.trim().toLowerCase()) && (editor === ALL || isAssigned(v, editor)),
  );
  const movable = (v: Video) => MANUAL_STATUSES.includes(v.status) && (can(user, "projects:manage") || canWorkOn(user, v));

  return (
    <>
      <PageHeader description="Drag cards between Idea, Scripting and Editing. Review stages move on submit and review." title={seesAll ? "Video board" : "My videos"}>
        {can(user, "projects:manage") && (
          <Button render={<Link href="/videos/new" />}>
            <PlusIcon aria-hidden /> New video
          </Button>
        )}
      </PageHeader>
      <div className="flex flex-wrap gap-2">
        <InputGroup className="w-full sm:w-64">
          <InputGroupInput aria-label="Search videos" onChange={(e) => setQuery(e.target.value)} placeholder="Search videos" type="search" value={query} />
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
        </InputGroup>
        {seesAll && (
          <SimpleSelect
            className="w-full sm:w-52"
            label="Filter by editor"
            onChange={setEditor}
            options={[{ value: ALL, label: "All editors" }, ...activeEditors(users).map((u) => ({ value: u.id, label: u.name }))]}
            value={editor}
          />
        )}
      </div>
      <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6">
        {VIDEO_STATUSES.map((status) => {
          const column = filtered.filter((v) => v.status === status);
          return (
            <section
              aria-label={STATUS_LABEL[status]}
              className={cn("flex w-72 shrink-0 flex-col gap-2 rounded-2xl border border-transparent bg-muted/60 p-2", over === status && "border-ring border-dashed")}
              key={status}
              onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(null)}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(status);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setOver(null);
                const id = e.dataTransfer.getData("text/plain");
                if (videos.some((v) => v.id === id && movable(v))) move(id, status);
              }}
            >
              <h2 className="flex items-center justify-between px-1.5 pt-1 font-medium text-sm">
                {STATUS_LABEL[status]}
                <span className="text-muted-foreground tabular-nums">{column.length}</span>
              </h2>
              <ul className="flex min-h-24 flex-col gap-2">
                {column.map((video) => (
                  <li
                    className={cn(movable(video) && "cursor-grab active:cursor-grabbing")}
                    draggable={movable(video)}
                    key={video.id}
                    onDragEnd={() => setOver(null)}
                    onDragStart={(e) => e.dataTransfer.setData("text/plain", video.id)}
                  >
                    <VideoCard action={movable(video) ? <MoveMenu video={video} /> : undefined} video={video} />
                  </li>
                ))}
                {column.length === 0 && <li className="px-1.5 py-6 text-center text-muted-foreground text-xs">No videos</li>}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
