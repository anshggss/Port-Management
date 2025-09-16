import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ScheduledMove } from '../types/container';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// Helper function to parse dates in API responses
const parseDates = (data: unknown): unknown => {
  if (!data || typeof data !== 'object') return data;
  
  if (Array.isArray(data)) {
    return data.map(item => parseDates(item));
  }
  
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        result[key] = date;
        continue;
      }
    }
    
    if (value && typeof value === 'object') {
      result[key] = parseDates(value);
    } else {
      result[key] = value;
    }
  }
  
  return result;
};

// Fetch all scheduled moves
export const fetchScheduledMoves = async (signal?: AbortSignal): Promise<ScheduledMove[]> => {
  const response = await fetch(`${API_BASE_URL}/scheduled-moves`, {
    signal,
    headers: { 'Content-Type': 'application/json' },
  });
  
  if (!response.ok) {
    throw new Error(`Failed to fetch scheduled moves: ${response.status} ${response.statusText}`);
  }
  
  const data = await response.json();
  return parseDates(data) as ScheduledMove[];
};

// Fetch upcoming moves (next 48 hours)
export const fetchUpcomingMoves = async (signal?: AbortSignal): Promise<ScheduledMove[]> => {
  const response = await fetch(`${API_BASE_URL}/scheduled-moves/upcoming`, {
    signal,
    headers: { 'Content-Type': 'application/json' },
  });
  
  if (!response.ok) {
    throw new Error(`Failed to fetch upcoming moves: ${response.status} ${response.statusText}`);
  }
  
  const data = await response.json();
  return parseDates(data) as ScheduledMove[];
};

// Fetch scheduled moves for a specific container
export const fetchScheduledMovesByContainer = async (
  containerId: number,
  signal?: AbortSignal
): Promise<ScheduledMove[]> => {
  const response = await fetch(`${API_BASE_URL}/scheduled-moves/container/${containerId}`, {
    signal,
    headers: { 'Content-Type': 'application/json' },
  });
  
  if (!response.ok) {
    throw new Error(`Failed to fetch container moves: ${response.status} ${response.statusText}`);
  }
  
  const data = await response.json();
  return parseDates(data) as ScheduledMove[];
};

// Create a new scheduled move
export const createScheduledMove = async (
  moveData: Omit<ScheduledMove, 'id' | 'created_at' | 'updated_at' | 'completed_at' | 'container_number'>,
  signal?: AbortSignal
): Promise<ScheduledMove> => {
  const response = await fetch(`${API_BASE_URL}/scheduled-moves`, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...moveData,
      scheduled_time: typeof moveData.scheduled_time === 'object' 
        ? (moveData.scheduled_time as Date).toISOString()
        : moveData.scheduled_time
    }),
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to create scheduled move');
  }
  
  const data = await response.json();
  return parseDates(data) as ScheduledMove;
};

// Update a scheduled move
export const updateScheduledMove = async (
  id: number,
  moveData: Partial<Omit<ScheduledMove, 'id' | 'container_id' | 'created_at' | 'updated_at' | 'container_number'>>,
  signal?: AbortSignal
): Promise<ScheduledMove> => {
  const response = await fetch(`${API_BASE_URL}/scheduled-moves/${id}`, {
    method: 'PUT',
    signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...moveData,
      scheduled_time: moveData.scheduled_time && typeof moveData.scheduled_time === 'object'
        ? (moveData.scheduled_time as Date).toISOString()
        : moveData.scheduled_time
    }),
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Failed to update scheduled move ${id}`);
  }
  
  const data = await response.json();
  return parseDates(data) as ScheduledMove;
};

// Complete a scheduled move
export const completeScheduledMove = async (id: number, signal?: AbortSignal): Promise<ScheduledMove> => {
  const response = await fetch(`${API_BASE_URL}/scheduled-moves/${id}/complete`, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json' },
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Failed to complete scheduled move ${id}`);
  }
  
  const data = await response.json();
  return parseDates(data) as ScheduledMove;
};

// Delete a scheduled move
export const deleteScheduledMove = async (id: number, signal?: AbortSignal): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/scheduled-moves/${id}`, {
    method: 'DELETE',
    signal,
    headers: { 'Content-Type': 'application/json' },
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Failed to delete scheduled move ${id}`);
  }
};

// Main hook for scheduled moves
export const useScheduledMoves = () => {
  const queryClient = useQueryClient();
  
  // Fetch all scheduled moves
  const {
    data: scheduledMoves = [],
    isLoading,
    error,
  } = useQuery<ScheduledMove[], Error>({
    queryKey: ['scheduled-moves'],
    queryFn: ({ signal }) => fetchScheduledMoves(signal),
  });
  
  // Fetch upcoming moves
  const {
    data: upcomingMoves = [],
    isLoading: isLoadingUpcoming,
    error: upcomingError,
  } = useQuery<ScheduledMove[], Error>({
    queryKey: ['scheduled-moves', 'upcoming'],
    queryFn: ({ signal }) => fetchUpcomingMoves(signal),
  });
  
  // Create scheduled move mutation
  const {
    mutateAsync: createMove,
    isPending: isCreating,
    error: createError,
  } = useMutation<
    ScheduledMove,
    Error,
    Omit<ScheduledMove, 'id' | 'created_at' | 'updated_at' | 'completed_at' | 'container_number'>
  >({
    mutationFn: (data) => createScheduledMove(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-moves'] });
      queryClient.invalidateQueries({ queryKey: ['containers'] });
    },
  });
  
  // Update scheduled move mutation
  const {
    mutateAsync: updateMove,
    isPending: isUpdating,
    error: updateError,
  } = useMutation<
    ScheduledMove,
    Error,
    { id: number; data: Partial<Omit<ScheduledMove, 'id' | 'container_id' | 'created_at' | 'updated_at' | 'container_number'>> }
  >({
    mutationFn: ({ id, data }) => updateScheduledMove(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-moves'] });
      queryClient.invalidateQueries({ queryKey: ['containers'] });
    },
  });
  
  // Complete scheduled move mutation
  const {
    mutateAsync: completeMove,
    isPending: isCompleting,
    error: completeError,
  } = useMutation<ScheduledMove, Error, number>({
    mutationFn: (id) => completeScheduledMove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-moves'] });
      queryClient.invalidateQueries({ queryKey: ['containers'] });
      queryClient.invalidateQueries({ queryKey: ['movement-history'] });
    },
  });
  
  // Delete scheduled move mutation
  const {
    mutateAsync: deleteMove,
    isPending: isDeleting,
    error: deleteError,
  } = useMutation<void, Error, number>({
    mutationFn: (id) => deleteScheduledMove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-moves'] });
      queryClient.invalidateQueries({ queryKey: ['containers'] });
    },
  });
  
  return {
    scheduledMoves,
    upcomingMoves,
    isLoading,
    isLoadingUpcoming,
    error,
    upcomingError,
    createMove,
    updateMove,
    completeMove,
    deleteMove,
    isCreating,
    isUpdating,
    isCompleting,
    isDeleting,
    createError,
    updateError,
    completeError,
    deleteError,
  };
};
