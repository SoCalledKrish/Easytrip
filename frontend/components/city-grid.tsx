import Link from "next/link";
import { money, plural } from "@/lib/format";
import type { CitySummary } from "@/lib/types";
import { Photo } from "./photo";

export function CityGrid({ cities }: { cities: CitySummary[] }) {
  return (
    <ul className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
      {cities.map((city) => (
        <li key={city.id}>
          <Link href={`/cities/${city.slug}`} className="group block">
            <div className="relative aspect-[3/2] overflow-hidden rounded-lg">
              <Photo
                src={city.image_url}
                alt={city.name}
                sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw"
              />
            </div>
            <h3 className="mt-3 text-xl underline-offset-4 group-hover:underline">{city.name}</h3>
            <p className="text-[0.9375rem] text-muted">
              {plural(city.place_count, "place")}
              {city.ideal_trip_days !== null && `, best over ${plural(city.ideal_trip_days, "day")}`}
              {city.daily_min !== null && `, from ${money(city.daily_min)} a day`}
            </p>
            <p className="mt-1">{city.description}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
