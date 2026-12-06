import { supabase } from './supabase';
import type { Milestone, MilestoneUpdate } from '../types/domain';

export async function fetchMilestones(userId: string): Promise<Milestone[]> {
  const { data, error } = await supabase
    .from('milestones')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function createMilestone(userId: string, title: string, date: string, description?: string | null): Promise<Milestone> {
  const { data, error } = await supabase
    .from('milestones')
    .insert({ user_id: userId, title, date, description: description || '' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateMilestone(id: string, updates: MilestoneUpdate, userId: string): Promise<Milestone> {
  const { data, error } = await supabase
    .from('milestones')
    .update(updates)
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteMilestone(id: string, userId: string): Promise<void> {
  const { error } = await supabase.from('milestones').delete().eq('id', id).eq('user_id', userId);
  if (error) throw error;
}
