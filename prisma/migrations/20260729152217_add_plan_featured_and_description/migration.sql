-- AlterTable
ALTER TABLE `plans` ADD COLUMN `description` VARCHAR(191) NULL,
    ADD COLUMN `featured` BOOLEAN NOT NULL DEFAULT false;
