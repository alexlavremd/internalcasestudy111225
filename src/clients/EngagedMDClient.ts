/**
 * EngagedMD API Client
 * Integrates with EngagedMD External API v3
 */

import { BaseApiClient } from './BaseApiClient';
import { ApiConfig, ApiResponse, PaginatedResponse, PaginationParams } from '../types/api';
import {
  Program,
  Patient,
  CreatePatientRequest,
  UpdatePatientRequest,
} from '../types/engagedmd';
import { logger } from '../utils/logger';

export class EngagedMDClient extends BaseApiClient {
  constructor(config: ApiConfig) {
    super(config);
    logger.info('EngagedMD Client initialized');
  }

  /**
   * ENDPOINT 1 (GET): List all programs
   * Demonstrates READ operations with pagination
   * 
   * @param params - Pagination parameters (page, per_page)
   * @returns Promise with list of programs
   */
  async listPrograms(params?: PaginationParams): Promise<ApiResponse<PaginatedResponse<Program>>> {
    logger.info('Fetching programs list', params);
    
    try {
      const response = await this.get<PaginatedResponse<Program>>('/programs', params);
      
      logger.info(`Successfully fetched ${response.data.data?.length || 0} programs`);
      return response;
    } catch (error) {
      logger.error('Failed to fetch programs:', error);
      throw error;
    }
  }

  /**
   * Get a specific program by ID
   * 
   * @param programId - The unique identifier of the program
   * @returns Promise with program details
   */
  async getProgram(programId: string): Promise<ApiResponse<Program>> {
    logger.info(`Fetching program: ${programId}`);
    
    try {
      const response = await this.get<Program>(`/programs/${programId}`);
      
      logger.info(`Successfully fetched program: ${response.data.name}`);
      return response;
    } catch (error) {
      logger.error(`Failed to fetch program ${programId}:`, error);
      throw error;
    }
  }

  /**
   * ENDPOINT 2 (POST): Create a new patient
   * Demonstrates WRITE operations with request validation
   * 
   * @param patientData - Patient information
   * @returns Promise with created patient data
   */
  async createPatient(patientData: CreatePatientRequest): Promise<ApiResponse<Patient>> {
    logger.info('Creating new patient', {
      email: patientData.email,
      name: `${patientData.first_name} ${patientData.last_name}`,
    });

    // Validate required fields
    this.validatePatientData(patientData);

    try {
      const response = await this.post<Patient>('/patients', patientData);
      
      logger.info(`Successfully created patient with ID: ${response.data.id}`);
      return response;
    } catch (error) {
      logger.error('Failed to create patient:', error);
      throw error;
    }
  }

  /**
   * List all patients with optional pagination
   * 
   * @param params - Pagination parameters
   * @returns Promise with list of patients
   */
  async listPatients(params?: PaginationParams): Promise<ApiResponse<PaginatedResponse<Patient>>> {
    logger.info('Fetching patients list', params);
    
    try {
      const response = await this.get<PaginatedResponse<Patient>>('/patients', params);
      
      logger.info(`Successfully fetched ${response.data.data?.length || 0} patients`);
      return response;
    } catch (error) {
      logger.error('Failed to fetch patients:', error);
      throw error;
    }
  }

  /**
   * Get a specific patient by ID
   * 
   * @param patientId - The unique identifier of the patient
   * @returns Promise with patient details
   */
  async getPatient(patientId: string): Promise<ApiResponse<Patient>> {
    logger.info(`Fetching patient: ${patientId}`);
    
    try {
      const response = await this.get<Patient>(`/patients/${patientId}`);
      
      logger.info(`Successfully fetched patient: ${response.data.email}`);
      return response;
    } catch (error) {
      logger.error(`Failed to fetch patient ${patientId}:`, error);
      throw error;
    }
  }

  /**
   * Update an existing patient
   * 
   * @param patientId - The unique identifier of the patient
   * @param patientData - Updated patient information
   * @returns Promise with updated patient data
   */
  async updatePatient(
    patientId: string,
    patientData: UpdatePatientRequest
  ): Promise<ApiResponse<Patient>> {
    logger.info(`Updating patient: ${patientId}`, patientData);

    try {
      const response = await this.put<Patient>(`/patients/${patientId}`, patientData);
      
      logger.info(`Successfully updated patient: ${patientId}`);
      return response;
    } catch (error) {
      logger.error(`Failed to update patient ${patientId}:`, error);
      throw error;
    }
  }

  /**
   * Validates patient data before making API calls
   * 
   * @param data - Patient data to validate
   * @throws ValidationError if data is invalid
   */
  private validatePatientData(data: CreatePatientRequest): void {
    const errors: string[] = [];

    if (!data.first_name || data.first_name.trim().length === 0) {
      errors.push('First name is required');
    }

    if (!data.last_name || data.last_name.trim().length === 0) {
      errors.push('Last name is required');
    }

    if (!data.email || !this.isValidEmail(data.email)) {
      errors.push('Valid email is required');
    }

    if (errors.length > 0) {
      throw new Error(`Patient validation failed: ${errors.join(', ')}`);
    }
  }

  /**
   * Simple email validation
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}

