-- 0003_add_fk_indexes
-- Covering indexes for foreign keys flagged by the performance advisor (INFO level).
create index if not exists opportunity_skills_skill_id_idx on public.opportunity_skills (skill_id);
create index if not exists opportunity_tags_tag_id_idx on public.opportunity_tags (tag_id);
create index if not exists plans_opportunity_id_idx on public.plans (opportunity_id);
create index if not exists profile_interests_tag_id_idx on public.profile_interests (tag_id);
create index if not exists profile_skills_skill_id_idx on public.profile_skills (skill_id);
