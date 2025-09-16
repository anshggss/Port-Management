import { Request, Response } from 'express';
import { pool } from '../config/db';
import { ScheduledMove, CreateScheduledMoveRequest, UpdateScheduledMoveRequest } from '../models/scheduledMove';

// Get all scheduled moves
export const getScheduledMoves = async (req: Request, res: Response) => {
  try {
    const result = await pool.query<ScheduledMove>(
      `SELECT sm.*, c.container_number 
       FROM scheduled_moves sm 
       JOIN containers c ON sm.container_id = c.id 
       ORDER BY sm.scheduled_time ASC`
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error fetching scheduled moves:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get scheduled moves for a specific container
export const getScheduledMovesByContainer = async (req: Request, res: Response) => {
  const { containerId } = req.params;
  try {
    const result = await pool.query<ScheduledMove>(
      `SELECT sm.*, c.container_number 
       FROM scheduled_moves sm 
       JOIN containers c ON sm.container_id = c.id 
       WHERE sm.container_id = $1 
       ORDER BY sm.scheduled_time ASC`,
      [containerId]
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error fetching scheduled moves for container:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get upcoming moves (next 48 hours)
export const getUpcomingMoves = async (req: Request, res: Response) => {
  try {
    const result = await pool.query<ScheduledMove>(
      `SELECT sm.*, c.container_number 
       FROM scheduled_moves sm 
       JOIN containers c ON sm.container_id = c.id 
       WHERE sm.scheduled_time <= NOW() + INTERVAL '48 hours' 
       AND sm.scheduled_time > NOW() 
       AND sm.status = 'pending'
       ORDER BY sm.scheduled_time ASC`
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error fetching upcoming moves:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get a single scheduled move by ID
export const getScheduledMoveById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const result = await pool.query<ScheduledMove>(
      `SELECT sm.*, c.container_number 
       FROM scheduled_moves sm 
       JOIN containers c ON sm.container_id = c.id 
       WHERE sm.id = $1`,
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Scheduled move not found' });
    }
    
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching scheduled move:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create a new scheduled move
export const createScheduledMove = async (req: Request, res: Response) => {
  const { 
    container_id, 
    from_location, 
    to_location, 
    scheduled_time, 
    assigned_to, 
    notes, 
    reason 
  }: CreateScheduledMoveRequest = req.body;
  
  try {
    // Verify the container exists
    const containerCheck = await pool.query(
      'SELECT id FROM containers WHERE id = $1',
      [container_id]
    );
    
    if (containerCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Container not found' });
    }
    
    const result = await pool.query<ScheduledMove>(
      `INSERT INTO scheduled_moves 
       (container_id, from_location, to_location, scheduled_time, assigned_to, notes, reason, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
       RETURNING *`,
      [container_id, from_location, to_location, scheduled_time, assigned_to, notes, reason]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating scheduled move:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update a scheduled move
export const updateScheduledMove = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { 
    from_location, 
    to_location, 
    scheduled_time, 
    status, 
    assigned_to, 
    notes, 
    reason 
  }: UpdateScheduledMoveRequest = req.body;
  
  try {
    // Build dynamic update query
    const updateFields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;
    
    if (from_location !== undefined) {
      updateFields.push(`from_location = $${paramCount++}`);
      values.push(from_location);
    }
    if (to_location !== undefined) {
      updateFields.push(`to_location = $${paramCount++}`);
      values.push(to_location);
    }
    if (scheduled_time !== undefined) {
      updateFields.push(`scheduled_time = $${paramCount++}`);
      values.push(scheduled_time);
    }
    if (status !== undefined) {
      updateFields.push(`status = $${paramCount++}`);
      values.push(status);
      
      // If status is completed, set completed_at
      if (status === 'completed') {
        updateFields.push(`completed_at = NOW()`);
      }
    }
    if (assigned_to !== undefined) {
      updateFields.push(`assigned_to = $${paramCount++}`);
      values.push(assigned_to);
    }
    if (notes !== undefined) {
      updateFields.push(`notes = $${paramCount++}`);
      values.push(notes);
    }
    if (reason !== undefined) {
      updateFields.push(`reason = $${paramCount++}`);
      values.push(reason);
    }
    
    // Always update the updated_at field
    updateFields.push('updated_at = NOW()');
    
    if (updateFields.length === 1) { // Only updated_at field
      return res.status(400).json({ message: 'No fields to update' });
    }
    
    values.push(id); // Add ID for WHERE clause
    
    const result = await pool.query<ScheduledMove>(
      `UPDATE scheduled_moves 
       SET ${updateFields.join(', ')}
       WHERE id = $${paramCount}
       RETURNING *`,
      values
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Scheduled move not found' });
    }
    
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Error updating scheduled move:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Complete a scheduled move (also updates container location)
export const completeScheduledMove = async (req: Request, res: Response) => {
  const { id } = req.params;
  
  try {
    // Start transaction
    await pool.query('BEGIN');
    
    // Get the scheduled move details
    const moveResult = await pool.query<ScheduledMove>(
      'SELECT * FROM scheduled_moves WHERE id = $1 AND status = $2',
      [id, 'pending']
    );
    
    if (moveResult.rows.length === 0) {
      await pool.query('ROLLBACK');
      return res.status(404).json({ message: 'Pending scheduled move not found' });
    }
    
    const move = moveResult.rows[0];
    
    // Get container details for history entry
    const containerResult = await pool.query(
      'SELECT container_number FROM containers WHERE id = $1',
      [move.container_id]
    );
    
    const containerNumber = containerResult.rows[0]?.container_number;
    
    // Update container location
    await pool.query(
      'UPDATE containers SET location = $1, updated_at = NOW() WHERE id = $2',
      [move.to_location, move.container_id]
    );
    
    // Create movement history entry
    await pool.query(
      `INSERT INTO container_movement_history 
       (container_id, container_number, from_location, to_location, moved_at, reason, moved_by, notes)
       VALUES ($1, $2, $3, $4, NOW(), $5, $6, $7)`,
      [
        move.container_id,
        containerNumber,
        move.from_location,
        move.to_location,
        move.reason,
        move.assigned_to,
        move.notes
      ]
    );
    
    // Update scheduled move status
    const updatedMove = await pool.query<ScheduledMove>(
      `UPDATE scheduled_moves 
       SET status = 'completed', completed_at = NOW(), updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [id]
    );
    
    // Commit transaction
    await pool.query('COMMIT');
    
    res.status(200).json(updatedMove.rows[0]);
  } catch (error) {
    await pool.query('ROLLBACK');
    console.error('Error completing scheduled move:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete a scheduled move
export const deleteScheduledMove = async (req: Request, res: Response) => {
  const { id } = req.params;
  
  try {
    const result = await pool.query<ScheduledMove>(
      'DELETE FROM scheduled_moves WHERE id = $1 RETURNING *',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Scheduled move not found' });
    }
    
    res.status(200).json({ message: 'Scheduled move deleted successfully' });
  } catch (error) {
    console.error('Error deleting scheduled move:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
