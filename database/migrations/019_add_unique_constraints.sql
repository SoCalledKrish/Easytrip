-- One review per user per destination, one estimate per city and budget tier,
-- one set of hours per destination and weekday, one route per pair and mode.
ALTER TABLE reviews
    ADD CONSTRAINT uq_reviews_user_destination UNIQUE (user_id, destination_id);

ALTER TABLE cost_estimates
    ADD CONSTRAINT uq_cost_estimates_city_budget UNIQUE (city_id, budget_type);

ALTER TABLE operating_hours
    ADD CONSTRAINT uq_operating_hours_destination_day UNIQUE (destination_id, day_of_week);

ALTER TABLE travel_routes
    ADD CONSTRAINT uq_travel_routes_pair_mode UNIQUE (source_city_id, destination_city_id, travel_mode);
