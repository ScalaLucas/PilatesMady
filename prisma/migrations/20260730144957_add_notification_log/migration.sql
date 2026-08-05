-- CreateTable
CREATE TABLE `notification_logs` (
    `id` VARCHAR(191) NOT NULL,
    `studioId` VARCHAR(191) NOT NULL,
    `channel` ENUM('WHATSAPP', 'EMAIL') NOT NULL,
    `type` ENUM('BOOKING_CONFIRMED', 'BOOKING_CANCELLED', 'BOOKING_RESCHEDULED', 'CLASS_REMINDER_24H', 'CLASS_REMINDER_2H', 'WAITLIST_OFFER', 'MEMBERSHIP_EXPIRING', 'STUDIO_NEW_BOOKING') NOT NULL,
    `recipient` VARCHAR(191) NOT NULL,
    `status` ENUM('SENT', 'FAILED', 'SKIPPED_NOT_CONFIGURED') NOT NULL,
    `error` TEXT NULL,
    `bookingId` VARCHAR(191) NULL,
    `membershipId` VARCHAR(191) NULL,
    `waitlistEntryId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `notification_logs_studioId_idx`(`studioId`),
    INDEX `notification_logs_bookingId_type_idx`(`bookingId`, `type`),
    INDEX `notification_logs_membershipId_type_idx`(`membershipId`, `type`),
    INDEX `notification_logs_waitlistEntryId_type_idx`(`waitlistEntryId`, `type`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `notification_logs` ADD CONSTRAINT `notification_logs_studioId_fkey` FOREIGN KEY (`studioId`) REFERENCES `studios`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
