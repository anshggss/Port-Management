import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// Define the movement history interface to match the API response
export interface MovementHistory {
  id: number;
  container_id: number;
  container_number: string;
  from_location: string | null;
  to_location: string;
  moved_at: string; // ISO timestamp
  reason: string | null;
  moved_by: string | null;
  notes: string | null;
  created_at: string; // ISO timestamp
  updated_at: string; // ISO timestamp
}

// API response wrapper
interface MovementHistoryResponse {
  success: boolean;
  data: MovementHistory[];
  count: number;
}

// Helper function to parse dates in API responses
const parseDates = (data: MovementHistory[]): MovementHistory[] => {
  return data.map(item => ({
    ...item,
    moved_at: item.moved_at ? new Date(item.moved_at).toISOString() : item.moved_at,
    created_at: item.created_at ? new Date(item.created_at).toISOString() : item.created_at,
    updated_at: item.updated_at ? new Date(item.updated_at).toISOString() : item.updated_at,
  }));
};

// Fetch all movement history
export const fetchMovementHistory = async (signal?: AbortSignal): Promise<MovementHistory[]> => {
  const response = await fetch(`${API_BASE_URL}/movement-history`, {
    signal,
    headers: { 'Content-Type': 'application/json' },
  });
  
  if (!response.ok) {
    throw new Error(`Failed to fetch movement history: ${response.status} ${response.statusText}`);
  }
  
  const result: MovementHistoryResponse = await response.json();
  return parseDates(result.data);
};

// Fetch movement history for a specific container
export const fetchMovementHistoryByContainer = async (
  containerId: number,
  signal?: AbortSignal
): Promise<MovementHistory[]> => {
  const response = await fetch(`${API_BASE_URL}/movement-history/container/${containerId}`, {
    signal,
    headers: { 'Content-Type': 'application/json' },
  });
  
  if (!response.ok) {
    throw new Error(`Failed to fetch container movement history: ${response.status} ${response.statusText}`);
  }
  
  const result: MovementHistoryResponse = await response.json();
  return parseDates(result.data);
};

// Create new movement history entry
export const createMovementHistory = async (
  movementData: Omit<MovementHistory, 'id' | 'created_at' | 'updated_at'>,
  signal?: AbortSignal
): Promise<MovementHistory> => {
  const response = await fetch(`${API_BASE_URL}/movement-history`, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(movementData),
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to create movement history');
  }
  
  const result = await response.json();
  return result.data;
};

// Main hook for movement history
export const useMovementHistory = () => {
  const queryClient = useQueryClient();
  
  // Fetch all movement history
  const {
    data: movementHistory = [],
    isLoading,
    error,
    refetch,
  } = useQuery<MovementHistory[], Error>({
    queryKey: ['movement-history'],
    queryFn: ({ signal }) => fetchMovementHistory(signal),
  });
  
  // Create movement history mutation
  const {
    mutateAsync: createHistory,
    isPending: isCreating,
    error: createError,
  } = useMutation<
    MovementHistory,
    Error,
    Omit<MovementHistory, 'id' | 'created_at' | 'updated_at'>
  >({
    mutationFn: (data) => createMovementHistory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['movement-history'] });
    },
  });
  
  return {
    movementHistory,
    isLoading,
    error,
    refetch,
    createHistory,
    isCreating,
    createError,
  };
};

// Hook for container-specific movement history
export const useContainerMovementHistory = (containerId?: number) => {
  const {
    data: containerMovementHistory = [],
    isLoading: isLoadingContainer,
    error: containerError,
  } = useQuery<MovementHistory[], Error>({
    queryKey: ['movement-history', 'container', containerId],
    queryFn: ({ signal }) => 
      containerId ? fetchMovementHistoryByContainer(containerId, signal) : Promise.resolve([]),
    enabled: !!containerId,
  });
  
  return {
    containerMovementHistory,
    isLoadingContainer,
    containerError,
  };
};
