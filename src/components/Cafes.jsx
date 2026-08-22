import { ArrowUpRight, MapPin } from "lucide-react"

import { Reveal, RevealGroup, RevealItem } from "./ui/reveal"

const CAFES = [
  {
    name: "Borough",
    address: "14 Stoney Street, SE1",
    hours: "07:00 – 18:00 · Daily",
    note: "The roastery. Cupping table open to anyone on Friday mornings.",
  },
  {
    name: "Shoreditch",
    address: "3 Redchurch Street, E2",
    hours: "07:30 – 19:00 · Daily",
    note: "Espresso bar only. Standing room, forty seconds a shot.",
  },
  {
    name: "Peckham",
    address: "88 Bellenden Road, SE15",
    hours: "08:00 – 17:00 · Wed – Sun",
    note: "Filter and cascara. The quiet one, with the garden out back.",
  },
]

export function Cafes() {
  return (
    <section
      id="cafes"
      className="relative overflow-hidden bg-roast-950 py-28 text-paper-100 md:py-40"
    >
      {/* Soft crema glow anchoring the section. */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 size-[42rem] -translate-x-1/2 rounded-full bg-crema-500/10 blur-[120px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-6 md:px-10">
        <Reveal className="mb-16 max-w-2xl">
          <p className="text-eyebrow mb-5 text-crema-400">Come in</p>
          <h2 className="text-headline font-display font-medium">
            Three rooms in London.
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-paper-100/60">
            No loyalty app, no queue system, no branded cups for sale. Just a
            counter, a grinder, and someone who knows what landed this week.
          </p>
        </Reveal>

        <RevealGroup className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-3">
          {CAFES.map((cafe) => (
            <RevealItem key={cafe.name} className="bg-roast-950">
              <div className="group h-full p-8 transition-colors duration-500 hover:bg-white/[0.04]">
                <MapPin className="mb-6 size-5 text-crema-400" />
                <h3 className="font-display text-2xl font-medium">
                  {cafe.name}
                </h3>
                <p className="mt-2 text-sm text-paper-100/70">{cafe.address}</p>
                <p className="mt-1 text-sm text-paper-100/45">{cafe.hours}</p>
                <p className="mt-6 text-sm leading-relaxed text-paper-100/55">
                  {cafe.note}
                </p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>

        <Reveal delay={0.15} className="mt-20 text-center">
          <h3 className="text-display font-display font-medium">
            Taste it black first.
          </h3>
          <p className="mx-auto mt-6 max-w-md text-paper-100/60">
            Then add what you like. We will not judge you — but try it black
            first.
          </p>
          <a
            href="#top"
            className="group mt-10 inline-flex items-center gap-2 rounded-full bg-paper-100 px-8 py-4 text-sm font-semibold text-roast-950 transition-transform duration-400 ease-[var(--ease-brand)] hover:scale-[1.04] active:scale-[0.98]"
          >
            Book a cupping
            <ArrowUpRight className="size-4 transition-transform duration-400 ease-[var(--ease-brand)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </Reveal>
      </div>
    </section>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-roast-950 py-12 text-paper-100">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 md:flex-row md:px-10">
        <p className="font-display text-lg font-semibold">Kepaso</p>
        <p className="text-sm text-paper-100/40">
          © {new Date().getFullYear()} Kepaso Coffee Roasters. Roasted in
          Bermondsey.
        </p>
        <div className="flex gap-6 text-sm text-paper-100/60">
          <a href="#craft" className="transition-colors hover:text-paper-100">
            Craft
          </a>
          <a href="#menu" className="transition-colors hover:text-paper-100">
            Menu
          </a>
          <a href="#cafes" className="transition-colors hover:text-paper-100">
            Cafés
          </a>
        </div>
      </div>
    </footer>
  )
}
