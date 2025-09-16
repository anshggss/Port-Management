export type ContainerStatus = 'arrived' | 'in_transit' | 'customs_hold' | 'delivered' | 'available';
export type ContainerType = 'standard' | 'refrigerated' | 'hazardous' | 'oversized';
export type ContainerSize = '20ft' | '40ft' | '45ft';

export interface Container {
  id: number;
  container_number: string;
  status: ContainerStatus;
  type: ContainerType;
  size: ContainerSize;
  location: string;
  destination?: string;
  weight?: number;
  arrived_at: string;
  updated_at: string;
  created_at: string;
  departed_at?: string;
  scheduled_moves?: ScheduledMove[];
  history?: ContainerHistory[];
}

export interface ScheduledMove {
  id: number;
  container_id: number;
  from_location: string;
  to_location: string;
  scheduled_time: string; // ISO timestamp
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  assigned_to?: string;
  notes?: string;
  reason?: string;
  completed_at?: string; // ISO timestamp
  created_at: string; // ISO timestamp
  updated_at: string; // ISO timestamp
  container_number?: string; // Added by JOIN in API
}

export interface ContainerHistory {
  id: number;
  container_id: number;
  timestamp: string;
  status: ContainerStatus;
  location: string;
  notes: string;
  created_at: string;
}
