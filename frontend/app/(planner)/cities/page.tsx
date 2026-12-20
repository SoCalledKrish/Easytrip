import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { CityGrid } from "@/components/city-grid";
import { getData, readParams, type SearchParams } from "@/lib/api";
import type { CitySummary } from "@/lib/types";

export const metadata: Metadata = { title: "Cities" };

export default async function CitiesPage({ searchParams }: { searchParams: SearchParams }) {
  const { q } = await readParams(searchParams, ["q"]);
  const cities = await getData<CitySummary[]>("/cities", { q: q.slice(0, 100) });

  return (
    <div className="wrap pt-10">
      <h1>Cities</h1>
      <Form key={q} action="/cities" className="my-8 flex max-w-lg items-end gap-3">
        <label className="field flex-1">
          City or state
          <input type="search" name="q" defaultValue={q} maxLength={100} />
        </label>
        <button className="btn">Search</button>
      </Form>
      {cities.length ? (
        <CityGrid cities={cities} />
      ) : (
        <p>
          No city matches “{q}”.{" "}
          <Link href="/cities" className="link">
            Show all cities
          </Link>
        </p>
      )}
    </div>
  );
}
