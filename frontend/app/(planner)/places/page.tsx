import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { SelectField } from "@/components/fields";
import { PlaceGrid } from "@/components/place-card";
import { getData, readParams, type SearchParams } from "@/lib/api";
import { plural } from "@/lib/format";
import type { CitySummary, Option, Place } from "@/lib/types";

export const metadata: Metadata = { title: "Places to visit" };

const PAGE_SIZE = 24;

const FEES = [
  { name: "Free entry", slug: "0" },
  { name: "Entry from ₹50 or less", slug: "50" },
  { name: "Entry from ₹100 or less", slug: "100" },
  { name: "Entry from ₹500 or less", slug: "500" },
];

export default async function PlacesPage({ searchParams }: { searchParams: SearchParams }) {
  const { page: pageText, ...filters } = await readParams(searchParams, [
    "q",
    "city",
    "category",
    "tag",
    "fee",
    "page",
  ]);
  const { fee, ...rest } = filters;
  const page = Math.min(1000, Math.max(1, Number.parseInt(pageText) || 1));

  // Ask for one extra place to find out whether there is a next page.
  const [found, cities, options] = await Promise.all([
    getData<Place[]>("/destinations", {
      ...rest,
      q: filters.q.slice(0, 100),
      max_fee: FEES.some((option) => option.slug === fee) ? fee : "",
      limit: PAGE_SIZE + 1,
      offset: (page - 1) * PAGE_SIZE,
    }),
    getData<CitySummary[]>("/cities"),
    getData<{ categories: Option[]; tags: Option[] }>("/filters"),
  ]);
  const places = found.slice(0, PAGE_SIZE);
  const pageLink = (number: number) =>
    `/places?${new URLSearchParams({
      ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value)),
      page: String(number),
    })}`;

  return (
    <div className="wrap pt-10">
      <h1>Places to visit</h1>
      <Form
        key={JSON.stringify(filters)}
        action="/places"
        className="my-8 grid items-end gap-4 rounded-lg bg-mist p-5 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.2fr_auto]"
      >
        <label className="field">
          Search
          <input type="search" name="q" defaultValue={filters.q} maxLength={100} />
        </label>
        <SelectField label="City" name="city" value={filters.city} options={cities} empty="Any city" />
        <SelectField
          label="Category"
          name="category"
          value={filters.category}
          options={options.categories}
          empty="Any category"
        />
        <SelectField
          label="Good for"
          name="tag"
          value={filters.tag}
          options={options.tags}
          empty="Anything"
        />
        <SelectField label="Entry fee" name="fee" value={fee} options={FEES} empty="Any fee" />
        <button className="btn">Show places</button>
      </Form>

      {places.length ? (
        <>
          <p className="mb-5 text-muted">
            {page === 1 && found.length <= PAGE_SIZE
              ? `${plural(places.length, "place")} found`
              : `Page ${page}`}
          </p>
          <PlaceGrid places={places} />
        </>
      ) : (
        <p>
          No places match these filters.{" "}
          <Link href="/places" className="link">
            Clear filters
          </Link>
        </p>
      )}

      {(page > 1 || found.length > PAGE_SIZE) && (
        <nav aria-label="Pages" className="mt-10 flex gap-3">
          {page > 1 && (
            <Link href={pageLink(page - 1)} className="btn btn-quiet">
              Previous page
            </Link>
          )}
          {found.length > PAGE_SIZE && (
            <Link href={pageLink(page + 1)} className="btn btn-quiet">
              Next page
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
