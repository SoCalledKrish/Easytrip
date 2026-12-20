INSERT INTO cities
(state_id, name, slug, latitude, longitude, best_time_to_visit, ideal_trip_days, description)
SELECT s.id, v.name, v.slug, v.lat, v.lon, v.best_time, v.days, v.description
FROM (VALUES
('Chikmagalur','chikmagalur',13.3161,75.7720,'September to March',3,'Coffee country in the Western Ghats, close to Karnataka''s highest peak.'),
('Hampi','hampi',15.3350,76.4600,'October to February',3,'Ruined capital of the Vijayanagara Empire, spread among granite boulders beside the Tungabhadra.'),
('Srirangapatna','srirangapatna',12.4216,76.6931,'October to March',1,'River island town that was the capital of Hyder Ali and Tipu Sultan.'),
('Nandi Hills','nandi-hills',13.3702,77.6835,'September to February',1,'Hill fort north of Bangalore, known for sunrise above the clouds.'),
('Karkala','karkala',13.2145,74.9980,'October to February',1,'Jain heritage town below the Western Ghats.'),
('Murudeshwar','murudeshwar',14.0943,74.4845,'October to February',2,'Seaside temple town with a towering Shiva statue and diving nearby.')
) AS v(name, slug, lat, lon, best_time, days, description)
JOIN states s ON s.slug = 'karnataka'
ON CONFLICT DO NOTHING;

-- Only replaces the short text from 003, never an edited description.
UPDATE cities SET description = v.description
FROM (VALUES
('bangalore','Capital city of Karnataka.','Karnataka''s capital: garden parks, royal palaces, a big food and craft beer scene, and an easy base for hill trips.'),
('mysore','Heritage city famous for Mysore Palace.','The old royal capital, known for its palace, silk, sandalwood and the ten-day Dasara festival.'),
('udupi','Temple town and beach destination.','Temple town that gave its name to a style of vegetarian cooking, with beaches and islands minutes away.'),
('coorg','Hill station known for coffee plantations.','Misty hill district of coffee estates, waterfalls and forest treks.'),
('mangalore','Port city known for beaches, temples and coastal cuisine.','Port city between rivers and the Arabian Sea, with quiet beaches, old temples and coastal seafood.')
) AS v(slug, original, description)
WHERE cities.slug = v.slug AND cities.description = v.original;
