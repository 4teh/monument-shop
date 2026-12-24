import type { MessageDraft } from '@/types/models';

/** A message with pictures goes as a form. Photos are not made smaller: a portrait is engraved from them. */
export const messageForm = ({ text, files, asksApproval }: MessageDraft) => {
  const form = new FormData();
  if (text.trim()) form.append('text', text);
  if (asksApproval) form.append('asksApproval', 'true');
  for (const file of files) form.append('files', file);
  return form;
};
