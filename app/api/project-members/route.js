import { supabaseServerClient } from '@supabase/ssr';

export async function GET(request) {
    const url = new URL(request.url);
    const searchParams = url.searchParams;
    const projectId = searchParams.get('projectId');

    if(!projectId){
        return new Response(JSON.stringify({error: 'Missing projectId'}), {status: 400});
    }
    const supabase = supabaseServerClient({ request });
    const {data: { user } } = await supabase.auth.getUser();
    if (!user) {
    return new Response(JSON.stringify({ error: '401 Unauthorized' }), { status: 401 });
    }

    const { data: membership, error: membershipError } = await supabase
    .from('project_members')
    .select('*')
    .eq('project_id', projectId)
    .eq('user_id', user.id)
    .single();

    if (membershipError || !membership) {
    return new Response(JSON.stringify({ error: '403 Forbidden: Not a project member' }), { status: 403 });
    }

    const { data: members, error: membersError } = await supabase
    .from('project_members')
    .select('user_id, role, added_at')
    .eq('project_id', projectId);

    if (membersError) {
    return new Response(JSON.stringify({ error: 'Error fetching members' }), { status: 500 });
    }

    return new Response(JSON.stringify({ members }), { status: 200 });
}

export async function POST(request) {
    const body = await request.json();
    const { projectId, userId, role } = body;

    if (!projectId || !userId || !role) {
    return new Response(JSON.stringify({ error: 'Missing information' }), { status: 400 });
    }

    const supabase = supabaseServerClient({ request });
    const {data: { user } } = await supabase.auth.getUser();
    if (!user) {
    return new Response(JSON.stringify({ error: '401 Unauthorized' }), { status: 401 });
    }

    const { data: membership, error: membershipError } = await supabase
    .from('project_members')
    .select('*')
    .eq('project_id', projectId)
    .eq('user_id', user.id)
    .single();

    if (membershipError || !membership) {
    return new Response(JSON.stringify({ error: '403 Forbidden: Not a project member' }), { status: 403 });
    }
    
    if(membership.role !== 'admin' && membership.role !== 'owner'){
    return new Response(JSON.stringify({ error: '403 Forbidden: Only owner or admin can add members' }), { status: 403 });
    }

    const { data: newMember, error: insertError } = await supabase
    .from('project_members')
    .insert({
        project_id: projectId,
        user_id: userId,
        role: role,
    })
    .single();

    if (insertError) {
    return new Response(JSON.stringify({ error: '403 Forbidden: Not a project member' }), { status: 403 });
    }
    return new Response(JSON.stringify({ newMember }), { status: 201 });
}

