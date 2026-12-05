-- Upgrade for databases created from the FIRST version of database.sql.
-- Fresh installs: import database.sql instead and skip this file.
-- Adds the property verification pack and the new lead types (documents, alerts, newsletter).

ALTER TABLE `properties`
  ADD COLUMN `documents` JSON NULL COMMENT 'Verification pack: [{name, status, url}]' AFTER `landmarks`;

ALTER TABLE `leads`
  MODIFY `lead_type` ENUM('inspection','brochure','callback','diaspora','enquiry','documents','alerts','newsletter') NOT NULL,
  MODIFY `phone` VARCHAR(40) NOT NULL DEFAULT '';
