CREATE TABLE "profile" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"name" text NOT NULL,
	"role" text NOT NULL,
	"bio" text DEFAULT '' NOT NULL,
	"hero_text" text DEFAULT '' NOT NULL,
	"photo_url" text,
	"email" text NOT NULL,
	"whatsapp_number" text,
	"social_links" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"cv_url" text,
	"accent_colour" text DEFAULT '#8B7CFF' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "profile_single_row" CHECK ("profile"."id" = 1)
);
