-- Prices are approximate planning ranges. Verify before publishing.
-- Experiences, stay areas and costs are added only to cities that have none yet.
INSERT INTO experiences
(city_id, title, slug, description, duration_minutes, price_min, price_max)
SELECT c.id, v.title, v.slug, v.description, v.mins, v.pmin, v.pmax
FROM (VALUES
('bangalore','Old Bangalore Food Walk','old-bangalore-food-walk','Dosas, filter coffee and sweets around Basavanagudi and VV Puram.',180,500,1500),
('bangalore','Pete Market Heritage Walk','pete-market-heritage-walk','Flower market, old lanes and fort remains in the original walled town.',150,300,1000),
('bangalore','Craft Brewery Evening','craft-brewery-evening','Try a few of the city''s microbreweries around Indiranagar.',180,1000,2500),
('mysore','Palace Illumination Evening','palace-illumination-evening','See the palace lit by thousands of bulbs, usually on Sundays and public holidays.',60,0,100),
('mysore','Silk and Sandalwood Trail','silk-and-sandalwood-trail','Visit craft workshops and Devaraja Market.',180,200,800),
('mysore','Ashtanga Yoga Class','ashtanga-yoga-class','Drop-in class in a city known worldwide for yoga teaching.',90,300,1000),
('udupi','Temple Kitchen and Udupi Food Trail','udupi-food-trail','Taste classic masala dosa and temple-town vegetarian meals.',150,200,600),
('udupi','Surfing Lesson at Mulki','surfing-lesson-mulki','Beginner surf lesson on the coast between Udupi and Mangalore.',120,1500,3000),
('coorg','Coffee Estate Walk','coffee-estate-walk','Walk through a working plantation from berry to cup.',120,200,700),
('coorg','Tadiandamol Trek','tadiandamol-trek','Full-day trek to Coorg''s highest peak. Check forest department permission first.',360,200,1500),
('coorg','River Rafting at Barapole','river-rafting-barapole','Monsoon white-water rafting, season roughly June to September.',180,1000,2000),
('chikmagalur','Coffee Tasting and Museum','coffee-tasting-and-museum','Learn how coffee is graded and tasted in its Indian birthplace.',90,50,500),
('chikmagalur','Z Point Trek, Kemmangundi','z-point-trek','Short, steep ridge trek with wide valley views.',180,0,500),
('hampi','Coracle Ride on the Tungabhadra','coracle-ride-tungabhadra','Cross the river in a round woven boat among the boulders.',60,200,800),
('hampi','Cycle Tour of the Ruins','cycle-tour-of-the-ruins','Cover the Royal Centre and riverside temples by bicycle.',240,200,1200),
('hampi','Bouldering Session','bouldering-session','Guided climbing on Hampi''s granite, best in cool months.',180,500,1500),
('srirangapatna','Island History Loop','island-history-loop','Cycle between the fort, Gumbaz and the river confluence.',180,150,600),
('nandi-hills','Sunrise Cycling Climb','sunrise-cycling-climb','The classic Bangalore cyclist''s climb, best on a weekday.',180,0,1000),
('karkala','Jain Heritage Walk','jain-heritage-walk','Gomateshwara statue, Chaturmukha Basadi and nearby temples.',150,0,500),
('murudeshwar','Discover Scuba Dive','discover-scuba-dive','Beginner dive with an instructor near Netrani, October to May.',300,4000,7000)
) AS v(city, title, slug, description, mins, pmin, pmax)
JOIN cities c ON c.slug = v.city
WHERE NOT EXISTS (SELECT 1 FROM experiences x WHERE x.city_id = c.id);

INSERT INTO stay_areas
(city_id, name, slug, budget_type, description, near_transport, family_friendly)
SELECT c.id, v.name, v.slug, v.tier, v.description, v.transport, v.family
FROM (VALUES
('bangalore','Majestic and Gandhinagar','majestic','Budget','Next to the main bus and railway stations. Busy, but best for early departures.',TRUE,FALSE),
('bangalore','Indiranagar','indiranagar','Standard','Restaurants, cafes and metro access in one walkable neighbourhood.',TRUE,TRUE),
('bangalore','MG Road and UB City','mg-road','Luxury','Central, close to Cubbon Park, with many upmarket hotels.',TRUE,TRUE),
('mysore','Near the Railway Station','mysore-station','Budget','Simple hotels within reach of buses, trains and the palace.',TRUE,TRUE),
('mysore','Gokulam','gokulam','Standard','Quiet, leafy area with cafes and yoga schools.',FALSE,TRUE),
('mysore','Nazarbad and Lalitha Mahal Road','nazarbad','Luxury','Heritage and large hotels between the palace and Chamundi Hill.',FALSE,TRUE),
('udupi','Car Street','car-street','Budget','Guest houses beside the Krishna temple.',TRUE,TRUE),
('udupi','Manipal','manipal','Standard','University town with many cafes and modern hotels.',TRUE,TRUE),
('udupi','Malpe and Kemmannu','malpe','Luxury','Beach and backwater resorts.',FALSE,TRUE),
('coorg','Madikeri Town','madikeri','Budget','Close to the bus stand, Raja''s Seat and the fort.',TRUE,TRUE),
('coorg','Kushalnagar','kushalnagar','Standard','Flatter and closer to Namdroling and Dubare.',TRUE,TRUE),
('coorg','Siddapur and Virajpet Estates','siddapur','Luxury','Plantation stays and resorts among coffee estates. You will need a car.',FALSE,TRUE),
('chikmagalur','Chikmagalur Town','chikmagalur-town','Budget','Buses, food and taxis for the hill circuit.',TRUE,TRUE),
('chikmagalur','Mullayanagiri Road Homestays','mullayanagiri-road','Standard','Estate homestays on the way to the peaks.',FALSE,TRUE),
('chikmagalur','Coffee Estate Resorts','coffee-estate-resorts','Luxury','Secluded plantation resorts outside town.',FALSE,TRUE),
('hampi','Hampi Bazaar and Janata Plot','hampi-bazaar','Budget','Simple guest houses within walking distance of Virupaksha Temple.',TRUE,TRUE),
('hampi','Hospet','hospet','Standard','Railhead town about 13 km away, with regular hotels.',TRUE,TRUE),
('hampi','Kamalapura','kamalapura','Luxury','Higher-end hotels near the Royal Centre ruins.',FALSE,TRUE),
('srirangapatna','Fort Area','srirangapatna-fort','Budget','Basic lodges near the temple and railway station.',TRUE,TRUE),
('srirangapatna','Riverside Resorts','srirangapatna-riverside','Standard','Family resorts beside the Kaveri.',FALSE,TRUE),
('nandi-hills','Chikkaballapur','chikkaballapur','Budget','Town lodges at the foot of the hills.',TRUE,TRUE),
('nandi-hills','Devanahalli','devanahalli','Luxury','Airport-side hotels and resorts, about 40 minutes away.',FALSE,TRUE),
('karkala','Karkala Town','karkala-town','Budget','Basic lodges near the bus stand. Many visitors stay in Udupi.',TRUE,TRUE),
('murudeshwar','Temple Road','murudeshwar-temple-road','Budget','Lodges close to the beach and temple.',TRUE,TRUE),
('murudeshwar','Beachfront','murudeshwar-beachfront','Standard','Sea-facing hotels with statue views.',FALSE,TRUE)
) AS v(city, name, slug, tier, description, transport, family)
JOIN cities c ON c.slug = v.city
WHERE NOT EXISTS (SELECT 1 FROM stay_areas x WHERE x.city_id = c.id);

-- stay_cost: one double room per night. All other costs: per person per day.
INSERT INTO cost_estimates
(city_id, budget_type, stay_cost, food_cost, transport_cost, activity_cost, miscellaneous_cost)
SELECT c.id, v.tier, v.stay, v.food, v.transport, v.activity, v.misc
FROM (VALUES
('bangalore','Budget',1500,600,300,300,200),('bangalore','Standard',3500,1400,700,800,500),('bangalore','Luxury',9000,3500,1800,2000,1200),
('mysore','Budget',1200,500,300,300,200),('mysore','Standard',2800,1000,600,700,400),('mysore','Luxury',8000,2500,1500,1500,1000),
('udupi','Budget',1000,400,250,200,200),('udupi','Standard',2500,900,500,700,400),('udupi','Luxury',6000,2000,1200,1500,800),
('coorg','Budget',1500,600,600,300,200),('coorg','Standard',3500,1200,1200,700,400),('coorg','Luxury',12000,3000,2200,1800,1000),
('chikmagalur','Budget',1500,500,600,300,200),('chikmagalur','Standard',3500,1100,1200,700,400),('chikmagalur','Luxury',11000,2800,2200,1500,1000),
('hampi','Budget',1000,500,300,300,200),('hampi','Standard',2800,1000,700,700,400),('hampi','Luxury',10000,2800,1800,1500,1000),
('srirangapatna','Budget',1000,400,250,200,150),('srirangapatna','Standard',2500,900,500,600,300),
('nandi-hills','Budget',1300,500,400,150,150),('nandi-hills','Luxury',8000,2500,1500,1000,800),
('karkala','Budget',900,400,250,100,150),
('murudeshwar','Budget',1200,500,250,300,200),('murudeshwar','Standard',2800,1000,500,1500,400)
) AS v(city, tier, stay, food, transport, activity, misc)
JOIN cities c ON c.slug = v.city
WHERE NOT EXISTS (SELECT 1 FROM cost_estimates x WHERE x.city_id = c.id);

-- cost_min / cost_max: Car = whole vehicle one way. Bus, Train = one person one way.
-- Routes are stored once and treated as two-way by the API.
INSERT INTO travel_routes
(source_city_id, destination_city_id, travel_mode, distance_km, travel_time_minutes, cost_min, cost_max)
SELECT a.id, b.id, v.mode, v.km, v.mins, v.cmin, v.cmax
FROM (VALUES
('mangalore','udupi','Bus',58,90,80,200),('mangalore','udupi','Train',70,80,50,400),
('mangalore','mysore','Bus',255,420,400,900),
('mangalore','bangalore','Car',350,450,4500,7000),('mangalore','bangalore','Train',410,600,300,1500),
('mangalore','karkala','Car',52,75,700,1100),('mangalore','karkala','Bus',52,90,60,120),
('mangalore','coorg','Car',138,210,1900,2800),('mangalore','coorg','Bus',138,240,200,400),
('mangalore','chikmagalur','Car',150,225,2000,3000),('mangalore','chikmagalur','Bus',150,270,220,450),
('mangalore','murudeshwar','Car',155,180,2000,3100),('mangalore','murudeshwar','Train',165,180,70,500),
('udupi','karkala','Car',38,55,500,800),('udupi','karkala','Bus',38,70,45,90),
('udupi','murudeshwar','Car',102,120,1400,2000),('udupi','murudeshwar','Train',100,105,60,450),
('udupi','chikmagalur','Car',160,255,2200,3200),
('udupi','bangalore','Car',405,510,5200,8000),('udupi','bangalore','Bus',405,600,700,1500),
('bangalore','mysore','Car',145,150,2000,3000),('bangalore','mysore','Bus',145,210,200,600),('bangalore','mysore','Train',139,150,80,800),
('bangalore','srirangapatna','Car',127,130,1700,2600),('bangalore','srirangapatna','Train',125,135,70,600),
('bangalore','nandi-hills','Car',60,90,800,1300),('bangalore','nandi-hills','Bus',60,120,80,150),
('bangalore','coorg','Car',250,330,3300,5000),('bangalore','coorg','Bus',250,390,400,1000),
('bangalore','chikmagalur','Car',245,300,3200,4900),('bangalore','chikmagalur','Bus',245,360,350,900),
('bangalore','hampi','Car',345,390,4500,6900),('bangalore','hampi','Bus',345,480,600,1500),
('mysore','srirangapatna','Car',18,30,300,500),('mysore','srirangapatna','Bus',18,40,25,50),('mysore','srirangapatna','Train',15,20,30,100),
('mysore','coorg','Car',118,165,1600,2400),('mysore','coorg','Bus',118,200,150,350),
('mysore','chikmagalur','Car',175,240,2300,3500),
('coorg','srirangapatna','Car',115,165,1500,2300),
('coorg','chikmagalur','Car',145,225,1900,2900),
('chikmagalur','hampi','Car',300,390,3900,6000)
) AS v(origin, target, mode, km, mins, cmin, cmax)
JOIN cities a ON a.slug = v.origin
JOIN cities b ON b.slug = v.target
WHERE NOT EXISTS (
    SELECT 1 FROM travel_routes x
    WHERE x.travel_mode = v.mode
      AND ((x.source_city_id = a.id AND x.destination_city_id = b.id)
        OR (x.source_city_id = b.id AND x.destination_city_id = a.id))
);
