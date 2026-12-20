import type { Metadata } from "next";
import Form from "next/form";
import { SelectField } from "@/components/fields";
import { RouteTable } from "@/components/route-table";
import { getData, readParams, tryData, type SearchParams } from "@/lib/api";
import type { CitySummary, Route } from "@/lib/types";

export const metadata: Metadata = { title: "Distances and travel times" };

const MODES = ["Car", "Bus", "Train", "Road"].map((mode) => ({ name: mode, slug: mode }));

export default async function RoutesPage({ searchParams }: { searchParams: SearchParams }) {
  const filters = await readParams(searchParams, ["from", "to", "mode"]);
  const cities = await getData<CitySummary[]>("/cities");
  // Start with one city instead of every pair in both directions.
  if (!filters.from && !filters.to && cities[0]) filters.from = cities[0].slug;
  const { data: routes, error } = await tryData<Route[]>("/routes", filters);

  return (
    <div className="wrap pt-10">
      <h1>Distances and travel times</h1>
      <Form
        key={JSON.stringify(filters)}
        action="/routes"
        className="my-8 grid items-end gap-4 rounded-lg bg-mist p-5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]"
      >
        <SelectField label="From" name="from" value={filters.from} options={cities} empty="Any city" />
        <SelectField label="To" name="to" value={filters.to} options={cities} empty="Any city" />
        <SelectField label="Mode" name="mode" value={filters.mode} options={MODES} empty="Any mode" />
        <button className="btn">Show distances</button>
      </Form>
      {routes?.length ? (
        <RouteTable routes={routes} />
      ) : (
        <p>
          {error ??
            (filters.from && filters.from === filters.to
              ? "Choose two different cities."
              : "We have no route for this choice. Try another mode.")}
        </p>
      )}
    </div>
  );
}
