import { Router, Request, Response } from 'express';
import { Pool } from 'pg';

const router = Router();

// Database connection (you might want to move this to a shared db file)
const pool = new Pool({
  user: process.env.DB_USER || 'admin55',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'port_management',
  password: process.env.DB_PASSWORD || 'portmanagement123',
  port: parseInt(process.env.DB_PORT || '5432'),
});

// GET /api/movement-history - Get all movement history
router.get('/', async (req: Request, res: Response) => {
  try {
    const { container_id, limit = 50, offset = 0 } = req.query;
    
    let query = `
      SELECT 
        id,
        container_id,
        container_number,
        from_location,
        to_location,
        moved_at,
        reason,
        moved_by,
        notes,
        created_at,
        updated_at
      FROM container_movement_history
    `;
    
    const queryParams: any[] = [];
    
    if (container_id) {
      query += ` WHERE container_id = $1`;
      queryParams.push(container_id);
      query += ` ORDER BY moved_at DESC LIMIT $2 OFFSET $3`;
      queryParams.push(limit, offset);
    } else {
      query += ` ORDER BY moved_at DESC LIMIT $1 OFFSET $2`;
      queryParams.push(limit, offset);
    }
    
    const result = await pool.query(query, queryParams);
    
    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length
    });
  } catch (error) {
    console.error('Error fetching movement history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch movement history',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// GET /api/movement-history/:id - Get specific movement history entry
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      `SELECT 
        id,
        container_id,
        container_number,
        from_location,
        to_location,
        moved_at,
        reason,
        moved_by,
        notes,
        created_at,
        updated_at
      FROM container_movement_history 
      WHERE id = $1`,
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Movement history entry not found'
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error fetching movement history entry:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch movement history entry',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// POST /api/movement-history - Create new movement history entry
router.post('/', async (req: Request, res: Response) => {
  try {
    const {
      container_id,
      container_number,
      from_location,
      to_location,
      moved_at = new Date(),
      reason,
      moved_by,
      notes
    } = req.body;
    
    // Validate required fields
    if (!container_id || !container_number || !to_location) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: container_id, container_number, to_location'
      });
    }
    
    const result = await pool.query(
      `INSERT INTO container_movement_history 
        (container_id, container_number, from_location, to_location, moved_at, reason, moved_by, notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *`,
      [container_id, container_number, from_location, to_location, moved_at, reason, moved_by, notes]
    );
    
    res.status(201).json({
      success: true,
      data: result.rows[0],
      message: 'Movement history entry created successfully'
    });
  } catch (error) {
    console.error('Error creating movement history entry:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create movement history entry',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// GET /api/movement-history/container/:container_id - Get movement history for specific container
router.get('/container/:container_id', async (req: Request, res: Response) => {
  try {
    const { container_id } = req.params;
    const { limit = 20, offset = 0 } = req.query;
    
    const result = await pool.query(
      `SELECT 
        id,
        container_id,
        container_number,
        from_location,
        to_location,
        moved_at,
        reason,
        moved_by,
        notes,
        created_at,
        updated_at
      FROM container_movement_history 
      WHERE container_id = $1
      ORDER BY moved_at DESC
      LIMIT $2 OFFSET $3`,
      [container_id, limit, offset]
    );
    
    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length
    });
  } catch (error) {
    console.error('Error fetching container movement history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch container movement history',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// PUT /api/movement-history/:id - Update movement history entry
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      container_id,
      container_number,
      from_location,
      to_location,
      moved_at,
      reason,
      moved_by,
      notes
    } = req.body;
    
    const result = await pool.query(
      `UPDATE container_movement_history 
      SET 
        container_id = COALESCE($1, container_id),
        container_number = COALESCE($2, container_number),
        from_location = COALESCE($3, from_location),
        to_location = COALESCE($4, to_location),
        moved_at = COALESCE($5, moved_at),
        reason = COALESCE($6, reason),
        moved_by = COALESCE($7, moved_by),
        notes = COALESCE($8, notes),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $9
      RETURNING *`,
      [container_id, container_number, from_location, to_location, moved_at, reason, moved_by, notes, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Movement history entry not found'
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0],
      message: 'Movement history entry updated successfully'
    });
  } catch (error) {
    console.error('Error updating movement history entry:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update movement history entry',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// DELETE /api/movement-history/:id - Delete movement history entry
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      'DELETE FROM container_movement_history WHERE id = $1 RETURNING *',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Movement history entry not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Movement history entry deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting movement history entry:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete movement history entry',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;
