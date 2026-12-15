-- OMSU Instructor QR migration for the EXISTING InfinityFree database.
-- Target: branch fix/functional-system.
--
-- IMPORTANT:
-- 1) Export a database backup in phpMyAdmin before running this file.
-- 2) Run this file ONCE only. Do not run it again after it succeeds.
-- 3) This migration assumes the existing users.id is BIGINT UNSIGNED AUTO_INCREMENT
--    and attendance.student_id is BIGINT UNSIGNED, as checked in phpMyAdmin.
-- 4) Existing application columns are expected to be users.birth_date,
--    users.created_at, users.updated_at and attendance.created_at.
-- 5) This changes database structure only; it does not erase existing attendance.
--
-- Preflight (read-only): confirm the selected database and expected columns.
SELECT DATABASE() AS selected_database;
SHOW COLUMNS FROM users;
SHOW COLUMNS FROM attendance;

-- Add the hashed instructor access-code field.
-- The application stores only a password_hash() result, never the raw access code.
ALTER TABLE users
  ADD COLUMN instructor_code_hash VARCHAR(255) NULL AFTER role;

-- Store temporary instructor QR sessions. Only a SHA-256 hash of the random
-- QR token is stored; the raw token is shown to the instructor for scanning.
CREATE TABLE instructor_qr_sessions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  teacher_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL,
  course VARCHAR(80) NOT NULL,
  year_section VARCHAR(40) NOT NULL,
  expires_at DATETIME NOT NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_instructor_qr_token_hash (token_hash),
  KEY idx_qr_teacher_expiry (teacher_id, expires_at),
  CONSTRAINT fk_qr_teacher
    FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Link each successful attendance event to the QR session that authorized it.
ALTER TABLE attendance
  ADD COLUMN qr_session_id BIGINT UNSIGNED NULL AFTER face_distance,
  ADD KEY idx_att_qr_session (qr_session_id),
  ADD CONSTRAINT fk_att_qr
    FOREIGN KEY (qr_session_id)
    REFERENCES instructor_qr_sessions(id)
    ON DELETE SET NULL;

-- Post-migration verification (read-only).
SHOW COLUMNS FROM users LIKE 'instructor_code_hash';
SHOW TABLES LIKE 'instructor_qr_sessions';
SHOW COLUMNS FROM attendance LIKE 'qr_session_id';
