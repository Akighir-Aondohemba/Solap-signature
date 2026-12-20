-- Upgrade for databases created before the careers page was added.
-- Fresh installs: import database.sql instead and skip this file. Run after 001 and 002.
-- Allows job applications from /careers to be stored as leads of type 'career'.

ALTER TABLE `leads`
  MODIFY `lead_type` ENUM('inspection','brochure','callback','diaspora','enquiry','documents','alerts','newsletter','quote','partner','career') NOT NULL;
