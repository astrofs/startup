import { User } from '@supabase/supabase-js';

export function isEduEmail(email: string) {
  return email.trim().toLowerCase().endsWith('.edu');
}

export function assertEduUser(user: User | null) {
  if (!user?.email || !isEduEmail(user.email)) {
    throw new Error('Only authenticated .edu users are allowed.');
  }
}
