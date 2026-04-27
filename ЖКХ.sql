CREATE DATABASE ÆÊÕ_Ñèñòåìà;
GO

USE ÆÊÕ_Ñèñòåìà;
GO

CREATE TABLE users (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(100) NOT NULL,
    phone NVARCHAR(20),
    email NVARCHAR(100) NOT NULL UNIQUE,
    password NVARCHAR(100) NOT NULL,
    address NVARCHAR(200),
    apartment NVARCHAR(20),
    entrance NVARCHAR(20),
    created_at DATETIME DEFAULT GETDATE()
);

CREATE TABLE applications (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,

    type NVARCHAR(50) NOT NULL,
    icon NVARCHAR(10),
    description NVARCHAR(MAX) NOT NULL,

    date NVARCHAR(20),
    time NVARCHAR(10),

    status NVARCHAR(50) DEFAULT N'Â îáðàáîòêå',
    priority NVARCHAR(20),

    address NVARCHAR(200),
    contact NVARCHAR(50),
    photo NVARCHAR(MAX),

    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME,

    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE application_history (
    id INT IDENTITY(1,1) PRIMARY KEY,
    application_id INT NOT NULL,
    status NVARCHAR(50) NOT NULL,
    comment NVARCHAR(255),
    changed_at DATETIME DEFAULT GETDATE(),

    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
);

CREATE TABLE notifications (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    application_id INT,

    title NVARCHAR(100),
    body NVARCHAR(255),
    type NVARCHAR(50),

    is_read BIT DEFAULT 0,
    created_at DATETIME DEFAULT GETDATE(),
    scheduled_for DATETIME,

    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (application_id) REFERENCES applications(id)
);

ALTER TABLE applications ADD visit_date NVARCHAR(20) NULL;
ALTER TABLE applications ADD visit_time_from NVARCHAR(10) NULL;
ALTER TABLE applications ADD visit_time_to NVARCHAR(10) NULL;
ALTER TABLE applications ADD applicant_name NVARCHAR(150) NULL;

CREATE TABLE analytics_history (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    risk_value FLOAT NOT NULL,
    risk_level NVARCHAR(50) NOT NULL,
    user_requests_count INT NOT NULL,
    average_requests FLOAT NOT NULL,
    recommendation NVARCHAR(MAX) NULL,
    top_problem_type NVARCHAR(100) NULL,
    house_risk_value FLOAT NULL,
    house_message NVARCHAR(MAX) NULL,
    created_at DATETIME DEFAULT GETDATE(),

    CONSTRAINT FK_analytics_history_user
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE meter_readings (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    cold_water NVARCHAR(50) NULL,
    hot_water NVARCHAR(50) NULL,
    electricity NVARCHAR(50) NULL,
    submitted_at DATETIME DEFAULT GETDATE()
);

CREATE TABLE verified_residents (
    id INT IDENTITY(1,1) PRIMARY KEY,
    full_name NVARCHAR(100) NOT NULL,
    phone NVARCHAR(50) NOT NULL,
    address NVARCHAR(255) NOT NULL,
    apartment NVARCHAR(20) NOT NULL,
    account_number NVARCHAR(50) NOT NULL
);

ALTER TABLE applications
ADD rating INT NULL,
    rating_comment NVARCHAR(500) NULL;

SELECT COLUMN_NAME
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME = 'applications';

SELECT id, created_at, visit_date
FROM applications
ORDER BY id DESC;

ALTER TABLE meter_readings
ADD meter_number NVARCHAR(100) NULL;

SELECT TOP 10 *
FROM meter_readings
ORDER BY id DESC;

INSERT INTO meter_readings 
(user_id, meter_number, cold_water, hot_water, electricity, submitted_at)
VALUES
(2, N'Ñ×-2024-001', N'118.5', N'76.2', N'2450', '2025-09-20 10:15:00'),
(2, N'Ñ×-2024-001', N'123.0', N'79.4', N'2528', '2025-10-21 11:30:00'),
(2, N'Ñ×-2024-001', N'127.8', N'82.1', N'2606', '2025-11-22 09:45:00'),
(2, N'Ñ×-2024-001', N'132.4', N'85.7', N'2689', '2025-12-20 14:10:00'),
(2, N'Ñ×-2024-001', N'136.9', N'89.0', N'2764', '2026-01-21 16:25:00'),
(2, N'Ñ×-2024-001', N'141.2', N'92.6', N'2841', '2026-02-23 12:00:00'),
(2, N'Ñ×-2024-001', N'145.7', N'96.3', N'2920', '2026-03-22 18:40:00'),
(2, N'Ñ×-2024-001', N'150.1', N'99.8', N'3004', '2026-04-23 13:35:00');

TRUNCATE TABLE meter_readings;

ALTER TABLE users
ADD account_number NVARCHAR(50) NULL,
    is_verified BIT DEFAULT 0;


UPDATE users
SET account_number = N'100200300',
    is_verified = 1
WHERE id = 2;

UPDATE users
SET account_number = N'100200301',
    is_verified = 1
WHERE id = 4;

UPDATE users
SET account_number = N'100200302',
    is_verified = 1
WHERE id = 5;

UPDATE users
SET account_number = N'100200303',
    is_verified = 1
WHERE id = 6;