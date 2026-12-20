INSERT INTO destination_tags (destination_id, tag_id)
SELECT d.id, t.id
FROM (VALUES
('mysore-palace','historical'),('mysore-palace','photography'),('mysore-palace','family-friendly'),
('lalbagh-botanical-garden','nature'),('lalbagh-botanical-garden','family-friendly'),('lalbagh-botanical-garden','photography'),
('cubbon-park','nature'),('cubbon-park','kids'),('cubbon-park','pet-friendly'),
('bangalore-palace','historical'),('bangalore-palace','photography'),
('tipu-sultans-summer-palace','historical'),
('visvesvaraya-industrial-technological-museum','kids'),('visvesvaraya-industrial-technological-museum','family-friendly'),
('bannerghatta-national-park','nature'),('bannerghatta-national-park','kids'),('bannerghatta-national-park','family-friendly'),
('chamundeshwari-temple','historical'),('chamundeshwari-temple','photography'),
('mysore-zoo','kids'),('mysore-zoo','family-friendly'),('mysore-zoo','nature'),
('brindavan-gardens','family-friendly'),('brindavan-gardens','romantic'),
('st-philomenas-cathedral','historical'),('st-philomenas-cathedral','photography'),
('udupi-sri-krishna-matha','historical'),('udupi-sri-krishna-matha','food'),
('malpe-beach','sunset'),('malpe-beach','family-friendly'),('malpe-beach','adventure'),
('st-marys-islands','nature'),('st-marys-islands','photography'),
('kaup-beach','sunset'),('kaup-beach','romantic'),('kaup-beach','photography'),
('abbey-falls','nature'),('abbey-falls','photography'),
('rajas-seat','sunset'),('rajas-seat','romantic'),('rajas-seat','family-friendly'),
('dubare-elephant-camp','nature'),('dubare-elephant-camp','kids'),
('namdroling-monastery','photography'),('namdroling-monastery','family-friendly'),
('talakaveri','nature'),
('tannirbhavi-beach','sunset'),('tannirbhavi-beach','family-friendly'),
('st-aloysius-chapel','historical'),
('pilikula-nisargadhama','nature'),('pilikula-nisargadhama','kids'),('pilikula-nisargadhama','family-friendly'),
('sultan-battery','historical'),('sultan-battery','sunset'),
('mullayanagiri','nature'),('mullayanagiri','adventure'),('mullayanagiri','sunset'),
('hebbe-falls','nature'),('hebbe-falls','adventure'),
('baba-budangiri','nature'),('baba-budangiri','adventure'),
('virupaksha-temple','historical'),('virupaksha-temple','photography'),
('vittala-temple','historical'),('vittala-temple','photography'),
('matanga-hill','adventure'),('matanga-hill','photography'),('matanga-hill','sunset'),
('ranganathaswamy-temple','historical'),
('daria-daulat-bagh','historical'),('daria-daulat-bagh','photography'),
('ranganathittu-bird-sanctuary','nature'),('ranganathittu-bird-sanctuary','photography'),('ranganathittu-bird-sanctuary','kids'),
('nandi-hills-viewpoint','nature'),('nandi-hills-viewpoint','photography'),('nandi-hills-viewpoint','romantic'),
('bhoga-nandeeshwara-temple','historical'),('bhoga-nandeeshwara-temple','photography'),
('gomateshwara-statue-karkala','historical'),
('murudeshwar-temple','sunset'),('murudeshwar-temple','family-friendly'),('murudeshwar-temple','photography'),
('netrani-island','adventure'),('netrani-island','nature')
) AS v(destination, tag)
JOIN destinations d ON d.slug = v.destination
JOIN tags t ON t.slug = v.tag
ON CONFLICT DO NOTHING;

-- Expected at these larger sites. Verify before publishing.
INSERT INTO destination_facilities (destination_id, facility_id)
SELECT d.id, f.id
FROM (VALUES
('mysore-palace'),('lalbagh-botanical-garden'),('bangalore-palace'),('visvesvaraya-industrial-technological-museum'),
('bannerghatta-national-park'),('chamundeshwari-temple'),('mysore-zoo'),('brindavan-gardens'),
('udupi-sri-krishna-matha'),('malpe-beach'),('abbey-falls'),('rajas-seat'),('namdroling-monastery'),
('pilikula-nisargadhama'),('vittala-temple'),('daria-daulat-bagh'),('ranganathittu-bird-sanctuary'),
('nandi-hills-viewpoint'),('murudeshwar-temple')
) AS v(destination)
JOIN destinations d ON d.slug = v.destination
JOIN facilities f ON f.slug IN ('parking', 'washroom')
ON CONFLICT DO NOTHING;

INSERT INTO destination_facilities (destination_id, facility_id)
SELECT d.id, f.id
FROM (VALUES
('mysore-palace','guide-available'),('vittala-temple','guide-available'),('bangalore-palace','guide-available'),
('mysore-zoo','drinking-water'),('mysore-zoo','food-court'),('bannerghatta-national-park','restaurant'),
('visvesvaraya-industrial-technological-museum','food-court'),('malpe-beach','restaurant'),('nandi-hills-viewpoint','restaurant')
) AS v(destination, facility)
JOIN destinations d ON d.slug = v.destination
JOIN facilities f ON f.slug = v.facility
ON CONFLICT DO NOTHING;

-- day_of_week: 0 = Sunday ... 6 = Saturday. closed_day NULL = open all week.
INSERT INTO operating_hours (destination_id, day_of_week, open_time, close_time, is_closed)
SELECT d.id, day,
       CASE WHEN day IS NOT DISTINCT FROM v.closed_day THEN NULL ELSE v.opens::time END,
       CASE WHEN day IS NOT DISTINCT FROM v.closed_day THEN NULL ELSE v.closes::time END,
       day IS NOT DISTINCT FROM v.closed_day
FROM (VALUES
('mysore-palace','10:00','17:30',NULL::int),
('lalbagh-botanical-garden','06:00','19:00',NULL),
('bangalore-palace','10:00','17:30',NULL),
('tipu-sultans-summer-palace','08:30','17:30',NULL),
('visvesvaraya-industrial-technological-museum','09:30','18:00',NULL),
('bannerghatta-national-park','09:30','17:00',2),
('mysore-zoo','08:30','17:30',2),
('vittala-temple','08:30','17:30',NULL),
('daria-daulat-bagh','09:00','17:00',5),
('ranganathittu-bird-sanctuary','09:00','18:00',NULL),
('abbey-falls','09:00','17:00',NULL),
('nandi-hills-viewpoint','06:00','18:00',NULL)
) AS v(destination, opens, closes, closed_day)
JOIN destinations d ON d.slug = v.destination
CROSS JOIN generate_series(0, 6) AS day
WHERE NOT EXISTS (SELECT 1 FROM operating_hours x WHERE x.destination_id = d.id);
