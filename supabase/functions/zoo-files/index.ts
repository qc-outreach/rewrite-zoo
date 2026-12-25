import {createClient} from 'npm:@supabase/supabase-js@2.121.0';
import {handle} from './handler.mjs';

const key=JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}').default
  || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
if(!key)throw new Error('Storage access is not configured');
const admin=createClient(Deno.env.get('SUPABASE_URL')!,key,{
  auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}
});
const tagKey=crypto.subtle.importKey('raw',new TextEncoder().encode('zoo-rate-v1:'+key),
  {name:'HMAC',hash:'SHA-256'},false,['sign']);
Deno.serve(request=>handle(request,admin,tagKey));
