import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, 'Content-Type': 'application/json' },
});

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const vapidPublicKey = Deno.env.get('VAPID_PUBLIC_KEY');
    const vapidPrivateKey = Deno.env.get('VAPID_PRIVATE_KEY');
    const vapidSubject = Deno.env.get('VAPID_SUBJECT') || 'mailto:admin@arus.app';

    if (!supabaseUrl || !anonKey || !serviceRoleKey || !vapidPublicKey || !vapidPrivateKey) {
      return json({ status: 'failed', error: 'Push service configuration is incomplete.' }, 500);
    }

    const authHeader = req.headers.get('Authorization') || '';
    const token = authHeader.replace(/^Bearer\s+/i, '');
    if (!token) return json({ error: 'Authentication required.' }, 401);

    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await authClient.auth.getUser(token);
    if (authError || !authData.user) return json({ error: 'Invalid session.' }, 401);

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: profile, error: profileError } = await adminClient
      .from('profiles').select('id, role').eq('id', authData.user.id).maybeSingle();
    if (profileError || profile?.role !== 'admin') return json({ error: 'Admin access required.' }, 403);

    const input = await req.json();
    const level = String(input.level || '').toUpperCase();
    if (!['WASPADA', 'SIAGA', 'BAHAYA'].includes(level)) {
      return json({ error: 'Invalid alert level.' }, 400);
    }
    const alertId = String(input.alertId || '').slice(0, 100);
    const title = String(input.title || `ARUS — ${level}`).slice(0, 120);
    const body = String(input.body || 'Buka ARUS untuk melihat detail peringatan.').slice(0, 1000);
    const url = String(input.url || '/?page=alerts');
    const timestamp = input.timestamp || new Date().toISOString();

    // Send only to accounts whose profile role is user and who opted in on this device.
    const { data: residentProfiles, error: residentsError } = await adminClient
      .from('profiles').select('id').eq('role', 'user');
    if (residentsError) throw residentsError;
    const residentIds = (residentProfiles || []).map((item) => item.id).filter(Boolean);
    if (!residentIds.length) return json({ status: 'no_subscribers', sent: 0, failed: 0, subscriptions: 0 });

    const { data: subscriptions, error: subscriptionsError } = await adminClient
      .from('push_subscriptions')
      .select('id, user_id, endpoint, p256dh, auth')
      .in('user_id', residentIds);
    if (subscriptionsError) throw subscriptionsError;
    if (!subscriptions?.length) return json({ status: 'no_subscribers', sent: 0, failed: 0, subscriptions: 0 });

    webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
    const payload = JSON.stringify({
      alertId,
      level,
      title,
      body,
      url,
      timestamp,
      tag: alertId ? `arus-alert-${alertId}` : `arus-${Date.now()}`,
    });

    let sent = 0;
    let failed = 0;
    const expiredIds: string[] = [];

    await Promise.all(subscriptions.map(async (subscription) => {
      try {
        await webpush.sendNotification({
          endpoint: subscription.endpoint,
          keys: { p256dh: subscription.p256dh, auth: subscription.auth },
        }, payload, {
          TTL: 300,
          urgency: level === 'BAHAYA' ? 'high' : level === 'SIAGA' ? 'normal' : 'low',
        });
        sent += 1;
      } catch (error) {
        failed += 1;
        const statusCode = Number((error as { statusCode?: number })?.statusCode || 0);
        if (statusCode === 404 || statusCode === 410) expiredIds.push(subscription.id);
        console.error('Push provider error:', statusCode || 'unknown');
      }
    }));

    if (expiredIds.length) {
      await adminClient.from('push_subscriptions').delete().in('id', expiredIds);
    }

    return json({
      status: sent > 0 ? 'sent' : 'failed',
      sent,
      failed,
      subscriptions: subscriptions.length,
      expiredRemoved: expiredIds.length,
      note: 'Accepted by push services; this does not confirm that a person saw or read the notification.',
    });
  } catch (error) {
    console.error('send-push-notification failed:', error);
    return json({ status: 'failed', error: 'Unable to process push notification.' }, 500);
  }
});
