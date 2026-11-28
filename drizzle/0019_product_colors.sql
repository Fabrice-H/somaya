CREATE TABLE "product_colors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(100) NOT NULL,
	"slug" varchar(100) NOT NULL,
	"hex" varchar(7) NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "product_colors_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "color_id" uuid;--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "color_group_id" uuid;--> statement-breakpoint
CREATE INDEX "idx_product_colors_position" ON "product_colors" USING btree ("position");--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_color_id_product_colors_id_fk" FOREIGN KEY ("color_id") REFERENCES "public"."product_colors"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_products_color_group" ON "products" USING btree ("color_group_id");--> statement-breakpoint
INSERT INTO "product_colors" ("name", "slug", "hex", "position") VALUES
	('Orange', 'orange', '#E07B39', 0),
	('Rouge', 'rouge', '#C0392B', 1),
	('Violet', 'violet', '#7D3C98', 2),
	('Bleu', 'bleu', '#2E5AAC', 3),
	('Noir', 'noir', '#111111', 4),
	('Blanc', 'blanc', '#FFFFFF', 5),
	('Crème', 'creme', '#F3E9D2', 6),
	('Camel', 'camel', '#C19A6B', 7),
	('Vert', 'vert', '#3E7C4F', 8),
	('Or', 'or', '#D4AF37', 9),
	('Gris', 'gris', '#8A8A8A', 10)
ON CONFLICT ("slug") DO NOTHING;
--> statement-breakpoint
UPDATE "products" p SET "color_id" = c."id"
FROM "product_colors" c
WHERE p."color_id" IS NULL
	AND jsonb_array_length(coalesce(p."colors", '[]'::jsonb)) = 1
	AND p."colors"->>0 = c."slug";
