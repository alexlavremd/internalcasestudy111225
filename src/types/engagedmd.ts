/**
 * EngagedMD-specific types based on API v3 documentation
 */

export interface Program {
  id: string;
  name: string;
  description?: string;
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
  modules?: ProgramModule[];
}

export interface ProgramModule {
  id: string;
  name: string;
  type: string;
  order: number;
}

export interface Patient {
  id: string;
  external_id?: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  date_of_birth?: string;
  status: 'active' | 'inactive' | 'archived';
  created_at: string;
  updated_at: string;
  metadata?: Record<string, unknown>;
}

export interface CreatePatientRequest {
  external_id?: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  date_of_birth?: string;
  metadata?: Record<string, unknown>;
}

export interface UpdatePatientRequest {
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  status?: 'active' | 'inactive' | 'archived';
  metadata?: Record<string, unknown>;
}

export interface PatientAssignment {
  id: string;
  patient_id: string;
  program_id: string;
  status: 'assigned' | 'in_progress' | 'completed' | 'cancelled';
  assigned_at: string;
  completed_at?: string;
  progress_percentage: number;
}

export interface CreatePatientAssignmentRequest {
  patient_id: string;
  program_id: string;
  send_notification?: boolean;
}

