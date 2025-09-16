import { Router } from 'express';
import {
  getScheduledMoves,
  getScheduledMovesByContainer,
  getUpcomingMoves,
  getScheduledMoveById,
  createScheduledMove,
  updateScheduledMove,
  completeScheduledMove,
  deleteScheduledMove,
} from '../controllers/scheduledMoves';

const router = Router();

// GET /api/scheduled-moves - Get all scheduled moves
router.get('/', getScheduledMoves);

// GET /api/scheduled-moves/upcoming - Get upcoming moves (next 48 hours)
router.get('/upcoming', getUpcomingMoves);

// GET /api/scheduled-moves/container/:containerId - Get scheduled moves for a specific container
router.get('/container/:containerId', getScheduledMovesByContainer);

// GET /api/scheduled-moves/:id - Get a single scheduled move
router.get('/:id', getScheduledMoveById);

// POST /api/scheduled-moves - Create a new scheduled move
router.post('/', createScheduledMove);

// PUT /api/scheduled-moves/:id - Update a scheduled move
router.put('/:id', updateScheduledMove);

// POST /api/scheduled-moves/:id/complete - Complete a scheduled move
router.post('/:id/complete', completeScheduledMove);

// DELETE /api/scheduled-moves/:id - Delete a scheduled move
router.delete('/:id', deleteScheduledMove);

export default router;
