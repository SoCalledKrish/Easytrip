"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { callApi } from "@/lib/client-api";
import type { MyReview, Place } from "@/lib/types";
import { PlaceGrid } from "./place-card";
import { useSession } from "./session";

export function MyTrips() {
  const { user, favorites } = useSession();
  const [places, setPlaces] = useState<Place[]>();
  const [reviews, setReviews] = useState<MyReview[]>([]);
  const [error, setError] = useState("");
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    Promise.all([callApi<Place[]>("/me/favorites"), callApi<MyReview[]>("/me/reviews")])
      .then(([savedPlaces, myReviews]) => {
        setPlaces(savedPlaces);
        setReviews(myReviews);
      })
      .catch((problem: Error) => setError(problem.message));
  }, [userId]);

  async function removeReview(review: MyReview) {
    setError("");
    try {
      await callApi(`/destinations/${review.destination_id}/review`, "DELETE");
      setReviews((current) => current.filter((other) => other.id !== review.id));
    } catch (problem) {
      setError((problem as Error).message);
    }
  }

  if (user === null) {
    return (
      <p className="mt-4">
        <Link href="/login?next=/my-trips" className="link">
          Log in
        </Link>{" "}
        to see your saved places and reviews.
      </p>
    );
  }
  if (!places) return <p className="mt-4">{error || "Loading your trips…"}</p>;

  const saved = places.filter((place) => favorites.includes(place.id));

  return (
    <>
      {error && (
        <p role="alert" className="mt-4 font-semibold text-laterite">
          {error}
        </p>
      )}
      <section className="mt-8">
        <h2 className="mb-5">Saved places</h2>
        {saved.length ? (
          <PlaceGrid places={saved} />
        ) : (
          <p>
            Nothing saved yet.{" "}
            <Link href="/places" className="link">
              Find places to visit
            </Link>
          </p>
        )}
      </section>
      <section className="mt-14">
        <h2 className="mb-4">Your reviews</h2>
        {reviews.length ? (
          <ul className="divide-y divide-line border-y border-line">
            {reviews.map((review) => (
              <li key={review.id} className="flex items-start justify-between gap-6 py-4">
                <div className="min-w-0">
                  <Link
                    href={`/cities/${review.city_slug}/${review.destination_slug}`}
                    className="link"
                  >
                    {review.destination}, {review.city}
                  </Link>
                  <p>{review.rating} of 5</p>
                  {review.comment && (
                    <p className="whitespace-pre-line break-words">{review.comment}</p>
                  )}
                </div>
                <button
                  type="button"
                  className="btn btn-quiet"
                  aria-label={`Delete your review of ${review.destination}`}
                  onClick={() => removeReview(review)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p>You have not reviewed any places yet.</p>
        )}
      </section>
    </>
  );
}
