import { supabase } from '@/lib/supabase';
import type { Document, DocumentInput } from '@/lib/types';

export async function fetchDocuments() {
  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Document[];
}

export async function fetchDocument(id: string) {
  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data as Document | null;
}

export async function createDocument(input: DocumentInput) {
  const { data, error } = await supabase
    .from('documents')
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as Document;
}

export async function updateDocument(id: string, input: Partial<DocumentInput>) {
  const { data, error } = await supabase
    .from('documents')
    .update(input)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Document;
}

export async function deleteDocument(id: string) {
  const { error } = await supabase.from('documents').delete().eq('id', id);
  if (error) throw error;
}

export async function uploadFile(file: File, userId: string) {
  const ext = file.name.split('.').pop() ?? 'bin';
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from('documents').upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw error;
  return path;
}

export async function deleteFile(path: string) {
  const { error } = await supabase.storage.from('documents').remove([path]);
  if (error) throw error;
}

export async function getFilePublicUrl(path: string) {
  const { data } = await supabase.storage.from('documents').createSignedUrl(path, 3600);
  return data?.signedUrl ?? null;
}
