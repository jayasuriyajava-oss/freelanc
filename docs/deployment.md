# Vercel Deployment Guide

## Required Environment Variables

For Vercel deployment, you must set the following environment variable:

### DATABASE_URL
- **Required**: Yes
- **Format**: PostgreSQL connection string
- **Example**: `postgresql://user:password@host:5432/database?schema=public`
- **How to get**: 
  - Neon: https://neon.tech (Free tier available)
  - Supabase: https://supabase.com (Free tier available)
  - Railway: https://railway.app
  - Any PostgreSQL hosting service

## Vercel Setup Steps

1. **Import your repository to Vercel**
   - Go to https://vercel.com/new
   - Import from GitHub: `jayasuriyajava-oss/LifeQuestAI`

2. **Configure Environment Variables**
   - Go to Project Settings → Environment Variables
   - Add `DATABASE_URL` with your PostgreSQL connection string
   - Click Save

3. **Deploy**
   - Click "Deploy"
   - Vercel will automatically build and deploy

4. **Run Database Migrations**
   - After deployment, you need to create the database schema
   - Connect to your PostgreSQL database and run:
   ```bash
   npx prisma db push
   ```
   - Or use the Prisma Studio:
   ```bash
   npx prisma studio
   ```

## Local Development

For local development with PostgreSQL:

```bash
# Install dependencies
npm install

# Set DATABASE_URL in your .env file
DATABASE_URL=postgresql://user:password@localhost:5432/lifequest

# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma db push

# Start dev server
npm run dev
```

## Database Migration from SQLite

The project was originally using SQLite. To migrate to PostgreSQL:

1. Set up a PostgreSQL database (Neon, Supabase, etc.)
2. Update `DATABASE_URL` environment variable
3. Run `npx prisma db push` to create the schema
4. (Optional) Migrate existing data from SQLite to PostgreSQL

## Build Configuration

The project uses lazy initialization for the database client to prevent build-time errors. This means:

- The build process does not require `DATABASE_URL`
- The database client is only initialized when actually needed at runtime
- This allows for successful builds on Vercel without database access during build

## Troubleshooting

### Build Fails with Prisma Error
If you see Prisma initialization errors during build:
- Ensure you're using the latest version of the code with lazy initialization
- Check that `src/lib/db.ts` uses the Proxy-based lazy loading

### Runtime Database Errors
If you see database errors at runtime:
- Verify `DATABASE_URL` is set in Vercel environment variables
- Ensure the connection string is valid
- Check that your PostgreSQL database is accessible

### Migration Issues
If migrations fail:
- Ensure you have the correct `DATABASE_URL`
- Run `npx prisma generate` first
- Use `npx prisma db push` for schema creation (simpler than migrations for initial setup)

## Additional Environment Variables (Optional)

The project may support additional environment variables in the future:

- `OPENAI_API_KEY` - For AI features
- `ANTHROPIC_API_KEY` - For Claude AI
- `GOOGLE_AI_API_KEY` - For Google AI
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` - For email features

These are not required for basic deployment but may be needed for specific features.
