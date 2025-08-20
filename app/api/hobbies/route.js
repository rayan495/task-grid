import { createClient as createSupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export async function POST(request) {
    try {
        const body = await request.json();
        const { hobbies } = body;


        const accessToken = request.headers.get('authorization')?.replace('Bearer ', '');

        if (!accessToken) {
            return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
        }


        const supabase = createSupabaseClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
            auth: {

                autoRefreshToken: false,
                persistSession: false,
                detectSessionInUrl: false,
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            },
        });


        const { data: { user }, error: userError } = await supabase.auth.getUser(accessToken);
        if (userError || !user) {
            return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
        }

        const userId = user.id;


        const insertData = hobbies.map(hobbyId => ({ user_id: userId, hobby_id: hobbyId }));


        const { error: insertError } = await supabase
            .from('user_hobbies')
            .insert(insertData);

        if (insertError) {
            throw insertError;
        }

        return new Response(JSON.stringify({ message: "Hobbies saved" }), { status: 200 });
    } catch (error) {
        console.error('API POST /api/hobbies error:', error);
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
}
