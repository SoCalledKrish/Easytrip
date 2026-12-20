import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import { Photo } from "@/components/photo";
import { ReviewForm } from "@/components/review-form";
import { SaveButton } from "@/components/save-button";
import { getData } from "@/lib/api";
import { duration, moneyRange, plural } from "@/lib/format";
import type { PlaceDetail } from "@/lib/types";

type Props = { params: Promise<{ city: string; place: string }> };

const getPlace = cache((city: string, place: string) =>
  getData<PlaceDetail>(
    `/cities/${encodeURIComponent(city)}/destinations/${encodeURIComponent(place)}`,
  ),
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city, place } = await params;
  const details = await getPlace(city, place);
  return { title: `${details.name}, ${details.city}`, description: details.short_description };
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default async function PlacePage({ params }: Props) {
  const { city, place: slug } = await params;
  const place = await getPlace(city, slug);
  const photo = place.images[0];
  const mapUrl =
    place.google_maps_url ??
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place.name}, ${place.city}, Karnataka`)}`;

  return (
    <div className="wrap pt-8">
      <p>
        <Link href={`/cities/${place.city_slug}`} className="link">
          Back to {place.city}
        </Link>
      </p>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <h1>{place.name}</h1>
        <SaveButton id={place.id} name={place.name} />
      </div>
      <p className="mt-2 text-lg text-muted">
        {place.category} in {place.city}
        {place.rating !== null &&
          `, rated ${place.rating} of 5 from ${plural(place.review_count, "review")}`}
      </p>

      <div className="mt-6 grid gap-x-10 gap-y-8 lg:grid-cols-[1.7fr_1fr]">
        <div>
          <figure>
            <div className="relative aspect-[3/2] overflow-hidden rounded-lg">
              <Photo
                src={photo?.image_url ?? null}
                alt={photo?.caption ?? place.name}
                sizes="(min-width: 1024px) 48rem, 100vw"
                preload
              />
            </div>
            {photo?.credit && (
              <figcaption className="mt-1.5 text-sm text-muted">
                Photo:{" "}
                <a href={photo.source_url ?? undefined} className="underline">
                  {photo.credit}
                </a>
              </figcaption>
            )}
          </figure>
          <p className="mt-6 max-w-2xl text-lg">
            {place.full_description ?? place.short_description}
          </p>
          {place.tags.length > 0 && (
            <ul aria-label="Good for" className="mt-5 flex flex-wrap gap-2">
              {place.tags.map((tag) => (
                <li key={tag.slug}>
                  <Link
                    href={`/places?tag=${tag.slug}`}
                    className="block rounded-lg border border-line px-3 py-1 font-semibold hover:border-ink"
                  >
                    {tag.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <aside className="self-start rounded-lg bg-mist p-6">
          <dl className="grid gap-4">
            <div>
              <dt className="text-[0.9375rem] text-muted">Entry fee</dt>
              <dd className="font-sign text-xl font-bold">
                {moneyRange(place.entry_fee_min, place.entry_fee_max)}
              </dd>
            </div>
            <div>
              <dt className="text-[0.9375rem] text-muted">Time needed</dt>
              <dd className="font-sign text-xl font-bold">
                {duration(place.visit_duration_minutes)}
              </dd>
            </div>
            {place.facilities.length > 0 && (
              <div>
                <dt className="text-[0.9375rem] text-muted">Facilities</dt>
                <dd>{place.facilities.map((facility) => facility.name).join(", ")}</dd>
              </div>
            )}
          </dl>
          {place.operating_hours.length > 0 && (
            <table className="mt-5 w-full text-left tabular-nums">
              <caption className="pb-1 text-left text-[0.9375rem] text-muted">
                Usual opening hours
              </caption>
              <tbody>
                {place.operating_hours.map((hours) => (
                  <tr key={hours.day_of_week}>
                    <th scope="row" className="pr-4 font-normal">
                      {DAYS[hours.day_of_week]}
                    </th>
                    <td className="font-semibold">
                      {hours.is_closed ? "Closed" : `${hours.open_time} to ${hours.close_time}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
            <a href={mapUrl} className="link">
              Open in Google Maps
            </a>
            {place.official_website && (
              <a href={place.official_website} className="link">
                Official website
              </a>
            )}
          </p>
        </aside>
      </div>

      <section className="mt-14 grid gap-10 lg:grid-cols-[1.7fr_1fr]">
        <div>
          <h2 className="mb-4">Reviews</h2>
          {place.reviews.length ? (
            <ul className="divide-y divide-line border-y border-line">
              {place.reviews.map((review) => (
                <li key={review.id} className="py-4">
                  <p className="font-semibold">
                    {review.author}, {review.rating} of 5
                  </p>
                  {review.comment && (
                    <p className="whitespace-pre-line break-words">{review.comment}</p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p>No reviews yet. If you have been here, add the first one.</p>
          )}
        </div>
        <ReviewForm placeId={place.id} />
      </section>
    </div>
  );
}
