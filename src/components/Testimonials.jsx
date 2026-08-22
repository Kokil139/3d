import { Star } from "lucide-react"

import { Marquee } from "./ui/marquee"
import { Reveal } from "./ui/reveal"

const REVIEWS = [
  {
    quote:
      "The only place in the city that will tell you the altitude of what you're drinking without being asked.",
    name: "Amara Okonkwo",
    role: "Regular, Borough café",
  },
  {
    quote:
      "I came for the espresso and stayed forty minutes talking to the roaster about fermentation. That never happens.",
    name: "Tom Beckett",
    role: "First visit",
  },
  {
    quote:
      "The cascara tonic is the best non-alcoholic drink I have had in a decade of not drinking.",
    name: "Priya Raghunathan",
    role: "Regular, Peckham",
  },
  {
    quote:
      "Consistency is the hard part and they have it. Same shot on a Tuesday morning as a Saturday rush.",
    name: "Daniel Alvarez",
    role: "Barista, visiting",
  },
  {
    quote:
      "They published what they pay their farmers. I switched my whole office subscription over that afternoon.",
    name: "Ines Costa",
    role: "Office account",
  },
  {
    quote:
      "Barrel-aged cold brew sounds like a gimmick until you taste it. It is not a gimmick.",
    name: "Marcus Hale",
    role: "Regular, Shoreditch",
  },
]

function ReviewCard({ review }) {
  return (
    <figure className="flex w-[21rem] shrink-0 flex-col justify-between rounded-2xl border border-border bg-card p-6">
      <div>
        <div className="mb-4 flex gap-0.5" aria-label="5 out of 5">
          {Array.from({ length: 5 }).map((_, index) => (
            <Star
              key={index}
              className="size-3.5 fill-crema-500 text-crema-500"
              aria-hidden="true"
            />
          ))}
        </div>
        <blockquote className="text-[0.95rem] leading-relaxed text-foreground/85">
          “{review.quote}”
        </blockquote>
      </div>
      <figcaption className="mt-6 border-t border-border pt-4">
        <p className="text-sm font-semibold">{review.name}</p>
        <p className="text-xs text-muted-foreground">{review.role}</p>
      </figcaption>
    </figure>
  )
}

export function Testimonials() {
  return (
    <section className="overflow-hidden bg-background py-28 md:py-36">
      <div className="mx-auto mb-14 max-w-7xl px-6 md:px-10">
        <Reveal>
          <p className="text-eyebrow mb-5 text-muted-foreground">
            What people say
          </p>
          <h2 className="text-headline max-w-[15ch] font-display font-medium">
            Worth the walk across town.
          </h2>
        </Reveal>
      </div>

      <div className="mask-edges">
        <Marquee speed={64} gap="1.25rem" pauseOnHover className="py-2">
          {REVIEWS.map((review) => (
            <ReviewCard key={review.name} review={review} />
          ))}
        </Marquee>
      </div>
    </section>
  )
}
