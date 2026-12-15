-- Apply this migration to the EXISTING InfinityFree database using phpMyAdmin > SQL.
-- Take a database backup before running this migration.
ALTER TABLE users ADD COLUMN instructor_code_hash VARCHAR(255) NULL;
CREATE TABLE instructor_qr_sessions (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 teacher_id BIGINT UNSIGNED NOT NULL,
 token_hash CHAR(64) NOT NULL UNIQUE,
 course VARCHAR(80) NOT NULL,
 year_section VARCHAR(40) NOT NULL,
 expires_at DATETIME NOT NULL,
 active TINYINT(1) NOT NULL DEFAULT 1,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 KEY idx_qr_teacher_expiry(teacher_id,expires_at),
 CONSTRAINT fk_qr_teacher FOREIGN KEY(teacher_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
ALTER TABLE attendance ADD COLUMN qr_session_id BIGINT UNSIGNED NULL;
ALTER TABLE attendance ADD CONSTRAINT fk_att_qr FOREIGN KEY(qr_session_id) REFERENCES instructor_qr_sessions(id) ON DELETE SET NULL;
