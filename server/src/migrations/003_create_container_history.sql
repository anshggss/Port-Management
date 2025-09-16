-- Create container_movement_history table
CREATE TABLE IF NOT EXISTS container_movement_history (
    id SERIAL PRIMARY KEY,
    container_id INTEGER NOT NULL REFERENCES containers(id) ON DELETE CASCADE,
    container_number VARCHAR(50) NOT NULL, -- Denormalized for easier queries
    from_location VARCHAR(100),
    to_location VARCHAR(100) NOT NULL,
    moved_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    reason VARCHAR(255),
    moved_by VARCHAR(100), -- Who performed the move
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_container_history_container_id ON container_movement_history(container_id);
CREATE INDEX idx_container_history_moved_at ON container_movement_history(moved_at);
CREATE INDEX idx_container_history_container_number ON container_movement_history(container_number);

-- Insert some sample history data
INSERT INTO container_movement_history (container_id, container_number, from_location, to_location, moved_at, reason, moved_by, notes) VALUES
(1, 'CONT001', 'Dock A-1', 'Dock B-2', '2025-08-20T10:30:00Z', 'Repositioning for loading', 'John Doe', 'High priority move'),
(1, 'CONT001', 'Dock B-2', 'Ship Loading', '2025-08-23T06:17:52Z', 'Loading onto vessel', 'John Doe', 'Final destination move'),
(2, 'CONT002', 'Dock B-2', 'Storage Area C', '2025-08-21T14:15:00Z', 'Awaiting customs clearance', 'Jane Smith', 'Standard move'),
(3, 'CONT003', 'Customs Area C', 'Loading Bay A', '2025-08-22T09:45:00Z', 'Ready for shipment', 'Bob Johnson', 'Container cleared by customs'),
(4, 'CONT004', 'Loading Bay B', 'Warehouse D-1', '2025-08-19T16:20:00Z', 'Storage until pickup', 'Alice Brown', 'Customer pickup scheduled'),
(5, 'CONT005', 'Dock C-2', 'Storage E-3', '2025-08-18T11:10:00Z', 'Temporary storage', 'Mike Wilson', 'Oversized container handling');
