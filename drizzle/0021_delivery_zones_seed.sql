INSERT INTO "delivery_zones" ("name", "slug", "fee", "sort_order")
SELECT c.name, c.slug, coalesce((SELECT "delivery_fee" FROM "store_settings" LIMIT 1), 2000), c.sort_order
FROM (VALUES
	('Abobo', 'abobo', 0),
	('Adjamé', 'adjame', 1),
	('Anyama', 'anyama', 2),
	('Attécoubé', 'attecoube', 3),
	('Bingerville', 'bingerville', 4),
	('Cocody', 'cocody', 5),
	('Koumassi', 'koumassi', 6),
	('Marcory', 'marcory', 7),
	('Plateau', 'plateau', 8),
	('Port-Bouët', 'port-bouet', 9),
	('Songon', 'songon', 10),
	('Treichville', 'treichville', 11),
	('Yopougon', 'yopougon', 12)
) AS c(name, slug, sort_order)
ON CONFLICT ("slug") DO NOTHING;
