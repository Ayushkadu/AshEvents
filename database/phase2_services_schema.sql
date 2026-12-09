-- ============================================================================
-- ASH EVENTS — Phase 2 MySQL Database Schema & Seed Data
-- Target: MySQL 8.0+ (Compatible with Spring Data JPA / Hibernate in Phase 3)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS ash_events
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ash_events;

-- 1. Main Services Table
CREATE TABLE IF NOT EXISTS services (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  short_tagline VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  cover_image_url VARCHAR(500) NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Subcategories Table (Many-to-One -> services)
CREATE TABLE IF NOT EXISTS subcategories (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  service_id BIGINT NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  suitability_note VARCHAR(200) NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_subcategories_service
    FOREIGN KEY (service_id) REFERENCES services(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 3. Gallery Images Table (Linked to services and optional subcategories)
CREATE TABLE IF NOT EXISTS gallery_images (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  service_id BIGINT NOT NULL,
  subcategory_id BIGINT NULL,
  title VARCHAR(180) NOT NULL,
  caption TEXT NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  event_location ENUM('Amravati', 'Yavatmal') NOT NULL DEFAULT 'Amravati',
  display_order INT NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_gallery_service
    FOREIGN KEY (service_id) REFERENCES services(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_gallery_subcategory
    FOREIGN KEY (subcategory_id) REFERENCES subcategories(id)
    ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================================
-- Seed Data: 6 Main Services
-- ============================================================================
INSERT INTO services (slug, name, short_tagline, description, cover_image_url, display_order) VALUES
('balloon-decoration', 'Balloon Decoration', 'Pastel arches, organic garlands & milestone themes',
 'Customised organic balloon installations crafted in blush pink, warm peach, cream, and lavender palettes for joyful home and banquet celebrations.',
 '/src/assets/images/service_balloon_decor_1796799437009.jpg', 1),
('flower-decoration', 'Flower Decoration', 'Fresh roses, jasmine, hydrangeas & sacred mandaps',
 'Fragrant fresh-flower arrangements combining traditional Indian garlands with modern pastel stage architecture and grand venue entrances.',
 '/src/assets/images/service_flower_stage_1796799437753.jpg', 2),
('rangoli', 'Rangoli', 'Sanskar Bharti, petal artistry & ceremonial welcome mats',
 'Hand-drawn auspicious floor art blending intricate Maharashtrian Sanskar Bharti geometry with vibrant powders and fresh flower petals.',
 NULL, 3),
('mehndi', 'Mehndi', 'Bridal motifs, fine Arabic trails & family celebrations',
 'Natural, deep-staining henna artistry applied with delicate precision for brides, families, and festive mehndi afternoons.',
 '/src/assets/images/service_mehndi_art_1796799438341.jpg', 4),
('bridal-makeup', 'Bridal Makeup', 'Luminous skin finishes, saree draping & floral hairstyling',
 'Timeless Indian bridal and occasion beauty artistry designed to look luminous in person and effortless across every wedding photograph.',
 '/src/assets/images/service_bridal_makeup_1796799440129.jpg', 5),
('special-occasions', 'Special Occasions', 'Traditional samskaras, family milestones & sacred rituals',
 'End-to-end thematic planning and culturally rooted decoration for cherished Maharashtrian and Indian family milestones.',
 '/src/assets/images/hero_floral_mandap_1796799438053.jpg', 6);

-- ============================================================================
-- Seed Data: Subcategories for All 6 Services
-- ============================================================================
INSERT INTO subcategories (service_id, slug, name, description, suitability_note, display_order)
SELECT id, 'birthday-decoration', 'Birthday Decoration', 'Themed arches, backdrop drapes, and cake table styling for every age.', 'Home & Banquet Halls', 1 FROM services WHERE slug = 'balloon-decoration'
UNION ALL
SELECT id, 'baby-welcome-decoration', 'Baby Welcome Decoration', 'Gentle pastel balloons and welcome signage for newborn homecomings.', 'Living Room & Nursery', 2 FROM services WHERE slug = 'balloon-decoration'
UNION ALL
SELECT id, 'room-decoration', 'Room Decoration', 'Intimate ceiling canopies, rose petals, and warm fairy light setups.', 'Bedroom & Suite Surprises', 3 FROM services WHERE slug = 'balloon-decoration'
UNION ALL
SELECT id, 'anniversary-decoration', 'Anniversary Decoration', 'Romantic metallic-pastel clusters and personalised milestone frames.', 'Home & Private Dining', 4 FROM services WHERE slug = 'balloon-decoration'
UNION ALL
SELECT id, 'surprise-decoration', 'Surprise Decoration', 'Discreet same-day setup for unforgettable midnight or evening reveals.', 'Express Same-Day Setup', 5 FROM services WHERE slug = 'balloon-decoration'
UNION ALL
SELECT id, 'naming-ceremony-balloon', 'Naming Ceremony Decoration', 'Soft cradle backdrops and festive pastel garlands for Barsa rituals.', 'Home & Community Halls', 6 FROM services WHERE slug = 'balloon-decoration';

INSERT INTO subcategories (service_id, slug, name, description, suitability_note, display_order)
SELECT id, 'flower-stage-decoration', 'Flower Stage Decoration', 'Layered floral backdrops tailored for receptions and sangeet evenings.', 'Banquet & Lawn Stages', 1 FROM services WHERE slug = 'flower-decoration'
UNION ALL
SELECT id, 'wedding-flower-decoration', 'Wedding Flower Decoration', 'Full-venue floral styling from varmala stage to dining pavilions.', 'Full Wedding Venues', 2 FROM services WHERE slug = 'flower-decoration'
UNION ALL
SELECT id, 'room-flower-decoration', 'Room Flower Decoration', 'Fresh rose, mogra, and tuberose accents for bridal and family suites.', 'Bridal & Family Suites', 3 FROM services WHERE slug = 'flower-decoration'
UNION ALL
SELECT id, 'entrance-decoration', 'Entrance Decoration', 'Welcoming floral arches, torans, and lantern-lined guest walkways.', 'Gates & Foyers', 4 FROM services WHERE slug = 'flower-decoration'
UNION ALL
SELECT id, 'mandap-decoration', 'Mandap Decoration', 'Sacred four-pillar wedding mandaps draped in silk and fresh blooms.', 'Indoor & Lawn Mandaps', 5 FROM services WHERE slug = 'flower-decoration';

INSERT INTO subcategories (service_id, slug, name, description, suitability_note, display_order)
SELECT id, 'traditional-rangoli', 'Traditional Rangoli', 'Classic dot-grid motifs and lotus borders for auspicious ceremonies.', 'Thresholds & Courtyards', 1 FROM services WHERE slug = 'rangoli'
UNION ALL
SELECT id, 'sanskar-bharti-rangoli', 'Sanskar Bharti Rangoli', 'Multi-layered concentric circles and sacred traditional patterns.', 'Weddings & Cultural Events', 2 FROM services WHERE slug = 'rangoli'
UNION ALL
SELECT id, 'wedding-rangoli', 'Wedding Rangoli', 'Grand mandap-side and entrance centrepieces in coordinated wedding hues.', 'Mandap & Hall Entrances', 3 FROM services WHERE slug = 'rangoli'
UNION ALL
SELECT id, 'festival-rangoli', 'Festival Rangoli', 'Diwali, Gudi Padwa, and Ganeshotsav courtyard installations with diyas.', 'Home & Society Courtyards', 4 FROM services WHERE slug = 'rangoli'
UNION ALL
SELECT id, 'welcome-rangoli', 'Welcome Rangoli', 'Customised floral and powder threshold art greeting arriving guests.', 'Event Reception Foyers', 5 FROM services WHERE slug = 'rangoli';

INSERT INTO subcategories (service_id, slug, name, description, suitability_note, display_order)
SELECT id, 'arabic-mehndi', 'Arabic Mehndi', 'Flowing botanical vines and graceful shaded paisley trails.', 'Sangeet & Festive Guests', 1 FROM services WHERE slug = 'mehndi'
UNION ALL
SELECT id, 'bridal-mehndi', 'Bridal Mehndi', 'Full-arm storytelling motifs, lotus mandalas, and fine traditional detailing.', 'Brides (Home Visit)', 2 FROM services WHERE slug = 'mehndi'
UNION ALL
SELECT id, 'indian-mehndi', 'Indian Mehndi', 'Rich classic peacock, jali, and ceremonial bridal patterns.', 'Traditional Ceremonies', 3 FROM services WHERE slug = 'mehndi'
UNION ALL
SELECT id, 'engagement-mehndi', 'Engagement Mehndi', 'Refined palm and wrist designs tailored to complement ring ceremonies.', 'Pre-Wedding Functions', 4 FROM services WHERE slug = 'mehndi'
UNION ALL
SELECT id, 'festival-mehndi', 'Festival Mehndi', 'Quick, elegant designs for Teej, Karwa Chauth, and family gatherings.', 'Group & Family Bookings', 5 FROM services WHERE slug = 'mehndi';

INSERT INTO subcategories (service_id, slug, name, description, suitability_note, display_order)
SELECT id, 'bridal-makeup-sub', 'Bridal Makeup', 'Complete wedding-day skin prep, HD/airbrush finish, hairstyling, and draping.', 'Venue & Home Dressing', 1 FROM services WHERE slug = 'bridal-makeup'
UNION ALL
SELECT id, 'engagement-makeup', 'Engagement Makeup', 'Soft-focus pastel glam crafted for daytime or evening ring ceremonies.', 'Day & Evening Functions', 2 FROM services WHERE slug = 'bridal-makeup'
UNION ALL
SELECT id, 'party-makeup', 'Party Makeup', 'Refined, long-wear looks for bridesmaids, mothers, and reception guests.', 'Family & Bridesmaids', 3 FROM services WHERE slug = 'bridal-makeup'
UNION ALL
SELECT id, 'traditional-makeup', 'Traditional Makeup', 'Authentic Maharashtrian Nauvari styling with classic kohl and fresh gajra.', 'Maharashtrian Ceremonies', 4 FROM services WHERE slug = 'bridal-makeup';

INSERT INTO subcategories (service_id, slug, name, description, suitability_note, display_order)
SELECT id, 'baby-shower', 'Baby Shower', 'Dohale Jevan floral swings, pastel seating, and photo corners.', 'Home & Hall Celebrations', 1 FROM services WHERE slug = 'special-occasions'
UNION ALL
SELECT id, 'baby-welcome', 'Baby Welcome', 'Warm threshold torans, cradle florals, and celebratory balloon accents.', 'Homecoming Setups', 2 FROM services WHERE slug = 'special-occasions'
UNION ALL
SELECT id, 'annaprashan', 'Annaprashan', 'Auspicious traditional backdrop and seated ritual decor for baby’s first meal.', 'Family Ritual Gatherings', 3 FROM services WHERE slug = 'special-occasions'
UNION ALL
SELECT id, 'naming-ceremony', 'Naming Ceremony', 'Decorated palna cradle, marigold-rose accents, and welcome rangoli.', 'Barsa & Cradle Rituals', 4 FROM services WHERE slug = 'special-occasions'
UNION ALL
SELECT id, 'engagement', 'Engagement', 'Romantic floral ring-exchange backdrop and coordinated couple seating.', 'Ring Ceremony Venues', 5 FROM services WHERE slug = 'special-occasions'
UNION ALL
SELECT id, 'wedding', 'Wedding', 'Complete ceremony, mandap, varmala, and reception design coordination.', 'Amravati & Yavatmal Venues', 6 FROM services WHERE slug = 'special-occasions'
UNION ALL
SELECT id, 'munja-wartabandh', 'Munja / Wartabandh Ceremony', 'Authentic Vedic thread-ceremony mandap, mango-leaf torans, and rangoli.', 'Vedic Thread Ceremonies', 7 FROM services WHERE slug = 'special-occasions'
UNION ALL
SELECT id, 'vastu-shanti', 'Vastu Shanti', 'Auspicious new-home floral door hangings, kalash plinths, and threshold art.', 'New Home Ceremonies', 8 FROM services WHERE slug = 'special-occasions'
UNION ALL
SELECT id, 'birthday-celebrations', 'Birthday Celebrations', 'Milestone themes, floral-balloon backdrops, and welcoming entry zones.', 'All Age Milestones', 9 FROM services WHERE slug = 'special-occasions';
