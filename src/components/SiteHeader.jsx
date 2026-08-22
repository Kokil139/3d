import { useState } from "react"
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "motion/react"
import { Menu, X } from "lucide-react"

import { cn } from "@/lib/utils"

const NAV_LINKS = [
  { label: "Craft", href: "#craft" },
  { label: "Menu", href: "#menu" },
  { label: "Origins", href: "#origins" },
  { label: "Cafés", href: "#cafes" },
]

export function SiteHeader() {
  const { scrollY } = useScroll()
  const [condensed, setCondensed] = useState(false)
  const [open, setOpen] = useState(false)

  // Threshold with hysteresis so the bar can't flicker at the boundary.
  useMotionValueEvent(scrollY, "change", (latest) => {
    setCondensed((previous) => (previous ? latest > 24 : latest > 64))
  })

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500",
        "border-b",
        condensed
          ? "border-white/10 bg-roast-950/70 backdrop-blur-xl backdrop-saturate-150"
          : "border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 md:px-10">
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-paper-100"
        >
          Kepaso
        </a>

        <nav className="hidden items-center gap-9 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative text-sm font-medium text-paper-100/70 transition-colors duration-300 hover:text-paper-100"
            >
              {link.label}
              <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-crema-400 transition-transform duration-400 ease-[var(--ease-brand)] group-hover:scale-x-100" />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="#cafes"
            className="hidden rounded-full bg-paper-100 px-5 py-2 text-sm font-semibold text-roast-950 transition-transform duration-300 ease-[var(--ease-brand)] hover:scale-[1.04] active:scale-[0.98] md:inline-flex"
          >
            Find a café
          </a>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="inline-flex size-10 items-center justify-center rounded-full text-paper-100 md:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: "spring", bounce: 0, visualDuration: 0.35 }}
            className="overflow-hidden border-t border-white/10 bg-roast-950/95 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-1 px-6 py-4">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-2 py-3 text-base font-medium text-paper-100/80 transition-colors hover:bg-white/5 hover:text-paper-100"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
