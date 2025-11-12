/**
 * Comprehensive demonstration of EngagedMD API Integration
 * This script shows how to use both endpoints with proper error handling
 */

import { EngagedMDClient } from '../clients/EngagedMDClient';
import { getConfig } from '../config';
import { logger } from '../utils/logger';
import { ApiClientError } from '../utils/errors';

/**
 * Pretty prints API responses
 */
function printResponse(title: string, data: unknown): void {
  console.log('\n' + '='.repeat(60));
  console.log(title);
  console.log('='.repeat(60));
  console.log(JSON.stringify(data, null, 2));
  console.log('='.repeat(60) + '\n');
}

/**
 * Demonstrates listing programs (GET endpoint)
 */
async function demonstrateListPrograms(client: EngagedMDClient): Promise<void> {
  console.log('\n📋 DEMONSTRATION 1: Listing Programs (GET /programs)');
  console.log('This demonstrates READ operations with pagination support.\n');

  try {
    // Fetch programs with pagination
    const response = await client.listPrograms({ page: 1, per_page: 10 });

    printResponse('Programs Response', {
      status: response.status,
      statusText: response.statusText,
      totalPrograms: response.data.data?.length || 0,
      programs: response.data.data?.map((p) => ({
        id: p.id,
        name: p.name,
        status: p.status,
        created_at: p.created_at,
      })),
      pagination: response.data.pagination,
    });

    // If we have programs, get details of the first one
    if (response.data.data && response.data.data.length > 0) {
      const firstProgram = response.data.data[0];
      console.log(`\n🔍 Fetching details for program: ${firstProgram.name}`);
      
      const programDetail = await client.getProgram(firstProgram.id);
      printResponse(`Program Detail: ${firstProgram.name}`, programDetail.data);
    }
  } catch (error) {
    if (error instanceof ApiClientError) {
      console.error(`❌ API Error: ${error.message} (Status: ${error.status})`);
      if (error.details) {
        console.error('Details:', error.details);
      }
    } else {
      console.error('❌ Unexpected error:', error);
    }
  }
}

/**
 * Demonstrates creating a patient (POST endpoint)
 */
async function demonstrateCreatePatient(client: EngagedMDClient): Promise<void> {
  console.log('\n👤 DEMONSTRATION 2: Creating a Patient (POST /patients)');
  console.log('This demonstrates WRITE operations with validation.\n');

  try {
    // Create a new patient with sample data
    const newPatient = {
      first_name: 'Jane',
      last_name: 'Doe',
      email: `jane.doe.${Date.now()}@example.com`, // Unique email to avoid conflicts
      phone: '+1-555-0123',
      date_of_birth: '1990-05-15',
      external_id: `EXT-${Date.now()}`,
      metadata: {
        source: 'POC Demo',
        demo_timestamp: new Date().toISOString(),
      },
    };

    console.log('Creating patient with data:');
    console.log(JSON.stringify(newPatient, null, 2));

    const response = await client.createPatient(newPatient);

    printResponse('Created Patient Response', {
      status: response.status,
      statusText: response.statusText,
      patient: response.data,
    });

    // Demonstrate updating the patient
    if (response.data.id) {
      console.log(`\n✏️  Updating patient: ${response.data.id}`);
      
      const updateData = {
        phone: '+1-555-9999',
        metadata: {
          ...newPatient.metadata,
          updated: true,
          updated_at: new Date().toISOString(),
        },
      };

      const updateResponse = await client.updatePatient(response.data.id, updateData);
      printResponse('Updated Patient Response', {
        status: updateResponse.status,
        patient: updateResponse.data,
      });
    }
  } catch (error) {
    if (error instanceof ApiClientError) {
      console.error(`❌ API Error: ${error.message} (Status: ${error.status})`);
      if (error.details) {
        console.error('Details:', error.details);
      }
    } else {
      console.error('❌ Unexpected error:', error);
    }
  }
}

/**
 * Demonstrates validation error handling
 */
async function demonstrateValidationErrors(client: EngagedMDClient): Promise<void> {
  console.log('\n⚠️  DEMONSTRATION 3: Validation Error Handling');
  console.log('This demonstrates client-side validation.\n');

  try {
    // Attempt to create a patient with invalid data
    const invalidPatient = {
      first_name: '',
      last_name: 'Smith',
      email: 'invalid-email', // Invalid email format
    };

    console.log('Attempting to create patient with invalid data:');
    console.log(JSON.stringify(invalidPatient, null, 2));

    await client.createPatient(invalidPatient);
  } catch (error) {
    console.log('\n✅ Validation error caught successfully:');
    if (error instanceof Error) {
      console.log(`Error: ${error.message}`);
    }
  }
}

/**
 * Main demo function
 */
async function main(): Promise<void> {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║     EngagedMD API Integration - POC Demonstration          ║');
  console.log('╚════════════════════════════════════════════════════════════╝');

  try {
    // Load configuration
    const config = getConfig();
    logger.info('Configuration loaded successfully');

    // Initialize EngagedMD client
    const client = new EngagedMDClient(config.engagedMd);
    console.log('\n✅ EngagedMD Client initialized successfully\n');

    // Run demonstrations
    await demonstrateListPrograms(client);
    await demonstrateCreatePatient(client);
    await demonstrateValidationErrors(client);

    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║              Demo completed successfully! ✨               ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');
  } catch (error) {
    console.error('\n❌ Demo failed:', error);
    
    if (error instanceof Error && error.message.includes('Missing required environment variables')) {
      console.log('\n💡 TIP: Make sure you have created a .env file with the required configuration.');
      console.log('   Copy env.example to .env and fill in your API credentials:\n');
      console.log('   cp env.example .env\n');
    }
    
    process.exit(1);
  }
}

// Run the demo if this file is executed directly
if (require.main === module) {
  main();
}

export { main };

