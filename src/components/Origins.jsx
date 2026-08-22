import { Marquee } from "./ui/marquee"
import { Reveal } from "./ui/reveal"

const ORIGINS = [
  { name: "Yirgacheffe", country: "Ethiopia", altitude: "2,100m" },
  { name: "Huila", country: "Colombia", altitude: "1,750m" },
  { name: "Antigua", country: "Guatemala", altitude: "1,530m" },
  { name: "Kirinyaga", country: "Kenya", altitude: "1,900m" },
  { name: "Sul de Minas", country: "Brazil", altitude: "1,200m" },
  { name: "Gayo", country: "Sumatra", altitude: "1,400m" },
]

function OriginCard({ origin }) {
  return (
    <div className="flex w-[19rem] shrink-0 flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm transition-colors duration-500 hover:border-crema-400/40 hover:bg-white/[0.06]">
      <div>
        <p className="text-eyebrow text-crema-400">{origin.country}</p>
        <h3 className="mt-3 font-display text-2xl font-medium text-paper-100">
          {origin.name}
        </h3>
      </div>
      <div className="mt-8 flex items-baseline justify-between border-t border-white/10 pt-4">
        <span className="text-xs text-paper-100/45">Altitude</span>
        <span className="font-display text-lg text-paper-100">
          {origin.altitude}
        </span>
      </div>
    </div>
  )
}

export function Origins() {
  return (
    <section
      id="origins"
      className="relative overflow-hidden bg-roast-950 py-28 text-paper-100 md:py-40"
    >
      <div className="mx-auto mb-14 max-w-7xl px-6 md:px-10">
        <Reveal>
          <p className="text-eyebrow mb-5 text-crema-400">Where it comes from</p>
          <h2 className="text-headline max-w-[16ch] font-display font-medium">
            Six farms. Every one on a first-name basis.
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-paper-100/60">
            We buy direct, we publish what we pay, and we go back to the same
            slopes every season. No lot enters the roastery without a name
            attached to it.
          </p>
        </Reveal>
      </div>

      <div className="mask-edges">
        <Marquee speed={46} gap="1.25rem" pauseOnHover className="py-2">
          {ORIGINS.map((origin) => (
            <OriginCard key={origin.name} origin={origin} />
          ))}
        </Marquee>
      </div>

      <div className="mask-edges mt-5">
        <Marquee speed={58} gap="1.25rem" reverse pauseOnHover className="py-2">
          {[...ORIGINS].reverse().map((origin) => (
            <OriginCard key={origin.name} origin={origin} />
          ))}
        </Marquee>
      </div>
    </section>
  )
}
