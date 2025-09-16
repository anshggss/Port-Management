import { Router } from 'express';
import {
  getContainers,
  getContainerById,
  createContainer,
  updateContainer,
  deleteContainer,
} from '../controllers/containers';

const router = Router();

// GET /api/containers - Get all containers
router.get('/', getContainers);

// GET /api/containers/:id - Get a single container
router.get('/:id', getContainerById);

// POST /api/containers - Create a new container
router.post('/', createContainer);

// PUT /api/containers/:id - Update a container
router.put('/:id', updateContainer);

// DELETE /api/containers/:id - Delete a container
router.delete('/:id', deleteContainer);

export default router;