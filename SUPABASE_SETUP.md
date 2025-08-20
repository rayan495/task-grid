# Supabase Database Setup Guide

This guide will help you set up the database tables for your Task Manager app in Supabase.

## Prerequisites

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Get your project URL and anon key from the project settings

## Environment Variables

Add these to your `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Database Setup

### Step 1: Run the SQL Schema

1. Go to your Supabase project dashboard
2. Navigate to the **SQL Editor** tab
3. Copy the contents of `supabase-schema.sql`
4. Paste it into the SQL editor and click **Run**

### Step 2: Verify Tables

After running the SQL, you should see these tables in your **Table Editor**:

- **profiles** - User profiles (extends auth.users)
- **categories** - Task categories
- **tasks** - Main tasks table

## Table Structure

### Profiles Table

- `id` - UUID (references auth.users)
- `email` - User email
- `full_name` - User's full name
- `avatar_url` - Profile picture URL
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

### Categories Table

- `id` - UUID primary key
- `user_id` - References profiles.id
- `name` - Category name
- `color` - Category color (hex)
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

### Tasks Table

- `id` - UUID primary key
- `user_id` - References profiles.id
- `category_id` - References categories.id (optional)
- `title` - Task title
- `description` - Task description
- `status` - 'pending', 'in_progress', or 'completed'
- `priority` - 'low', 'medium', or 'high'
- `due_date` - Due date (optional)
- `completed_at` - Completion timestamp (optional)
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

## Security Features

The schema includes:

- **Row Level Security (RLS)** - Users can only access their own data
- **Automatic user profile creation** - When a user signs up, a profile is automatically created
- **Automatic timestamps** - `updated_at` is automatically updated on record changes

## Testing the Setup

You can test the setup by:

1. Creating a user through Supabase Auth
2. Checking that a profile is automatically created
3. Adding categories and tasks through your app

## Next Steps

After setting up the database:

1. Update your app to use the new tables
2. Implement authentication with Supabase Auth
3. Create CRUD operations for tasks and categories

## Troubleshooting

- If you get permission errors, make sure RLS policies are properly set up
- If user profiles aren't created automatically, check the trigger function
- If you need to reset the database, you can drop all tables and re-run the schema
