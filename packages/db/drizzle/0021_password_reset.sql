ALTER TABLE "customers" ADD COLUMN "password_reset_hash" varchar(255);--> statement-breakpoint
ALTER TABLE "customers" ADD COLUMN "password_reset_expires_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "customers" ADD COLUMN "password_reset_attempts" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "customers" ADD COLUMN "password_reset_requested_at" timestamp with time zone;
