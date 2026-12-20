-- Upgrade for databases created before CV uploads were added to /careers.
-- Fresh installs: import database.sql instead and skip this file. Run after 001, 002 and 003.
-- Stores the private file name of each job applicant's uploaded CV (download it from /admin).

ALTER TABLE `leads`
  ADD COLUMN `cv_file` VARCHAR(80) NOT NULL DEFAULT '' COMMENT 'Applicant CV in private/cvs (career leads)' AFTER `message`;
