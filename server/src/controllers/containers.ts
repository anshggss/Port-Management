import { Request, Response } from 'express';
import { pool } from '../config/db';
import { Container } from '../models/container';

// Get all containers
export const getContainers = async (req: Request, res: Response) => {
  try {
    const result = await pool.query<Container>(
      'SELECT * FROM containers ORDER BY id ASC'
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error fetching containers:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get a single container by ID
export const getContainerById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const result = await pool.query<Container>(
      'SELECT * FROM containers WHERE id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Container not found' });
    }
    
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching container:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create a new container
export const createContainer = async (req: Request, res: Response) => {
  const { container_number, status, type, size, location } = req.body;
  
  try {
    const result = await pool.query<Container>(
      `INSERT INTO containers 
       (container_number, status, type, size, location, arrived_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
       RETURNING *`,
      [container_number, status, type, size, location]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating container:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update a container
export const updateContainer = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { container_number, status, type, size, location } = req.body;
  
  try {
    const result = await pool.query<Container>(
      `UPDATE containers 
       SET container_number = $1, status = $2, type = $3, 
           size = $4, location = $5, updated_at = NOW()
       WHERE id = $6
       RETURNING *`,
      [container_number, status, type, size, location, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Container not found' });
    }
    
    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Error updating container:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete a container
export const deleteContainer = async (req: Request, res: Response) => {
  const { id } = req.params;
  
  try {
    const result = await pool.query<Container>(
      'DELETE FROM containers WHERE id = $1 RETURNING *',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Container not found' });
    }
    
    res.status(200).json({ message: 'Container deleted successfully' });
  } catch (error) {
    console.error('Error deleting container:', error);
    res.status(500).json({ message: 'Server error' });
  }
};