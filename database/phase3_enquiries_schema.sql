-- ============================================================================
-- ASH EVENTS — Phase 3 MySQL Database Schema (Enquiries & Business Settings)
-- Target: MySQL 8.0+ (Extends database/phase2_services_schema.sql)
-- ============================================================================

USE ash_events;

-- 4. Customer Enquiries / Bookings Table
-- Important rule: Every incoming customer enquiry defaults to status = 'PENDING'.
CREATE TABLE IF NOT EXISTS enquiries (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  reference_code VARCHAR(32) NOT NULL UNIQUE,
  customer_name VARCHAR(120) NOT NULL,
  mobile_number VARCHAR(15) NOT NULL,
  email VARCHAR(160) NULL,
  service_id BIGINT NOT NULL,
  subcategory_name VARCHAR(150) NOT NULL,
  event_date DATE NOT NULL,
  event_location VARCHAR(180) NOT NULL,
  event_type VARCHAR(100) NOT NULL,
  description TEXT NULL,
  status ENUM('PENDING', 'CONTACTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED')
    NOT NULL DEFAULT 'PENDING',
  internal_quote_note VARCHAR(500) NULL,
  admin_notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_enquiries_service
    FOREIGN KEY (service_id) REFERENCES services(id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  INDEX idx_enquiries_status (status),
  INDEX idx_enquiries_event_date (event_date),
  INDEX idx_enquiries_mobile (mobile_number)
) ENGINE=InnoDB;

-- 5. Business Configuration Table (Configurable WhatsApp & Social Links)
-- WhatsApp number stays NULL until configured by the business owner.
CREATE TABLE IF NOT EXISTS business_settings (
  id INT PRIMARY KEY,
  business_name VARCHAR(120) NOT NULL DEFAULT 'ASH EVENTS',
  tagline VARCHAR(200) NOT NULL DEFAULT 'Beautiful Moments. Beautifully Decorated.',
  whatsapp_number VARCHAR(20) NULL,
  instagram_handle VARCHAR(120) NULL,
  facebook_page VARCHAR(180) NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT IGNORE INTO business_settings (id, business_name, tagline, whatsapp_number)
VALUES (1, 'ASH EVENTS', 'Beautiful Moments. Beautifully Decorated.', NULL);
