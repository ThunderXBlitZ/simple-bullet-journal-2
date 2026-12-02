"use client"

import { useEffect, useRef, useState } from "react"
import type { BulletEntry, BulletStatus, BulletType } from "@/lib/types"
import { cn } from "@/lib/utils"
import { BulletIcon } from "./bullet-icon"

const types: { value: BulletType; label: string }[] = [
  { value: "task", label: "Task" },
  { value: "event", label: "Event" },
  { value: "note", label: "Note" },
]
const statuses: { value: BulletStatus; label: string }[] = [
  { value: "open", label: "Open" },
  { value: "complete", label: "Complete" },
  { value: "migrated", label: "Migrated" },
  { value: "scheduled", label: "Scheduled" },
]

interface BulletMenuProps {
  entry: BulletEntry
  onUpdate: (updates: Partial<BulletEntry>) => void
}

/** Bullet icon that opens a menu to change the entry's type and (for tasks) status. */
export function BulletMenu({ entry, onUpdate }: BulletMenuProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false) }
    document.addEventListener("mousedown", close)
    document.addEventListener("keydown", esc)
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc) }
  }, [open])

  const pick = (updates: Partial<BulletEntry>) => { onUpdate(updates); setOpen(false) }
  const item = (active: boolean) =>
    cn("w-full text-left px-3 py-1 text-sm hover:bg-accent/40", active && "font-semibold")

  return (
    <div ref={ref} className="relative flex-shrink-0">
      <BulletIcon type={entry.type} status={entry.status} onClick={() => setOpen((o) => !o)} />
      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 min-w-32 rounded-sm border border-border bg-background py-1 shadow-md">
          <div className="px-3 py-0.5 text-xs text-muted-foreground">Type</div>
          {types.map((t) => (
            <button
              key={t.value}
              className={item(entry.type === t.value)}
              onClick={() => pick({ type: t.value, status: t.value === "task" ? "open" : "complete" })}
            >
              {t.label}
            </button>
          ))}
          {entry.type === "task" && (
            <>
              <div className="my-1 border-t border-border" />
              <div className="px-3 py-0.5 text-xs text-muted-foreground">Status</div>
              {statuses.map((s) => (
                <button key={s.value} className={item(entry.status === s.value)} onClick={() => pick({ status: s.value })}>
                  {s.label}
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}
