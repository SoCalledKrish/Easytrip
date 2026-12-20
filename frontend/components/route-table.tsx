import Link from "next/link";
import { duration, kilometres, moneyRange } from "@/lib/format";
import type { Route } from "@/lib/types";

export function RouteTable({ routes }: { routes: Route[] }) {
  return (
    <>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">From</th>
              <th scope="col">To</th>
              <th scope="col">Mode</th>
              <th scope="col">Distance</th>
              <th scope="col">Time</th>
              <th scope="col">One-way cost</th>
            </tr>
          </thead>
          <tbody>
            {routes.map((route) => (
              <tr key={`${route.from_slug}-${route.to_slug}-${route.travel_mode}`}>
                <td>{route.from_name}</td>
                <td>
                  <Link href={`/cities/${route.to_slug}`} className="link">
                    {route.to_name}
                  </Link>
                </td>
                <td>{route.travel_mode}</td>
                <td className="whitespace-nowrap">
                  {route.is_estimate && "About "}
                  {kilometres(route.distance_km)}
                </td>
                <td className="whitespace-nowrap">{duration(route.travel_time_minutes)}</td>
                <td className="whitespace-nowrap">{moneyRange(route.cost_min, route.cost_max)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[0.9375rem] text-muted">
        Car costs are for the whole car. All other costs are for one person.
        {routes.some((route) => route.is_estimate) &&
          " Rows marked “About” are calculated from the straight-line distance."}
      </p>
    </>
  );
}
