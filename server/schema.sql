-- Port Management Database Schema

-- Create containers table
CREATE TABLE IF NOT EXISTS containers (
    id SERIAL PRIMARY KEY,
    container_number VARCHAR(50) UNIQUE NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('arrived', 'in_transit', 'customs_hold', 'delivered', 'available')),
    type VARCHAR(20) NOT NULL CHECK (type IN ('standard', 'refrigerated', 'hazardous', 'oversized')),
    size VARCHAR(10) NOT NULL CHECK (size IN ('20ft', '40ft', '45ft')),
    location VARCHAR(100) NOT NULL,
    arrived_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index on container_number for faster lookups
CREATE INDEX IF NOT EXISTS idx_containers_number ON containers(container_number);

-- Create index on status for filtering
CREATE INDEX IF NOT EXISTS idx_containers_status ON containers(status);

-- Insert some sample data
INSERT INTO containers (container_number, status, type, size, location) VALUES
    ('CONT001', 'arrived', 'standard', '20ft', 'Dock A-1'),
    ('CONT002', 'in_transit', 'refrigerated', '40ft', 'Dock B-2'),
    ('CONT003', 'customs_hold', 'hazardous', '20ft', 'Customs Area C'),
    ('CONT004', 'delivered', 'standard', '40ft', 'Warehouse D-1'),
    ('CONT005', 'available', 'oversized', '45ft', 'Storage E-3'),
    ('CONT006', 'arrived', 'standard', '20ft', 'Dock A-3'),
    ('CONT007', 'in_transit', 'refrigerated', '40ft', 'Loading Bay B'),
    ('CONT008', 'available', 'standard', '20ft', 'Storage F-1')
ON CONFLICT (container_number) DO NOTHING;
