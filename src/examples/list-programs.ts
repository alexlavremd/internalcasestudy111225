/**
 * Example: List Programs
 * Simple example showing how to fetch and display programs
 */

import { EngagedMDClient } from '../clients/EngagedMDClient';
import { getConfig } from '../config';

async function listPrograms(): Promise<void> {
  try {
    // Initialize client
    const config = getConfig();
    const client = new EngagedMDClient(config.engagedMd);

    // Fetch programs
    console.log('Fetching programs...\n');
    const response = await client.listPrograms({ page: 1, per_page: 20 });

    // Display results
    console.log(`Found ${response.data.data?.length || 0} programs:\n`);
    
    response.data.data?.forEach((program, index) => {
      console.log(`${index + 1}. ${program.name}`);
      console.log(`   ID: ${program.id}`);
      console.log(`   Status: ${program.status}`);
      console.log(`   Created: ${new Date(program.created_at).toLocaleDateString()}`);
      console.log('');
    });

    if (response.data.pagination) {
      console.log('Pagination Info:');
      console.log(`  Total: ${response.data.pagination.total}`);
      console.log(`  Page: ${response.data.pagination.page}/${response.data.pagination.total_pages}`);
    }
  } catch (error) {
    console.error('Error fetching programs:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  listPrograms();
}

export { listPrograms };

