ALTER TABLE `VendorProduct`
  ADD COLUMN `visitLocation` TEXT NULL,
  ADD COLUMN `preferredVisitDate` VARCHAR(191) NOT NULL DEFAULT '',
  ADD COLUMN `preferredVisitTime` VARCHAR(191) NOT NULL DEFAULT '';
