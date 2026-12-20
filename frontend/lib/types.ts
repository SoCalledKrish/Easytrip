export type CitySummary = {
  id: string;
  name: string;
  slug: string;
  state: string;
  best_time_to_visit: string | null;
  ideal_trip_days: number | null;
  description: string | null;
  image_url: string | null;
  image_credit: string | null;
  image_source_url: string | null;
  place_count: number;
  daily_min: number | null;
  daily_max: number | null;
};

export type Place = {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  entry_fee_min: number | null;
  entry_fee_max: number | null;
  visit_duration_minutes: number | null;
  latitude: number | null;
  longitude: number | null;
  city: string;
  city_slug: string;
  category: string;
  category_slug: string;
  image_url: string | null;
  image_credit: string | null;
  rating: number | null;
  review_count: number;
};

export type Route = {
  from_name: string;
  from_slug: string;
  to_name: string;
  to_slug: string;
  travel_mode: string;
  distance_km: number;
  travel_time_minutes: number;
  cost_min: number | null;
  cost_max: number | null;
  is_estimate: boolean;
};

export type Experience = {
  id: string;
  title: string;
  description: string | null;
  duration_minutes: number | null;
  price_min: number | null;
  price_max: number | null;
};

export type StayArea = {
  id: string;
  name: string;
  budget_type: string;
  description: string | null;
  near_transport: boolean;
  family_friendly: boolean;
};

export type DailyCost = {
  budget_type: string;
  stay_cost: number | null;
  food_cost: number | null;
  transport_cost: number | null;
  activity_cost: number | null;
  miscellaneous_cost: number | null;
};

export type City = CitySummary & {
  destinations: Place[];
  experiences: Experience[];
  stay_areas: StayArea[];
  cost_estimates: DailyCost[];
  routes: Route[];
};

export type Trip = {
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  image_credit: string | null;
  top_places: string[];
  travel_mode: string;
  distance_km: number;
  travel_time_minutes: number;
  cost_min: number | null;
  cost_max: number | null;
  is_estimate: boolean;
};

export type Trips = { day_trips: Trip[]; weekend_trips: Trip[] };

export type Option = { name: string; slug: string };

export type PlaceDetail = Place & {
  full_description: string | null;
  google_maps_url: string | null;
  official_website: string | null;
  images: { image_url: string; caption: string | null; credit: string | null; source_url: string | null }[];
  tags: Option[];
  facilities: Option[];
  operating_hours: {
    day_of_week: number;
    open_time: string | null;
    close_time: string | null;
    is_closed: boolean;
  }[];
  reviews: { id: string; rating: number; comment: string | null; updated_at: string; author: string }[];
};

export type Range = { min: number; max: number };

export type Estimate = {
  city: string;
  city_slug: string;
  origin: string | null;
  days: number;
  nights: number;
  travellers: number;
  budget: string;
  route: Route | null;
  available_modes: string[];
  items: (Range & { label: string })[];
  total: Range;
  per_person: Range;
};

export type MyReview = {
  id: string;
  destination_id: string;
  rating: number;
  comment: string | null;
  destination: string;
  destination_slug: string;
  city: string;
  city_slug: string;
};

export type User = { id: string; name: string; email: string };
