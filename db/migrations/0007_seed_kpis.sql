insert into public.kpis (name)
values ('SFX'), ('Cuts'), ('Background Music'), ('Overall Flow'), ('Storytelling'), ('Overall Vibe')
on conflict do nothing;
