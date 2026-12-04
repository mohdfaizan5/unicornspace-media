-- Rating = average of every KPI score across ALL review rounds.
-- Revision iterations = number of times a video was sent back.

create view public.video_stats as
select
  v.id as video_id,
  v.primary_editor_id,
  v.status,
  v.approved_at,
  (select avg(rr.score) from public.review_ratings rr where rr.video_id = v.id) as overall_rating,
  (select count(*) from public.reviews r where r.video_id = v.id) as review_rounds,
  (select count(*) from public.reviews r where r.video_id = v.id and r.decision = 'revisions') as revision_iterations
from public.videos v;

-- All-time figures. For date filters, aggregate video_stats with a WHERE on approved_at.
create view public.editor_stats as
select
  p.user_id as editor_id,
  count(s.video_id) as assigned,
  count(s.video_id) filter (where s.status = 'approved') as approved,
  count(s.video_id) filter (where s.status in ('scripting', 'editing', 'in_review')) as in_progress,
  count(s.video_id) filter (where s.status = 'revisions') as awaiting_revisions,
  avg(s.overall_rating) as avg_rating,
  avg(s.revision_iterations) filter (where s.review_rounds > 0) as avg_revisions
from public.profiles p
left join public.video_stats s on s.primary_editor_id = p.user_id
where p.role = 'editor' and p.status = 'approved'
group by p.user_id;
