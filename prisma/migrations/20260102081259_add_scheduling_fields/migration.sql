-- AlterTable
ALTER TABLE "Workflow" ADD COLUMN     "cron" TEXT,
ADD COLUMN     "lastRun" TIMESTAMP(3),
ADD COLUMN     "nextRun" TIMESTAMP(3);
