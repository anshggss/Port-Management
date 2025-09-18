-- Create scheduled_moves table
CREATE TABLE IF NOT EXISTS scheduled_moves (
    id SERIAL PRIMARY KEY,
    container_id INTEGER NOT NULL REFERENCES containers(id) ON DELETE CASCADE,
    from_location VARCHAR(100) NOT NULL,
    to_location VARCHAR(100) NOT NULL,
    scheduled_time TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' 
        CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
    assigned_to VARCHAR(100), -- who is responsible
    reason VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_scheduled_moves_container_id ON scheduled_moves(container_id);
CREATE INDEX IF NOT EXISTS idx_scheduled_moves_time ON scheduled_moves(scheduled_time);
CREATE INDEX IF NOT EXISTS idx_scheduled_moves_status ON scheduled_moves(status);

INSERT INTO scheduled_moves 
(container_id, from_location, to_location, scheduled_time, assigned_to, reason, notes)
VALUES
(1, 'Dock A-1', 'Dock B-2', NOW() + INTERVAL '2 hours', 'John Doe', 'Repositioning', 'Urgent move'),
(2, 'Dock B-2', 'Storage Area C', NOW() + INTERVAL '1 day', 'Jane Smith', 'Storage', 'Awaiting pickup'),
(3, 'Customs Area C', 'Loading Bay A', NOW() + INTERVAL '30 minutes', 'Bob Johnson', 'Shipment', 'Container cleared for loading');
