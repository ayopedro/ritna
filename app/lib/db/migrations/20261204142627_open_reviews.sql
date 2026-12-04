ALTER TABLE "feedback_tokens" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "feedback_tokens" CASCADE;--> statement-breakpoint
ALTER TABLE "feedback" DROP CONSTRAINT "feedback_customer_id_unique";--> statement-breakpoint
ALTER TABLE "feedback" DROP CONSTRAINT "feedback_customer_id_customers_id_fk";
--> statement-breakpoint
ALTER TABLE "feedback" ALTER COLUMN "customer_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "feedback" ADD COLUMN "email" varchar(255);--> statement-breakpoint
-- Existing reviews all came from buyers: keep their email for the admin view.
UPDATE "feedback" SET "email" = "customers"."email" FROM "customers" WHERE "feedback"."customer_id" = "customers"."id";--> statement-breakpoint
ALTER TABLE "feedback" ADD CONSTRAINT "feedback_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "feedback_customer_id_idx" ON "feedback" USING btree ("customer_id");--> statement-breakpoint
CREATE INDEX "feedback_email_created_at_idx" ON "feedback" USING btree ("email","created_at");