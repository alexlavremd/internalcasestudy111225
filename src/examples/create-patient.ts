/**
 * Example: Create Patient
 * Simple example showing how to create a new patient
 */

import { EngagedMDClient } from '../clients/EngagedMDClient';
import { getConfig } from '../config';
import { CreatePatientRequest } from '../types/engagedmd';

async function createPatient(): Promise<void> {
  try {
    // Initialize client
    const config = getConfig();
    const client = new EngagedMDClient(config.engagedMd);

    // Prepare patient data
    const patientData: CreatePatientRequest = {
      first_name: 'John',
      last_name: 'Smith',
      email: `john.smith.${Date.now()}@example.com`,
      phone: '+1-555-0100',
      date_of_birth: '1985-03-20',
      external_id: `DEMO-${Date.now()}`,
      metadata: {
        source: 'API Example',
        created_by: 'Demo Script',
      },
    };

    console.log('Creating patient with data:');
    console.log(JSON.stringify(patientData, null, 2));
    console.log('');

    // Create patient
    const response = await client.createPatient(patientData);

    // Display result
    console.log('✅ Patient created successfully!\n');
    console.log('Patient Details:');
    console.log(`  ID: ${response.data.id}`);
    console.log(`  Name: ${response.data.first_name} ${response.data.last_name}`);
    console.log(`  Email: ${response.data.email}`);
    console.log(`  Status: ${response.data.status}`);
    console.log(`  Created: ${new Date(response.data.created_at).toLocaleString()}`);
    
    if (response.data.metadata) {
      console.log('\n  Metadata:');
      console.log(`  ${JSON.stringify(response.data.metadata, null, 2)}`);
    }
  } catch (error) {
    console.error('Error creating patient:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  createPatient();
}

export { createPatient };

