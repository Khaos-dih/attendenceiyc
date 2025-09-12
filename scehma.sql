CREATE TABLE IF NOT EXISTS attendance (
    id SERIAL PRIMARY KEY,
    committee TEXT NOT NULL,
    delegate TEXT NOT NULL,
    day1 BOOLEAN DEFAULT FALSE,
    day2 BOOLEAN DEFAULT FALSE
);

-- Example data for G8
INSERT INTO attendance (committee, delegate) VALUES
('G8', 'India'),
('G8', 'USA'),
('G8', 'UK'),
('G8', 'France'),
('G8', 'Japan');
