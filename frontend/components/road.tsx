import Link from "next/link";
import { duration } from "@/lib/format";
import type { Trips } from "@/lib/types";

const PIXELS_PER_KM = 0.8;

function Stone({
  name,
  km,
  note,
  cap,
}: {
  name: string;
  km: number;
  note: string;
  cap: string;
}) {
  return (
    <span className="block w-36 overflow-hidden rounded-t-[4.5rem] border border-b-0 border-ink/25 bg-panel text-center shadow-[4px_0_0_0_var(--color-line)]">
      <span className={`block h-11 ${cap}`} />
      <span className="block px-2 pb-3 pt-2">
        <span className="block font-sign font-bold leading-tight">{name}</span>
        <span className="block font-sign text-3xl font-extrabold leading-tight tabular-nums">
          {Math.round(km)}
          <span className="ml-1 text-base font-bold">km</span>
        </span>
        <span className="block text-sm text-muted">{note}</span>
      </span>
    </span>
  );
}

/** Milestones along a road. The gap before each stone grows with the extra distance. */
export function Road({ origin, trips }: { origin: string; trips: Trips }) {
  const stops = [
    ...trips.day_trips.map((trip) => ({ ...trip, cap: "bg-ghat" })),
    ...trips.weekend_trips.map((trip) => ({ ...trip, cap: "bg-signal" })),
  ];

  return (
    <div>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`Trips from ${origin}`}>
        <div className="w-max min-w-full">
          <ol className="flex items-end px-5 pt-2 lg:px-[max(1.25rem,calc((100vw-76rem)/2+1.25rem))]">
            <li>
              <Stone name={origin} km={0} note="Start" cap="bg-asphalt" />
            </li>
            {stops.map((stop, index) => {
              const previous = index ? stops[index - 1].distance_km : 0;
              return (
                <li
                  key={stop.slug}
                  style={{ marginLeft: 16 + (stop.distance_km - previous) * PIXELS_PER_KM }}
                >
                  <Link
                    href={`/cities/${stop.slug}`}
                    className="block rounded-t-[4.5rem] transition-transform hover:-translate-y-1 motion-reduce:transition-none"
                  >
                    <Stone
                      name={stop.name}
                      km={stop.distance_km}
                      note={`${stop.is_estimate ? "About " : ""}${duration(stop.travel_time_minutes)}`}
                      cap={stop.cap}
                    />
                  </Link>
                </li>
              );
            })}
          </ol>
          <div className="road h-12" />
        </div>
      </div>
      <p className="wrap flex flex-wrap gap-x-6 gap-y-1 pt-3 text-[0.9375rem]">
        <span className="flex items-center gap-2">
          <span className="size-4 rounded-t-full bg-ghat" /> Day trip, up to 60 km
        </span>
        <span className="flex items-center gap-2">
          <span className="size-4 rounded-t-full bg-signal" /> Weekend trip, up to 300 km
        </span>
      </p>
    </div>
  );
}
