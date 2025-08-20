import { supabaseServerClient } from '@supabase/ssr';

export async function PUT(request) {
    const url = new URL(request.url);
    const pathSegments = url.pathname.split('/');
    const memberId = pathSegments[pathSegments.length - 1];

    const body = await request.json();
    const { role } = body;

    if (!memberId || !role) {
    return new Response(JSON.stringify({ error: 'Missing information' }), { status: 400 });
    }

    const supabase = supabaseServerClient({ request });
    const {data: { user } } = await supabase.auth.getUser();
    if (!user) {
    return new Response(JSON.stringify({ error: '401 Unauthorized' }), { status: 401 });
    }

    const { data: memberData, error: memberError } = await supabase
    .from('project_members')
    .select('project_id')
    .eq('id', memberId)
    .single();

    if (memberError || !memberData) {
    return new Response(JSON.stringify({ error: 'Member not found' }), { status: 404 });
    }
    
    const { data: membership, error: membershipError } = await supabase
    .from('project_members')
    .select('role')
    .eq('project_id', memberData.project_id)
    .eq('user_id', user.id)
    .single();

    if (membershipError || !membership) {
    return new Response(JSON.stringify({ error: '403 Forbidden: Not a project member' }), { status: 403 });
    }

    if (membership.role !== 'admin' && membership.role !== 'owner') {
    return new Response(JSON.stringify({ error: '403 Forbidden: Only owner or admin can update roles' }), { status: 403 });
    }

    const { data: updatedMember, error: updateError } = await supabase
    .from('project_members')
    .update({ role })
    .eq('id', memberId)
    .single();

    if (updateError) {
    return new Response(JSON.stringify({ error: 'Failed to update member role' }), { status: 500 });
    }

    return new Response(JSON.stringify({ member: updatedMember }), { status: 200 });
}

export async function DELETE(request) {
    const url = new URL(request.url);
    const pathSegments = url.pathname.split('/');
    const memberId = pathSegments[pathSegments.length - 1];

    if (!memberId) {
        return new Response(JSON.stringify({ error: 'Missing member ID' }), { status: 400 });
    }

    const supabase = supabaseServerClient({ request });
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return new Response(JSON.stringify({ error: '401 Unauthorized' }), { status: 401 });
    }

    const { data: memberToDelete, error: memberFetchError } = await supabase
        .from('project_members')
        .select('project_id, user_id')
        .eq('id', memberId)
        .single();

    if (memberFetchError || !memberToDelete) {
        return new Response(JSON.stringify({ error: 'Member not found' }), { status: 404 });
    }

    const { data: requestingUserMembership, error: membershipError } = await supabase
        .from('project_members')
        .select('role')
        .eq('project_id', memberToDelete.project_id)
        .eq('user_id', user.id)
        .single();

    if (membershipError || !requestingUserMembership) {
        return new Response(JSON.stringify({ error: '403 Forbidden: Not a project member' }), { status: 403 });
    }

    if (requestingUserMembership.role !== 'admin' && requestingUserMembership.role !== 'owner') {
        return new Response(JSON.stringify({ error: '403 Forbidden: Only owner or admin can remove members' }), { status: 403 });
    }

    if (memberToDelete.user_id === user.id) {
        return new Response(JSON.stringify({ error: 'Cannot remove yourself from the project' }), { status: 403 });
    }

    const { error: deleteError } = await supabase
        .from('project_members')
        .delete()
        .eq('id', memberId);

    if (deleteError) {
        return new Response(JSON.stringify({ error: 'Failed to delete member' }), { status: 500 });
    }

    return new Response(JSON.stringify({ success: true, message: 'Member removed' }), { status: 200 });
}