# EngagedMD API Integration POC

A proof-of-concept integration with the EngagedMD External API v3, demonstrating scalable patterns for healthcare API integrations using Node.js and TypeScript.

## Overview

This project showcases a production-ready approach to building API integrations, featuring:

- **Type-Safe API Client** with TypeScript
- **Robust Error Handling** with automatic retries and exponential backoff
- **Scalable Architecture** using the Adapter Pattern
- **Comprehensive Logging** for debugging and monitoring
- **Authentication Management** with secure credential handling

### Integrated Endpoints

1. **GET /programs** - Lists educational programs with pagination support
2. **POST /patients** - Creates new patient records with validation

## Prerequisites

- **Node.js** >= 18.0.0
- **npm** or **yarn**
- EngagedMD API credentials (API key)

## Installation

1. **Clone the repository:**

```bash
git clone <repository-url>
cd eng-manager
```

2. **Install dependencies:**

```bash
npm install
```

3. **Configure environment variables:**

```bash
cp env.example .env
```

Edit `.env` and add your EngagedMD API credentials:

```env
ENGAGEDMD_API_URL=https://gp.engagedmd.com/ext-api/v3
ENGAGEDMD_API_KEY=your_actual_api_key_here

LOG_LEVEL=info
RETRY_ATTEMPTS=3
RETRY_DELAY_MS=1000
REQUEST_TIMEOUT_MS=30000
```

## Usage

### Running the Full Demo

The comprehensive demo script demonstrates both endpoints with error handling:

```bash
npm run dev
```

Or build and run:

```bash
npm run demo
```

### Running Individual Examples

**List Programs:**

```bash
npx ts-node src/examples/list-programs.ts
```

**Create Patient:**

```bash
npx ts-node src/examples/create-patient.ts
```

### Using in Your Code

```typescript
import { EngagedMDClient, getConfig } from './src';

// Initialize client
const config = getConfig();
const client = new EngagedMDClient(config.engagedMd);

// List programs
const programs = await client.listPrograms({ page: 1, per_page: 10 });
console.log(programs.data);

// Create a patient
const patient = await client.createPatient({
  first_name: 'Jane',
  last_name: 'Doe',
  email: 'jane.doe@example.com',
  phone: '+1-555-0123',
});
console.log(patient.data);
```

## Example API Responses

### Programs List Response

```json
{
  "status": 200,
  "statusText": "OK",
  "totalPrograms": 3,
  "programs": [
    {
      "id": "prog_abc123",
      "name": "IVF Education Program",
      "status": "active",
      "created_at": "2024-01-15T10:30:00Z"
    },
    {
      "id": "prog_def456",
      "name": "Fertility Preservation",
      "status": "active",
      "created_at": "2024-02-20T14:45:00Z"
    }
  ],
  "pagination": {
    "total": 15,
    "page": 1,
    "per_page": 10,
    "total_pages": 2
  }
}
```

### Create Patient Response

```json
{
  "status": 201,
  "statusText": "Created",
  "patient": {
    "id": "pat_xyz789",
    "external_id": "EXT-1699450123",
    "first_name": "Jane",
    "last_name": "Doe",
    "email": "jane.doe.1699450123@example.com",
    "phone": "+1-555-0123",
    "date_of_birth": "1990-05-15",
    "status": "active",
    "created_at": "2024-11-08T15:22:03Z",
    "updated_at": "2024-11-08T15:22:03Z",
    "metadata": {
      "source": "POC Demo",
      "demo_timestamp": "2024-11-08T15:22:03.456Z"
    }
  }
}
```

## Project Structure

```
eng-manager/
├── src/
│   ├── clients/
│   │   ├── BaseApiClient.ts      # Base client with retry logic
│   │   └── EngagedMDClient.ts    # EngagedMD-specific implementation
│   ├── config/
│   │   └── index.ts              # Configuration management
│   ├── types/
│   │   ├── api.ts                # Common API types
│   │   └── engagedmd.ts          # EngagedMD-specific types
│   ├── utils/
│   │   ├── errors.ts             # Custom error classes
│   │   └── logger.ts             # Logging utility
│   ├── examples/
│   │   ├── demo.ts               # Comprehensive demo
│   │   ├── list-programs.ts      # Program listing example
│   │   └── create-patient.ts     # Patient creation example
│   └── index.ts                  # Public API exports
├── docs/
│   └── ARCHITECTURE.md           # Architecture documentation
├── package.json
├── tsconfig.json
├── env.example
└── README.md
```

## Key Features

### 1. Type-Safe API Client

All API responses are fully typed, providing excellent IDE autocomplete and compile-time error checking:

```typescript
const response = await client.listPrograms();
// response.data is typed as PaginatedResponse<Program>
response.data.data.forEach(program => {
  console.log(program.name); // TypeScript knows 'name' exists
});
```

### 2. Automatic Retry Logic

Failed requests are automatically retried with exponential backoff:

- Configurable retry attempts (default: 3)
- Exponential backoff delay
- Retries on network errors and 5xx responses
- No retry on client errors (4xx)

### 3. Comprehensive Error Handling

Custom error classes for different scenarios:

- `AuthenticationError` - Invalid credentials
- `ValidationError` - Invalid request data
- `NotFoundError` - Resource not found
- `RateLimitError` - Rate limit exceeded
- `ApiClientError` - General API errors

### 4. Request/Response Logging

All API interactions are logged with configurable log levels:

```
[2024-11-08T15:22:03.456Z] [INFO] Fetching programs list { page: 1, per_page: 10 }
[2024-11-08T15:22:03.789Z] [DEBUG] Request: GET /programs
[2024-11-08T15:22:04.123Z] [DEBUG] Response: 200 /programs
[2024-11-08T15:22:04.124Z] [INFO] Successfully fetched 3 programs
```

## Architecture

This POC demonstrates the **Adapter Pattern** for scalable integrations. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for:

- Scaling strategy for 5+ integrations
- Recommended patterns (Message Bus, API Gateway, Circuit Breaker)
- Team roles and responsibilities
- Security considerations
- Future enhancements

## Development

### Build the Project

```bash
npm run build
```

Output will be in the `dist/` directory.

### Run Tests

```bash
npm test
```

### Linting

```bash
npm run lint
```

## Error Handling Examples

### Client-Side Validation

```typescript
try {
  await client.createPatient({
    first_name: '',  // Invalid: empty name
    last_name: 'Smith',
    email: 'invalid-email',  // Invalid: bad format
  });
} catch (error) {
  // Validation error caught before API call
  console.error(error.message);
  // "Patient validation failed: First name is required, Valid email is required"
}
```

### API Error Handling

```typescript
try {
  await client.getProgram('invalid-id');
} catch (error) {
  if (error instanceof NotFoundError) {
    console.log('Program not found');
  } else if (error instanceof AuthenticationError) {
    console.log('Check your API credentials');
  }
}
```

## Configuration Options

All configuration is managed via environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `ENGAGEDMD_API_URL` | Base URL for EngagedMD API | Required |
| `ENGAGEDMD_API_KEY` | API authentication key | Required |
| `LOG_LEVEL` | Logging level (debug, info, warn, error) | `info` |
| `RETRY_ATTEMPTS` | Number of retry attempts for failed requests | `3` |
| `RETRY_DELAY_MS` | Initial delay between retries (ms) | `1000` |
| `REQUEST_TIMEOUT_MS` | Request timeout in milliseconds | `30000` |

## Next Steps / Future Enhancements

- [ ] Add comprehensive unit and integration tests
- [ ] Implement webhook receiver for real-time events
- [ ] Add caching layer for frequently accessed data
- [ ] Create OpenAPI/Swagger documentation
- [ ] Implement rate limit tracking and warnings
- [ ] Add metrics and monitoring (Prometheus/Grafana)
- [ ] Support additional EngagedMD endpoints
- [ ] Implement GraphQL wrapper for unified API
- [ ] Add CI/CD pipeline configuration
- [ ] Docker containerization

## Contributing

This is a proof-of-concept project. For production use, consider:

1. Adding comprehensive test coverage
2. Implementing proper secret management
3. Setting up monitoring and alerting
4. Adding API rate limit handling
5. Implementing audit logging for HIPAA compliance

## License

MIT

## Contact

For questions or feedback about this POC, please reach out to the integration team.

