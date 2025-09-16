export type ScheduledMoveStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

export interface ScheduledMove {
  id: number;
  container_id: number;
  from_location: string;
  to_location: string;
  scheduled_time: string; // ISO timestamp
  status: ScheduledMoveStatus;
  assigned_to?: string;
  notes?: string;
  reason?: string;
  completed_at?: string; // ISO timestamp
  created_at: string; // ISO timestamp
  updated_at: string; // ISO timestamp
}

export interface CreateScheduledMoveRequest {
  container_id: number;
  from_location: string;
  to_location: string;
  scheduled_time: string;
  assigned_to?: string;
  notes?: string;
  reason?: string;
}

export interface UpdateScheduledMoveRequest {
  from_location?: string;
  to_location?: string;
  scheduled_time?: string;
  status?: ScheduledMoveStatus;
  assigned_to?: string;
  notes?: string;
  reason?: string;
}
