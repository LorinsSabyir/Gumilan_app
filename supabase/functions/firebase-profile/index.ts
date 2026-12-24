import { createClient } from 'npm:@supabase/supabase-js@2.121.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (request.method !== 'POST') {
    return Response.json(
      { error: 'Method not allowed' },
      { status: 405, headers: corsHeaders },
    );
  }

  const authorization = request.headers.get('Authorization');
  const idToken = authorization?.replace(/^Bearer\s+/i, '').trim();
  const firebaseApiKey = Deno.env.get('FIREBASE_API_KEY');
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!idToken) {
    return Response.json(
      { error: 'Missing Firebase ID token' },
      { status: 401, headers: corsHeaders },
    );
  }

  if (!firebaseApiKey || !supabaseUrl || !serviceRoleKey) {
    return Response.json(
      { error: 'Server Firebase or Supabase configuration is missing' },
      { status: 500, headers: corsHeaders },
    );
  }

  const lookupResponse = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseApiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    },
  );

  if (!lookupResponse.ok) {
    return Response.json(
      { error: 'Invalid Firebase ID token' },
      { status: 401, headers: corsHeaders },
    );
  }

  const lookup = await lookupResponse.json();
  const firebaseUser = lookup.users?.[0];

  if (!firebaseUser?.localId) {
    return Response.json(
      { error: 'Firebase user not found' },
      { status: 401, headers: corsHeaders },
    );
  }

  const body = await request.json();
  const fullName =
    typeof body.fullName === 'string'
      ? body.fullName.trim()
      : '';
  const email =
    typeof firebaseUser.email === 'string'
      ? firebaseUser.email.trim().toLowerCase()
      : '';

  if (!email) {
    return Response.json(
      { error: 'Firebase email is missing' },
      { status: 400, headers: corsHeaders },
    );
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);
  const now = new Date().toISOString();

  const { error } = await supabase
    .from('profiles')
    .upsert(
      {
        firebase_uid: firebaseUser.localId,
        email,
        full_name: fullName,
        last_login_at: now,
        updated_at: now,
      },
      { onConflict: 'firebase_uid' },
    );

  if (error) {
    console.error(error);
    return Response.json(
      { error: 'Unable to store Firebase profile in Supabase' },
      { status: 500, headers: corsHeaders },
    );
  }

  return Response.json(
    { success: true },
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
  );
});
