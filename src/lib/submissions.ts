export const submissionKinds = ['tech', 'gif', 'file', 'link', 'guessr'] as const;
export type SubmissionKind = typeof submissionKinds[number];
export type SubmissionStatus = 'uploading' | 'waiting' | 'accepted' | 'declined';

export type MySubmission = {
  id: string;
  kind: SubmissionKind;
  title: string;
  status: SubmissionStatus;
  reviewNote: string;
  createdAt: string;
};

export const MB = 1024 * 1024;

const clips = { gif: 'image/gif', webp: 'image/webp', mp4: 'video/mp4', webm: 'video/webm' };

type UploadRule = { types: Record<string, string>; maxBytes: number; optional?: boolean };

// File extension to content type. The server checks the same rules.
export const uploadRules: Partial<Record<SubmissionKind, UploadRule>> = {
  tech: { types: clips, maxBytes: 15 * MB, optional: true },
  gif: { types: clips, maxBytes: 15 * MB },
  file: { types: { pdf: 'application/pdf', txt: 'text/plain', zip: 'application/zip' }, maxBytes: 15 * MB },
  guessr: { types: { webp: 'image/webp' }, maxBytes: 4 * MB },
};

export const extensionOf = (name: string) => name.slice(name.lastIndexOf('.') + 1).toLowerCase();
