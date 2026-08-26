// Read access to the curated catalog (skills, tags, opportunities). Read-only by RLS design.
import type { OpportunityFacts } from '@/domain/types';
import type { Tables } from './database.types';
import type { DbClient } from './supabase-server';

export type SkillRow = Tables<'skills'>;
export type TagRow = Tables<'interest_tags'>;
export type OpportunityRow = Tables<'opportunities'>;
export type SourceRow = Tables<'opportunity_sources'>;

interface SkillLink {
  skill_id: string;
  weight: number;
  is_required: boolean;
}
interface TagLink {
  tag_id: string;
}

export interface OpportunityWithFacts {
  row: OpportunityRow;
  facts: OpportunityFacts;
}

export interface OpportunityDetail extends OpportunityWithFacts {
  skills: Array<{ skillId: string; nameAr: string; weight: number; isRequired: boolean }>;
  tags: Array<{ tagId: string; nameAr: string }>;
  sources: SourceRow[];
}

function toFacts(row: OpportunityRow, skills: SkillLink[], tags: TagLink[]): OpportunityFacts {
  return {
    id: row.id,
    category: row.category,
    capitalBand: row.capital_band,
    timeToFirstRevenueDays: row.time_to_first_revenue_days,
    minHoursPerWeek: row.min_hours_per_week,
    difficulty: row.difficulty,
    riskLevel: row.risk_level,
    marketScope: row.market_scope,
    skills: skills.map((s) => ({ skillId: s.skill_id, weight: s.weight, isRequired: s.is_required })),
    tagIds: tags.map((t) => t.tag_id),
  };
}

export async function listSkills(db: DbClient): Promise<SkillRow[]> {
  const { data, error } = await db.from('skills').select('*').order('category').order('name_ar');
  if (error) throw error;
  return data;
}

export async function listTags(db: DbClient): Promise<TagRow[]> {
  const { data, error } = await db.from('interest_tags').select('*').order('name_ar');
  if (error) throw error;
  return data;
}

export async function listActiveOpportunities(db: DbClient): Promise<OpportunityWithFacts[]> {
  const { data, error } = await db
    .from('opportunities')
    .select('*, opportunity_skills(skill_id, weight, is_required), opportunity_tags(tag_id)')
    .eq('is_active', true)
    .order('title_ar');
  if (error) throw error;

  return data.map((item) => {
    const { opportunity_skills, opportunity_tags, ...row } = item;
    return { row, facts: toFacts(row, opportunity_skills, opportunity_tags) };
  });
}

export async function getOpportunityBySlug(db: DbClient, slug: string): Promise<OpportunityDetail | null> {
  const { data, error } = await db
    .from('opportunities')
    .select('*, opportunity_skills(skill_id, weight, is_required), opportunity_tags(tag_id), opportunity_sources(*)')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();
  if (error) throw error;
  if (data === null) return null;

  const { opportunity_skills, opportunity_tags, opportunity_sources, ...row } = data;
  const [skills, tags] = await Promise.all([listSkills(db), listTags(db)]);
  const skillName = new Map(skills.map((s) => [s.id, s.name_ar]));
  const tagName = new Map(tags.map((t) => [t.id, t.name_ar]));

  return {
    row,
    facts: toFacts(row, opportunity_skills, opportunity_tags),
    skills: opportunity_skills.map((s) => ({
      skillId: s.skill_id,
      nameAr: skillName.get(s.skill_id) ?? s.skill_id,
      weight: s.weight,
      isRequired: s.is_required,
    })),
    tags: opportunity_tags.map((t) => ({ tagId: t.tag_id, nameAr: tagName.get(t.tag_id) ?? t.tag_id })),
    sources: [...opportunity_sources].sort((a, b) => a.title.localeCompare(b.title)),
  };
}
