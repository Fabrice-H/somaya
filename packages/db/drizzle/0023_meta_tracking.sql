ALTER TABLE "store_settings" ADD COLUMN "meta_pixel_id" varchar(32);--> statement-breakpoint
ALTER TABLE "store_settings" ADD COLUMN "meta_tracking_enabled" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "store_settings" ADD COLUMN "meta_test_event_code" varchar(50);--> statement-breakpoint
ALTER TABLE "store_settings" ADD COLUMN "meta_last_event_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "store_settings" ADD COLUMN "meta_last_event_error" text;
--> statement-breakpoint
UPDATE "store_settings" SET "meta_pixel_id" = '969385302475851', "meta_tracking_enabled" = true;
