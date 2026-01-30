-- Create the rendering_jobs table (Updated for AI Video Factory)
create table if not exists rendering_jobs (
  id uuid default gen_random_uuid() primary key,
  status text check (status in ('pending', 'script_generation', 'visual_generation', 'audio_generation', 'rendering', 'completed', 'failed')) default 'pending',
  progress integer default 0,
  input_data jsonb default '{}'::jsonb,
  metadata jsonb default '{}'::jsonb,
  output_url text,
  error_message text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table rendering_jobs enable row level security;

-- Drop existing policies if they exist
drop policy if exists "Allow public insert" on rendering_jobs;
drop policy if exists "Allow public select" on rendering_jobs;
drop policy if exists "Allow public update" on rendering_jobs;

-- Create policies
create policy "Allow public insert" on rendering_jobs for insert with check (true);
create policy "Allow public select" on rendering_jobs for select using (true);
create policy "Allow public update" on rendering_jobs for update using (true);

-- Create index for faster status queries
create index if not exists idx_rendering_jobs_status on rendering_jobs(status);
create index if not exists idx_rendering_jobs_created_at on rendering_jobs(created_at desc);
