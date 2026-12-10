-- CreateEnum
CREATE TYPE "ServiceCategory" AS ENUM ('STRATEGY', 'DIGITAL', 'DATA_AI');

-- AlterTable
ALTER TABLE "services" ADD COLUMN     "category" "ServiceCategory" NOT NULL DEFAULT 'STRATEGY';

-- Catégories des services existants
UPDATE "services" SET "category" = 'STRATEGY' WHERE "slug" IN ('audit-numerique', 'conseil-strategique', 'formation');
UPDATE "services" SET "category" = 'DIGITAL' WHERE "slug" IN ('referencement-presence-digitale', 'integration-numerique');
UPDATE "services" SET "category" = 'DATA_AI' WHERE "slug" IN ('integration-ia', 'big-data-business-intelligence');
