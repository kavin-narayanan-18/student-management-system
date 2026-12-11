-- ============================================================
-- Student Management System - MySQL schema + sample data
-- Run with:  mysql -u root -p < database/schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS student_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE student_management;

CREATE TABLE IF NOT EXISTS students (
  id            INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  roll_number   VARCHAR(30)   NOT NULL,
  full_name     VARCHAR(100)  NOT NULL,
  email         VARCHAR(150)  NOT NULL,
  phone         VARCHAR(20)   DEFAULT NULL,
  department    VARCHAR(100)  NOT NULL,
  year_of_study TINYINT UNSIGNED NOT NULL,
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_students_roll_number (roll_number),
  UNIQUE KEY uq_students_email (email),
  KEY idx_students_department (department),
  KEY idx_students_full_name (full_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sample records (INSERT IGNORE makes re-running this file safe)
INSERT IGNORE INTO students
  (roll_number, full_name, email, phone, department, year_of_study)
VALUES
  ('CS2024001', 'Ananya Iyer',     'ananya.iyer@campus.edu',     '+91 98450 12345', 'Computer Science',        2),
  ('EC2023014', 'Rohan Mehta',     'rohan.mehta@campus.edu',     '+91 99001 67890', 'Electronics',             3),
  ('ME2025007', 'Sneha Kulkarni',  'sneha.kulkarni@campus.edu',  '+91 97312 45678', 'Mechanical Engineering',  1),
  ('CS2022032', 'Vikram Singh',    'vikram.singh@campus.edu',    '+91 98860 23456', 'Computer Science',        4),
  ('CE2024019', 'Fatima Sheikh',   'fatima.sheikh@campus.edu',   '+91 90080 34567', 'Civil Engineering',       2);
