export const QUEUE_NAMES = {
  AUDIO_CONVERSION: 'audio-conversion',
  AUDIO_UPLOAD: 'audio-upload',
  MODERATION_CHECK: 'moderation-check',
  NOTIFICATION: 'notification',
  CLEANUP: 'cleanup',
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];
