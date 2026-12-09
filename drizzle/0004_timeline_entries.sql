CREATE TYPE "public"."timeline_kind" AS ENUM('experience', 'education');--> statement-breakpoint
CREATE TABLE "timeline_entry" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "timeline_entry_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"kind" timeline_kind NOT NULL,
	"title" text NOT NULL,
	"organisation" text NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date,
	"description" text DEFAULT '' NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "timeline_entry_ends_after_start" CHECK ("timeline_entry"."end_date" is null or "timeline_entry"."end_date" >= "timeline_entry"."start_date")
);
