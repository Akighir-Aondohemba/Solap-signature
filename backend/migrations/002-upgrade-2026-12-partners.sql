-- Upgrade for databases created before December 2026's second release.
-- Fresh installs: import database.sql instead and skip this file. Run after 001 if you haven't already.
-- Adds 360° tours, quote and partner leads, referral tracking, follow-up tracking,
-- the partners table and group inspection days.

ALTER TABLE `properties`
  ADD COLUMN `tour_url` VARCHAR(255) NOT NULL DEFAULT '' COMMENT '360° tour embed (Kuula, Matterport, Momento360)' AFTER `video_url`;

ALTER TABLE `leads`
  MODIFY `lead_type` ENUM('inspection','brochure','callback','diaspora','enquiry','documents','alerts','newsletter','quote','partner') NOT NULL,
  ADD COLUMN `referral_code` VARCHAR(40) NOT NULL DEFAULT '' COMMENT 'Partner code from ?ref=' AFTER `utm_campaign`,
  ADD COLUMN `followup_sent_at` DATETIME NULL AFTER `status`,
  ADD KEY `idx_leads_referral` (`referral_code`);

CREATE TABLE IF NOT EXISTS `partners` (
  `id`              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`            VARCHAR(120) NOT NULL,
  `company`         VARCHAR(150) NOT NULL DEFAULT '',
  `phone`           VARCHAR(40)  NOT NULL DEFAULT '',
  `email`           VARCHAR(190) NOT NULL DEFAULT '',
  `city`            VARCHAR(80)  NOT NULL DEFAULT '',
  `code`            VARCHAR(40)  NULL COMMENT 'Referral code, issued on approval',
  `commission_note` VARCHAR(255) NOT NULL DEFAULT '',
  `status`          ENUM('pending','active','inactive') NOT NULL DEFAULT 'pending',
  `created_at`      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_partners_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `inspection_days` (
  `id`            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `event_date`    DATE NOT NULL,
  `start_time`    VARCHAR(20)  NOT NULL DEFAULT '10:00',
  `city`          VARCHAR(60)  NOT NULL,
  `meeting_point` VARCHAR(255) NOT NULL,
  `developments`  VARCHAR(255) NOT NULL DEFAULT '' COMMENT 'Developments visited, comma separated',
  `capacity`      SMALLINT UNSIGNED NOT NULL DEFAULT 20,
  `notes`         VARCHAR(500) NOT NULL DEFAULT '',
  `is_active`     TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_inspection_days_date` (`is_active`, `event_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
