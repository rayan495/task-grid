

-- 🔹 Create the profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
    full_name TEXT,
    username TEXT UNIQUE NOT NULL,
    user_type TEXT CHECK (
        user_type IN ('normal', 'premium')
    ) DEFAULT 'normal',
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone ('utc', now())
);

-- 🔹 Enable RLS and Policies for profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can access their own profile" ON public.profiles FOR ALL USING (auth.uid () = id);

CREATE POLICY "Allow all users to read usernames" ON public.profiles FOR
SELECT USING (true);

-- 🔹 Trigger function to create profile on sign-up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, username, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'username', 'user_' || LEFT(NEW.id::text, 8)),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  );
  RETURN NEW;
END;
$$;


DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

-- 🔧 Projects Table
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    owner_id UUID REFERENCES auth.users ON DELETE CASCADE,
    start_date DATE,
    end_date DATE,
    tech_stack TEXT[],
    created_at TIMESTAMPTZ DEFAULT timezone('utc', now())
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "User owns project" ON projects FOR ALL USING (auth.uid () = owner_id);

-- 👥 Project Members Table
CREATE TABLE IF NOT EXISTS project_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    project_id UUID NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
    role TEXT CHECK (
        role IN ('owner', 'admin', 'member')
    ) DEFAULT 'member',
    added_at TIMESTAMPTZ DEFAULT timezone ('utc', now()),
    UNIQUE (project_id, user_id)
);

ALTER TABLE project_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow viewing if member of project" ON project_members FOR
SELECT USING (user_id = auth.uid ());

CREATE POLICY "Allow inserting if you're the user" ON project_members FOR
INSERT
WITH
    CHECK (user_id = auth.uid ());

CREATE POLICY "Allow role update if you're owner or admin" ON project_members FOR
UPDATE USING (
    EXISTS (
        SELECT 1
        FROM project_members AS pm
        WHERE
            pm.project_id = project_members.project_id
            AND pm.user_id = auth.uid ()
            AND pm.role IN ('owner', 'admin')
    )
);

-- 🧩 Tasks Table
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4 (),
    project_id UUID REFERENCES projects (id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'todo',
    priority TEXT DEFAULT 'medium',
    due_date DATE,
    created_at TIMESTAMPTZ DEFAULT timezone ('utc', now())
);

ALTER TABLE tasks ALTER COLUMN project_id DROP NOT NULL;

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "User owns task" ON tasks FOR ALL USING (
    project_id IS NULL
    AND user_id = auth.uid ()
)
WITH
    CHECK (
        project_id IS NULL
        AND user_id = auth.uid ()
    );