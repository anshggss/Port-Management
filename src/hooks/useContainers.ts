import { useQuery, useMutation, useQueryClient, UseMutationResult } from '@tanstack/react-query';
import { Container } from '../types/container';
import {
  fetchContainers,
  fetchContainerById,
  createContainer,
  updateContainer,
  deleteContainer,
} from '../services/api';

const CONTAINERS_QUERY_KEY = 'containers';

// Create a custom abort controller for each query
const createAbortController = () => new AbortController();

// Helper to handle query cancellation
const withAbort = async <T>(
  queryFn: (signal?: AbortSignal) => Promise<T>,
  signal?: AbortSignal
): Promise<T> => {
  const controller = createAbortController();
  const abort = () => controller.abort();
  
  // If a signal was passed, listen for abort events
  if (signal) {
    signal.addEventListener('abort', abort);
  }
  
  try {
    return await queryFn(controller.signal);
  } finally {
    if (signal) {
      signal.removeEventListener('abort', abort);
    }
  }
};

interface UseContainersReturn {
  containers: Container[];
  isLoading: boolean;
  error: Error | null;
  useContainer: (id: string) => {
    data: Container | undefined;
    isLoading: boolean;
    error: Error | null;
  };
  createContainer: (data: Omit<Container, 'id' | 'arrivedAt' | 'departedAt'>) => Promise<Container>;
  updateContainer: (params: { id: string; data: Partial<Container> }) => Promise<Container>;
  deleteContainer: (id: string) => Promise<void>;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  createError: Error | null;
  updateError: Error | null;
  deleteError: Error | null;
}

export const useContainers = (): UseContainersReturn => {
  const queryClient = useQueryClient();

  // Fetch all containers with cancellation support
  const {
    data: containers = [],
    isLoading,
    error,
  } = useQuery<Container[], Error>({
    queryKey: [CONTAINERS_QUERY_KEY],
    queryFn: ({ signal }) => withAbort(
      (abortSignal) => fetchContainers(abortSignal),
      signal
    ),
  });

  // Fetch a single container by ID with cancellation support
  const useContainer = (id: string) => {
    const { data, isLoading: isLoadingContainer, error: containerError } = useQuery<Container, Error>({
      queryKey: [CONTAINERS_QUERY_KEY, id],
      queryFn: ({ signal }) => withAbort(
        (abortSignal) => fetchContainerById(id, abortSignal),
        signal
      ),
      enabled: !!id,
    });

    return {
      data,
      isLoading: isLoadingContainer,
      error: containerError,
    };
  };

  // Create a new container
  const {
    mutateAsync: createContainerAsync,
    isPending: isCreating,
    error: createError,
  } = useMutation<Container, Error, Omit<Container, 'id' | 'arrivedAt' | 'departedAt'>>({
    mutationFn: (data) => withAbort(
      (signal) => createContainer(data, signal)
    ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CONTAINERS_QUERY_KEY] });
    },
  });

  // Update an existing container
  const {
    mutateAsync: updateContainerAsync,
    isPending: isUpdating,
    error: updateError,
  } = useMutation<Container, Error, { id: string; data: Partial<Container> }>({
    mutationFn: ({ id, data }) => withAbort(
      (signal) => updateContainer(id, data, signal)
    ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CONTAINERS_QUERY_KEY] });
    },
  });

  // Delete a container
  const {
    mutateAsync: deleteContainerAsync,
    isPending: isDeleting,
    error: deleteError,
  } = useMutation<void, Error, string>({
    mutationFn: (id) => withAbort(
      (signal) => deleteContainer(id, signal)
    ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CONTAINERS_QUERY_KEY] });
    },
  });

  return {
    containers,
    isLoading,
    error: error || null,
    useContainer,
    createContainer: createContainerAsync,
    updateContainer: (params: { id: string; data: Partial<Container> }) => updateContainerAsync(params),
    deleteContainer: deleteContainerAsync,
    isCreating,
    isUpdating,
    isDeleting,
    createError,
    updateError,
    deleteError,
  };
};
