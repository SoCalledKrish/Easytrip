import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import { Photo } from "@/components/photo";
import { PlaceGrid } from "@/components/place-card";
import { Road } from "@/components/road";
import { RouteTable } from "@/components/route-table";
import { getData } from "@/lib/api";
import { duration, money, moneyRange, plural } from "@/lib/format";
import type { City, DailyCost, Trips } from "@/lib/types";

type Props = { params: Promise<{ city: string }> };

const getCity = cache((slug: string) => getData<City>(`/cities/${encodeURIComponent(slug)}`));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const city = await getCity((await params).city);
  return { title: `${city.name} travel guide`, description: city.description };
}

const SECTIONS = [
  ["places", "Places"],
  ["trips", "Day and weekend trips"],
  ["distances", "Distances"],
  ["experiences", "Experiences"],
  ["stay", "Where to stay"],
  ["costs", "Daily costs"],
];

const COST_ROWS: [string, keyof DailyCost][] = [
  ["Room for two, per night", "stay_cost"],
  ["Food, per person", "food_cost"],
  ["Local transport, per person", "transport_cost"],
  ["Entry fees and activities, per person", "activity_cost"],
  ["Extras, per person", "miscellaneous_cost"],
];

export default async function CityPage({ params }: Props) {
  const { city: slug } = await params;
  const city = await getCity(slug);
  const trips = await getData<Trips>(`/cities/${city.slug}/trips`);

  const facts = [
    ["Best time to visit", city.best_time_to_visit],
    ["Ideal trip", city.ideal_trip_days && plural(city.ideal_trip_days, "day")],
    [
      "Daily budget per person",
      city.daily_min !== null && moneyRange(city.daily_min, city.daily_max),
    ],
    ["Places listed", String(city.place_count)],
    ["State", city.state],
  ].filter(([, value]) => value);

  return (
    <>
      <div className="wrap grid gap-8 pb-8 pt-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <div>
          <h1>{city.name}</h1>
          <p className="mt-3 max-w-xl text-lg">{city.description}</p>
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4">
            {facts.map(([label, value]) => (
              <div key={label as string}>
                <dt className="text-[0.9375rem] text-muted">{label}</dt>
                <dd className="font-sign text-lg font-bold leading-snug">{value}</dd>
              </div>
            ))}
          </dl>
          <Link href={`/plan?to=${city.slug}`} className="btn mt-6">
            Estimate a trip to {city.name}
          </Link>
        </div>
        <figure>
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
            <Photo
              src={city.image_url}
              alt={city.name}
              sizes="(min-width: 1024px) 42rem, 100vw"
              preload
            />
          </div>
          {city.image_credit && (
            <figcaption className="mt-1.5 text-sm text-muted">
              Photo:{" "}
              <a href={city.image_source_url ?? undefined} className="underline">
                {city.image_credit}
              </a>
            </figcaption>
          )}
        </figure>
      </div>

      <nav aria-label="On this page" className="sticky top-0 z-10 border-y border-line bg-panel">
        <ul className="wrap flex gap-6 overflow-x-auto">
          {SECTIONS.map(([id, label]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="block whitespace-nowrap py-3 font-semibold underline-offset-4 hover:underline"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <section id="places" className="wrap pt-12">
        <h2 className="mb-6">Places to visit</h2>
        <PlaceGrid places={city.destinations} />
      </section>

      <section id="trips" className="mt-16 bg-mist py-10">
        <div className="wrap mb-6">
          <h2>Day and weekend trips</h2>
          {!trips.day_trips.length && (
            <p className="mt-2">No listed city is within 60 km, so these are all weekend trips.</p>
          )}
        </div>
        <Road origin={city.name} trips={trips} />
        <ul className="wrap mt-8 grid gap-x-8 gap-y-5 md:grid-cols-2">
          {[...trips.day_trips, ...trips.weekend_trips].map((trip) => (
            <li key={trip.slug}>
              <h3 className="text-lg">
                <Link href={`/cities/${trip.slug}`} className="underline-offset-4 hover:underline">
                  {trip.name}
                </Link>
              </h3>
              <p>
                {trip.top_places.join(", ")}.{" "}
                <span className="text-muted">
                  {trip.travel_mode} {moneyRange(trip.cost_min, trip.cost_max)} one way
                  {trip.is_estimate && ", calculated"}.
                </span>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section id="distances" className="wrap pt-14">
        <h2 className="mb-6">Distances from {city.name}</h2>
        <RouteTable routes={city.routes} />
      </section>

      <section id="experiences" className="wrap pt-16">
        <h2 className="mb-4">Experiences</h2>
        <ul className="divide-y divide-line border-y border-line">
          {city.experiences.map((experience) => (
            <li key={experience.id} className="grid gap-x-8 py-4 sm:grid-cols-[1fr_15rem]">
              <div>
                <h3 className="text-lg">{experience.title}</h3>
                <p>{experience.description}</p>
              </div>
              <p className="sm:text-right">
                <span className="font-semibold">
                  {moneyRange(experience.price_min, experience.price_max)}
                </span>
                <span className="block text-[0.9375rem] text-muted">
                  {duration(experience.duration_minutes)}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section id="stay" className="wrap pt-16">
        <h2 className="mb-6">Where to stay</h2>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Area</th>
                <th scope="col">Budget</th>
                <th scope="col">Why stay here</th>
                <th scope="col">Good for</th>
              </tr>
            </thead>
            <tbody>
              {city.stay_areas.map((area) => (
                <tr key={area.id}>
                  <th scope="row" className="min-w-36">
                    {area.name}
                  </th>
                  <td>{area.budget_type}</td>
                  <td className="min-w-64">{area.description}</td>
                  <td className="min-w-40">
                    {[area.near_transport && "Public transport", area.family_friendly && "Families"]
                      .filter(Boolean)
                      .join(", ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="costs" className="wrap pt-16">
        <h2 className="mb-6">Daily costs</h2>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Expense</th>
                {city.cost_estimates.map((cost) => (
                  <th scope="col" key={cost.budget_type}>
                    {cost.budget_type}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COST_ROWS.map(([label, key]) => (
                <tr key={key}>
                  <th scope="row" className="min-w-44 font-normal">
                    {label}
                  </th>
                  {city.cost_estimates.map((cost) => (
                    <td key={cost.budget_type} className="font-semibold">
                      {cost[key] === null ? "Not known" : money(Number(cost[key]))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[0.9375rem] text-muted">
          Typical mid-range figures. Prices rise in peak season and on long weekends.
        </p>
      </section>
    </>
  );
}
