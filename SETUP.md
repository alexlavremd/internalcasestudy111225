# Quick Setup Guide

This guide will help you get the EngagedMD API Integration POC up and running in minutes.

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Configure Environment

```bash
cp env.example .env
```

Then edit `.env` with your credentials:

```env
ENGAGEDMD_API_URL=https://gp.engagedmd.com/ext-api/v3
ENGAGEDMD_API_KEY=your_actual_api_key_here
```

## Step 3: Run the Demo

```bash
npm run dev
```

This will run the comprehensive demo showing:
- Listing programs (GET endpoint)
- Creating patients (POST endpoint)
- Error handling examples

## Troubleshooting

### Missing Environment Variables Error

If you see: `Missing required environment variables: ENGAGEDMD_API_KEY`

**Solution:** Make sure you've created a `.env` file (not `env.example`) and added your API key.

### TypeScript Compilation Errors

**Solution:** Run `npm install` to ensure all dependencies are installed.

### API Authentication Errors

If you see 401/403 errors:

**Solution:** Verify your API key is correct and has the necessary permissions.

## What's Included

✅ TypeScript Node.js project with strict type checking  
✅ Base API client with retry logic and error handling  
✅ EngagedMD client with 2 endpoint integrations  
✅ Type-safe request/response models  
✅ Configuration management with validation  
✅ Three demonstration examples  
✅ Architecture documentation  
✅ Comprehensive README  

## Next Steps

1. Review [README.md](README.md) for detailed usage examples
2. Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for scaling strategies
3. Explore the code in `src/` directory
4. Try modifying the examples to test different scenarios

## File Overview

| File | Purpose |
|------|---------|
| `src/clients/BaseApiClient.ts` | Foundation for all API clients |
| `src/clients/EngagedMDClient.ts` | EngagedMD-specific implementation |
| `src/examples/demo.ts` | Comprehensive demonstration |
| `src/config/index.ts` | Configuration management |
| `src/types/*.ts` | TypeScript type definitions |
| `docs/ARCHITECTURE.md` | Scaling and architecture details |

## Support

For questions about this POC, refer to the main [README.md](README.md) or review the inline code documentation.

