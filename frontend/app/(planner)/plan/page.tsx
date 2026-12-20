import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { SelectField } from "@/components/fields";
import { getData, readParams, tryData, type SearchParams } from "@/lib/api";
import { duration, kilometres, moneyRange, plural } from "@/lib/format";
import type { CitySummary, Estimate } from "@/lib/types";

export const metadata: Metadata = { title: "Trip cost estimate" };

const toOptions = (names: string[]) => names.map((name) => ({ name, slug: name }));

export default async function PlanPage({ searchParams }: { searchParams: SearchParams }) {
  const given = await readParams(searchParams, [
    "from",
    "to",
    "days",
    "travellers",
    "budget",
    "mode",
  ]);
  const cities = await getData<CitySummary[]>("/cities");
  const target = cities.find((city) => city.slug === given.to);
  const values = {
    ...given,
    days: given.days || String(target?.ideal_trip_days ?? 2),
    travellers: given.travellers || "2",
    budget: given.budget || "Standard",
  };
  const result = given.to ? await tryData<Estimate>("/estimate", values) : null;
  const estimate = result?.data;

  return (
    <div className="wrap pt-10">
      <h1>What will the trip cost?</h1>
      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[22rem_1fr]">
        <Form
          key={JSON.stringify(values)}
          action="/plan"
          className="grid gap-4 rounded-lg bg-mist p-5"
        >
          <SelectField
            label="Going to"
            name="to"
            value={target?.slug ?? cities[0]?.slug ?? ""}
            options={cities}
          />
          <SelectField
            label="Starting from"
            name="from"
            value={values.from}
            options={cities}
            empty="Leave out travel"
          />
          <div className="grid grid-cols-2 gap-4">
            <label className="field">
              Days
              <input
                type="number"
                name="days"
                min={1}
                max={30}
                required
                defaultValue={values.days}
              />
            </label>
            <label className="field">
              Travellers
              <input
                type="number"
                name="travellers"
                min={1}
                max={20}
                required
                defaultValue={values.travellers}
              />
            </label>
          </div>
          <SelectField
            label="Budget"
            name="budget"
            value={values.budget}
            options={toOptions(["Budget", "Standard", "Premium", "Luxury"])}
          />
          <SelectField
            label="Travel by"
            name="mode"
            value={values.mode}
            options={toOptions(["Car", "Bus", "Train", "Road"])}
            empty="Cheapest"
          />
          <button className="btn">Estimate cost</button>
        </Form>

        <div aria-live="polite">
          {!result && (
            <p className="max-w-lg text-lg">
              Choose where you are going to get a cost range for your whole group, covering travel,
              stay, food, local transport and activities.
            </p>
          )}
          {result?.error && <p className="text-lg font-semibold text-laterite">{result.error}</p>}
          {estimate && (
            <>
              <h2>
                {plural(estimate.days, "day")} in {estimate.city} for{" "}
                {plural(estimate.travellers, "person").replace("persons", "people")}
              </h2>
              <p className="mt-4 font-sign text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl">
                {moneyRange(estimate.total.min, estimate.total.max)}
              </p>
              <p className="mt-2 text-lg text-muted">
                {moneyRange(estimate.per_person.min, estimate.per_person.max)} per person
              </p>
              <div className="table-scroll mt-6">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Expense</th>
                      <th scope="col">Estimate for the group</th>
                    </tr>
                  </thead>
                  <tbody>
                    {estimate.items.map((item) => (
                      <tr key={item.label}>
                        <th scope="row" className="font-normal">
                          {item.label}
                          {item.label === "Stay" && `, ${plural(estimate.nights, "night")}`}
                        </th>
                        <td className="font-semibold">{moneyRange(item.min, item.max, "₹0")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {estimate.route && (
                <p className="mt-4">
                  Travel is by {estimate.route.travel_mode.toLowerCase()} from {estimate.origin}:{" "}
                  {kilometres(estimate.route.distance_km)} and{" "}
                  {duration(estimate.route.travel_time_minutes)} each way
                  {estimate.route.is_estimate && ", calculated from the straight-line distance"}.
                  {given.mode &&
                    given.mode !== estimate.route.travel_mode &&
                    ` We have no ${given.mode.toLowerCase()} route for this trip, so this uses the cheapest option.`}
                </p>
              )}
              <p className="mt-4 text-[0.9375rem] text-muted">
                Assumes two people to a room and up to four to a car. Prices change with season and
                demand.
              </p>
              <p className="mt-4">
                <Link href={`/cities/${estimate.city_slug}#stay`} className="link">
                  See where to stay in {estimate.city}
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
