import Link from "next/link";
import { duration, moneyRange } from "@/lib/format";
import type { Place } from "@/lib/types";
import { Photo } from "./photo";
import { SaveButton } from "./save-button";

export function PlaceGrid({ places }: { places: Place[] }) {
  return (
    <ul className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
      {places.map((place) => (
        <li key={place.id} className="relative">
          <Link href={`/cities/${place.city_slug}/${place.slug}`} className="group block">
            <div className="relative aspect-[3/2] overflow-hidden rounded-lg">
              <Photo
                src={place.image_url}
                alt={place.name}
                sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw"
              />
            </div>
            <h3 className="mt-3 text-xl underline-offset-4 group-hover:underline">{place.name}</h3>
            <p className="text-[0.9375rem] text-muted">
              {place.category} in {place.city}
              {place.rating !== null && `, rated ${place.rating} of 5`}
            </p>
            <p className="mt-1">{place.short_description}</p>
            <dl className="mt-2 flex flex-wrap gap-x-6 text-[0.9375rem]">
              <div className="flex gap-1.5">
                <dt className="text-muted">Entry</dt>
                <dd className="font-semibold">
                  {moneyRange(place.entry_fee_min, place.entry_fee_max)}
                </dd>
              </div>
              <div className="flex gap-1.5">
                <dt className="text-muted">Time needed</dt>
                <dd className="font-semibold">{duration(place.visit_duration_minutes)}</dd>
              </div>
            </dl>
          </Link>
          <div className="absolute right-3 top-3">
            <SaveButton id={place.id} name={place.name} />
          </div>
        </li>
      ))}
    </ul>
  );
}
