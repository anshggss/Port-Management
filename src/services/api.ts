import { Container } from '../types/container';

// Using Vite's environment variables
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// Helper function to parse dates in API responses
const parseDates = (data: unknown): unknown => {
  if (!data || typeof data !== 'object') return data;
  
  // Handle arrays
  if (Array.isArray(data)) {
    return data.map(item => parseDates(item));
  }
  
  // Handle objects
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    // Check for date strings (ISO format)
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        result[key] = date;
        continue;
      }
    }
    
    // Recursively parse nested objects and arrays
    if (value && typeof value === 'object') {
      result[key] = parseDates(value);
    } else {
      result[key] = value;
    }
  }
  
  return result;
};

// Create a controller for request cancellation
let abortController: AbortController | null = null;

// Fetch all containers with request cancellation support
export const fetchContainers = async (signal?: AbortSignal): Promise<Container[]> => {
  // Cancel any ongoing request
  if (abortController) {
    abortController.abort();
  }
  
  abortController = new AbortController();
  const currentSignal = signal || abortController.signal;
  
  try {
    const response = await fetch(`${API_BASE_URL}/containers`, {
      signal: currentSignal,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch containers: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    return parseDates(data);
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      console.log('Request was aborted');
      return [];
    }
    console.error('Error fetching containers:', error);
    throw error;
  } finally {
    if (!signal) {
      abortController = null;
    }
  }
};

// Fetch a single container by ID with request cancellation support
export const fetchContainerById = async (id: string, signal?: AbortSignal): Promise<Container> => {
  try {
    const response = await fetch(`${API_BASE_URL}/containers/${id}`, {
      signal,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch container: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    return parseDates(data);
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      console.log('Request was aborted');
      throw new Error('Request was cancelled');
    }
    console.error(`Error fetching container ${id}:`, error);
    throw error;
  }
};

// Create a new container
export const createContainer = async (containerData: Omit<Container, 'id' | 'arrivedAt' | 'updatedAt'>, signal?: AbortSignal): Promise<Container> => {
  try {
    const response = await fetch(`${API_BASE_URL}/containers`, {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(containerData, (key, value) => {
        // Convert Date objects to ISO strings for the API
        if (value instanceof Date) {
          return value.toISOString();
        }
        return value;
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Failed to create container');
    }
    
    const data = await response.json();
    return parseDates(data);
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      console.log('Request was aborted');
      throw new Error('Request was cancelled');
    }
    console.error('Error creating container:', error);
    throw error;
  }
};

// Update an existing container
export const updateContainer = async (id: string, containerData: Partial<Container>, signal?: AbortSignal): Promise<Container> => {
  try {
    const response = await fetch(`${API_BASE_URL}/containers/${id}`, {
      method: 'PUT',
      signal,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(containerData, (key, value) => {
        // Convert Date objects to ISO strings for the API
        if (value instanceof Date) {
          return value.toISOString();
        }
        return value;
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Failed to update container ${id}`);
    }
    
    const data = await response.json();
    return parseDates(data);
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      console.log('Request was aborted');
      throw new Error('Request was cancelled');
    }
    console.error(`Error updating container ${id}:`, error);
    throw error;
  }
};

// Delete a container
export const deleteContainer = async (id: string, signal?: AbortSignal): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/containers/${id}`, {
      method: 'DELETE',
      signal,
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Failed to delete container ${id}`);
    }
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      console.log('Request was aborted');
      throw new Error('Request was cancelled');
    }
    console.error(`Error deleting container ${id}:`, error);
    throw error;
  }
};
