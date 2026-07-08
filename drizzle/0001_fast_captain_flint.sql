CREATE TABLE "repositories" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"repo_id" integer NOT NULL,
	"name" text NOT NULL,
	"fullname" text NOT NULL,
	"private" integer NOT NULL,
	"htmlurl" text NOT NULL,
	"description" text NOT NULL,
	"updated_at" timestamp NOT NULL,
	"owner" text NOT NULL,
	CONSTRAINT "repositories_repo_id_unique" UNIQUE("repo_id")
);
--> statement-breakpoint
ALTER TABLE "repositories" ADD CONSTRAINT "repositories_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;