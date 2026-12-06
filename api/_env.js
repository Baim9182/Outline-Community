const clean=v=>String(v||'').trim().replace(/^["']+|["']+$/g,'').trim();
const pick=(...k)=>{for(const x of k){const v=clean(process.env[x]);if(v)return v}return''};
let S=pick('SUPABASE_URL','NEXT_PUBLIC_SUPABASE_URL','VITE_SUPABASE_URL','PUBLIC_SUPABASE_URL');
if(S&&!/^https?:\/\//i.test(S))S='https://'+S;
S=S.replace(/\/+$/,'').replace(/\/(rest|auth|storage)\/v1.*$/i,'');
module.exports={S,clean,pick,
A:pick('SUPABASE_ANON_KEY','NEXT_PUBLIC_SUPABASE_ANON_KEY','VITE_SUPABASE_ANON_KEY','SUPABASE_KEY','SUPABASE_PUBLISHABLE_KEY','NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'),
K:pick('SUPABASE_SERVICE_KEY','SUPABASE_SERVICE_ROLE_KEY','SUPABASE_SECRET_KEY')};
