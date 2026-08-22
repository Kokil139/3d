import { ScrollWordReveal } from "./ui/reveal"

const STATEMENT =
  "We do not sell coffee. We sell the four years between a seed going into volcanic soil and the moment it reaches your cup."

export function Manifesto() {
  return (
    <ScrollWordReveal
      text={STATEMENT}
      className="bg-roast-950 text-paper-100"
      stageClassName="border-t border-white/5"
    >
      <p className="text-eyebrow mb-10 text-crema-400">Our position</p>
    </ScrollWordReveal>
  )
}
