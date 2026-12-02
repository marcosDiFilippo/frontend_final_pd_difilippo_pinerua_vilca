-- =====================================================================
-- PataSana — Esquema de base de datos MySQL
-- =====================================================================
-- Motor: MySQL 8.0+ / InnoDB
-- Codificación: utf8mb4
--
-- Este script crea la estructura de la base de datos. No incluye los datos
-- iniciales de los mocks; esos se migran en un seed aparte.
--
-- Reglas de negocio que se validan en el backend o con triggers:
--   * El dueño de una mascota debe tener rol client.
--   * El veterinario de turnos y tratamientos debe tener rol veterinarian.
--   * Los pagos solo pueden ser registrados por receptionist o admin.
--   * Un turno con treatment_id debe pertenecer a la misma mascota y veterinario.
--   * No se pueden superar las sesiones totales de un tratamiento.
--   * La suma de pagos no debe superar el importe del turno.
--   * Al cancelar un tratamiento se cancelan sus sesiones activas.
--   * Al completar la última sesión, el tratamiento pasa a completed.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS patasana
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE patasana;

SET NAMES utf8mb4;

-- ---------------------------------------------------------------------
-- Roles
-- ---------------------------------------------------------------------
CREATE TABLE roles (
  id TINYINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(20) NOT NULL,
  CONSTRAINT uq_roles_name UNIQUE (name),
  CONSTRAINT chk_roles_name CHECK (
    name IN ('client', 'veterinarian', 'receptionist', 'admin')
  )
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Usuarios
-- ---------------------------------------------------------------------
CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(60) NOT NULL,
  last_name VARCHAR(60) NOT NULL,
  email VARCHAR(120) NOT NULL,
  -- En producción guardar un hash (bcrypt/argon2), nunca texto plano.
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  role_id TINYINT UNSIGNED NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_users_email UNIQUE (email),
  CONSTRAINT fk_users_role
    FOREIGN KEY (role_id) REFERENCES roles(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT chk_users_email CHECK (email LIKE '%_@_%._%'),
  CONSTRAINT chk_users_phone CHECK (phone REGEXP '^[0-9]{8,15}$')
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Mascotas
-- ---------------------------------------------------------------------
CREATE TABLE pets (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  owner_id INT UNSIGNED NOT NULL,
  name VARCHAR(60) NOT NULL,
  species ENUM('dog', 'cat', 'bird', 'rodent', 'other') NOT NULL,
  breed VARCHAR(60) NULL,
  sex ENUM('male', 'female') NOT NULL,
  birth_date DATE NOT NULL,
  weight DECIMAL(5,2) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_pets_owner
    FOREIGN KEY (owner_id) REFERENCES users(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT chk_pets_weight CHECK (weight > 0),
  CONSTRAINT chk_pets_name CHECK (CHAR_LENGTH(TRIM(name)) > 0)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Tratamientos
-- ---------------------------------------------------------------------
CREATE TABLE treatments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pet_id INT UNSIGNED NOT NULL,
  veterinarian_id INT UNSIGNED NOT NULL,
  name VARCHAR(100) NOT NULL,
  notes TEXT NULL,
  total_sessions SMALLINT UNSIGNED NOT NULL,
  start_date DATE NOT NULL,
  status ENUM('active', 'completed', 'cancelled') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_treatments_pet
    FOREIGN KEY (pet_id) REFERENCES pets(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_treatments_vet
    FOREIGN KEY (veterinarian_id) REFERENCES users(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT chk_treatments_total CHECK (total_sessions >= 1),
  CONSTRAINT chk_treatments_name CHECK (CHAR_LENGTH(TRIM(name)) > 0)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Turnos y sesiones de tratamiento
-- ---------------------------------------------------------------------
CREATE TABLE appointments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pet_id INT UNSIGNED NOT NULL,
  veterinarian_id INT UNSIGNED NOT NULL,
  treatment_id INT UNSIGNED NULL,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  reason VARCHAR(200) NOT NULL,
  status ENUM('pending', 'confirmed', 'completed', 'cancelled')
    NOT NULL DEFAULT 'pending',
  amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  notes TEXT NULL,
  -- Se usa para impedir dos turnos activos del mismo veterinario
  -- en la misma fecha y hora. Los cancelados quedan con NULL y no
  -- bloquean el horario.
  active_slot TINYINT GENERATED ALWAYS AS (
    CASE WHEN status <> 'cancelled' THEN 1 ELSE NULL END
  ) STORED,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_appointments_pet
    FOREIGN KEY (pet_id) REFERENCES pets(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_appointments_vet
    FOREIGN KEY (veterinarian_id) REFERENCES users(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_appointments_treatment
    FOREIGN KEY (treatment_id) REFERENCES treatments(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT chk_appointments_amount CHECK (amount >= 0),
  CONSTRAINT chk_appointments_reason CHECK (CHAR_LENGTH(TRIM(reason)) > 0),
  CONSTRAINT chk_appointments_time CHECK (
    TIME_TO_SEC(appointment_time) BETWEEN 32400 AND 63000
    AND SECOND(appointment_time) = 0
    AND MINUTE(appointment_time) IN (0, 30)
  ),
  CONSTRAINT uq_appointments_slot
    UNIQUE (veterinarian_id, appointment_date, appointment_time, active_slot)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Pagos
-- ---------------------------------------------------------------------
CREATE TABLE payments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  appointment_id INT UNSIGNED NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  method ENUM('cash', 'transfer', 'card') NOT NULL,
  payment_date DATE NOT NULL,
  registered_by_id INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_payments_appointment
    FOREIGN KEY (appointment_id) REFERENCES appointments(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_payments_user
    FOREIGN KEY (registered_by_id) REFERENCES users(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT chk_payments_amount CHECK (amount > 0)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- Índices de consulta
-- ---------------------------------------------------------------------
CREATE INDEX idx_users_role_active
  ON users(role_id, active);

CREATE INDEX idx_pets_owner_active
  ON pets(owner_id, active);

CREATE INDEX idx_treatments_pet
  ON treatments(pet_id);

CREATE INDEX idx_treatments_vet_status
  ON treatments(veterinarian_id, status);

CREATE INDEX idx_appointments_pet
  ON appointments(pet_id);

CREATE INDEX idx_appointments_date
  ON appointments(appointment_date, appointment_time);

CREATE INDEX idx_appointments_status
  ON appointments(status);

CREATE INDEX idx_appointments_treatment
  ON appointments(treatment_id);

CREATE INDEX idx_payments_appointment
  ON payments(appointment_id);

CREATE INDEX idx_payments_date
  ON payments(payment_date);

CREATE INDEX idx_payments_registered_by
  ON payments(registered_by_id);

-- ---------------------------------------------------------------------
-- Datos mínimos: roles
-- ---------------------------------------------------------------------
INSERT INTO roles (name) VALUES
  ('client'),
  ('veterinarian'),
  ('receptionist'),
  ('admin');

-- ---------------------------------------------------------------------
-- Vista de historial clínico
-- El historial no es una tabla: se deriva de los turnos completados.
-- ---------------------------------------------------------------------
CREATE OR REPLACE VIEW v_clinical_history AS
SELECT
  a.id AS appointment_id,
  a.appointment_date,
  a.appointment_time,
  a.reason,
  a.notes,
  a.amount,
  p.id AS pet_id,
  p.name AS pet_name,
  CONCAT(o.first_name, ' ', o.last_name) AS owner_name,
  CONCAT(v.first_name, ' ', v.last_name) AS veterinarian_name,
  t.id AS treatment_id,
  t.name AS treatment_name
FROM appointments a
JOIN pets p ON p.id = a.pet_id
JOIN users o ON o.id = p.owner_id
JOIN users v ON v.id = a.veterinarian_id
LEFT JOIN treatments t ON t.id = a.treatment_id
WHERE a.status = 'completed';

-- ---------------------------------------------------------------------
-- Vista de saldo por turno
-- ---------------------------------------------------------------------
CREATE OR REPLACE VIEW v_appointment_balance AS
SELECT
  a.id AS appointment_id,
  a.amount AS billed_amount,
  COALESCE(SUM(p.amount), 0) AS paid_amount,
  a.amount - COALESCE(SUM(p.amount), 0) AS balance
FROM appointments a
LEFT JOIN payments p ON p.appointment_id = a.id
WHERE a.status = 'completed'
GROUP BY a.id, a.amount;
