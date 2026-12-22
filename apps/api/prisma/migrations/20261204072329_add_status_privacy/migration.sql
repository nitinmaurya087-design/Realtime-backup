-- CreateEnum
CREATE TYPE "StatusVisibility" AS ENUM ('EVERYONE', 'CONTACTS', 'CONTACTS_EXCEPT');

-- AlterTable
ALTER TABLE "statuses" ADD COLUMN     "excluded_user_ids" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "visibility" "StatusVisibility" NOT NULL DEFAULT 'EVERYONE';
