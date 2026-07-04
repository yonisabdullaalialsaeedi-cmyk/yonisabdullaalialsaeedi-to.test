/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Question {
  id: string;
  askerName: string;
  askerPhone?: string;
  askerEmail?: string;
  questionText: string;
  replyText?: string;
  replyAudio?: string; // base64 string or mock file URL
  replyAudioDuration?: number; // duration in seconds
  status: 'pending' | 'answered';
  createdAt: string; // ISO String
  answeredAt?: string; // ISO String
  dateText: string; // e.g. "2 يوليو 2026"
  dayText: string; // e.g. "الخميس"
  timeText: string; // e.g. "08:30 ص"
}

export interface MuftiProfile {
  name: string;
  title: string;
  bio: string;
  objectives: string[];
  contactEmail?: string;
  copyright: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: 'user_reply' | 'mufti_new_question';
  questionId: string;
  createdAt: string;
  read: boolean;
}
