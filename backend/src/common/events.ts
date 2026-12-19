import { Global, Injectable, Module } from '@nestjs/common';
import type { StudyRecordKind } from './study-revision';

export interface StudyRecordsClearedEvent {
  userUuid: string;
  kinds: StudyRecordKind[];
  pids: string[];
}

export interface PracticeRecordedEvent {
  userUuid: string;
  attemptId: string;
  pid: string;
  correct: boolean;
}
export interface MemoryRecordedEvent {
  userUuid: string;
  attemptId: string;
  pid: string;
  correct: boolean;
  kind: 'attempt' | 'correction' | 'dismiss';
}
export interface AccountAuthenticatedEvent {
  userUuid: string;
  created: boolean;
}
export interface RecitationAnnotatedEvent {
  userUuid: string;
  annotationId: string;
}
// Server-only verified provider credential; never serialize into API responses or logs.
export interface AuthingCredentialAvailableEvent {
  userUuid: string;
  idToken: string;
  expiresAt: number;
}
export interface AccountLoggedOutEvent {
  userUuid: string;
  tokenHash: string;
}
export interface AccountSessionRevokedEvent {
  userUuid: string;
  tokenHashes: string[];
}
export interface AccountDeletedEvent {
  userUuid: string;
}
export interface StudyRoomOptedOutEvent {
  userUuid: string;
}
export interface StudyRoomPresenceChangedEvent {
  userUuid: string;
  memberId: string;
  roomId: string;
  previousRoomId?: string;
  online: boolean;
  updatedAt: number;
}
export interface StudyRoomCatalogChangedEvent {
  roomId: string;
  action: 'created' | 'renamed' | 'deleted';
  updatedAt: number;
}
export interface StudyRoomCheerSentEvent {
  id: string;
  roomId: string;
  memberId: string;
  senderNick: string;
  senderAvatar: string;
  sticker: string;
  createdAt: number;
}
export interface OjSubmissionEvent {
  submissionId: string;
}
export interface OjFinishedEvent extends OjSubmissionEvent {
  userUuid: string;
  pid: string;
  correct: boolean;
  answeredAt: number;
  studyRevision: string;
}
interface ApplicationEvents {
  'oj.submitted': OjSubmissionEvent;
  'oj.started': OjSubmissionEvent;
  'oj.failed': OjSubmissionEvent;
  'oj.finished': OjFinishedEvent;
  'authing.credential-available': AuthingCredentialAvailableEvent;
  'memory.recorded': MemoryRecordedEvent;
  'study.records-cleared': StudyRecordsClearedEvent;
  'recitation.annotated': RecitationAnnotatedEvent;
  'practice.recorded': PracticeRecordedEvent;
  'account.authenticated': AccountAuthenticatedEvent;
  'account.logged-out': AccountLoggedOutEvent;
  'account.session-revoked': AccountSessionRevokedEvent;
  'account.deleted': AccountDeletedEvent;
  'study-room.opted-out': StudyRoomOptedOutEvent;
  'study-room.presence-changed': StudyRoomPresenceChangedEvent;
  'study-room.catalog-changed': StudyRoomCatalogChangedEvent;
  'study-room.cheer-sent': StudyRoomCheerSentEvent;
}

@Injectable()
export class EventBus {
  private listeners = new Map<
    keyof ApplicationEvents,
    Set<(payload: unknown) => Promise<void>>
  >();
  subscribe<K extends keyof ApplicationEvents>(
    event: K,
    listener: (payload: ApplicationEvents[K]) => Promise<void>,
  ): () => void {
    const listeners = this.listeners.get(event) || new Set();
    const callback = listener as (payload: unknown) => Promise<void>;
    listeners.add(callback);
    this.listeners.set(event, listeners);
    return () => listeners.delete(callback);
  }
  async publish<K extends keyof ApplicationEvents>(
    event: K,
    payload: ApplicationEvents[K],
  ): Promise<void> {
    await Promise.all(
      [...(this.listeners.get(event) || [])].map((listener) =>
        listener(payload),
      ),
    );
  }
}

@Global()
@Module({ providers: [EventBus], exports: [EventBus] })
export class EventsModule {}
