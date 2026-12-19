import { randomUUID } from 'node:crypto';
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Response } from 'express';
import { TokenService } from '../auth/token.service';
import { EventBus } from '../common/events';
import {
  ALLOWED_STICKERS,
  COALESCE_DELAY_MS,
  COALESCE_MAX_WAIT_MS,
  DEFAULT_ROOM_ID,
  isValidAvatarId,
  isValidStickerId,
  StudyRoomCheerDto,
} from './peer.constants';
import { PeerPresenceService } from './peer-presence.service';
import { StudyRoomService } from './study-room.service';

interface ActiveSseClient {
  userUuid: string;
  memberId: string;
  clientId: string;
  accessToken: string;
  tokenHash: string;
  roomId: string;
  res: Response;
}

const MAX_STREAMS_PER_USER = 6;
const KEEPALIVE_INTERVAL_MS = 25_000;
const MAX_CHEERS_PER_ROOM = 20;

@Injectable()
export class PeerStreamListener implements OnModuleInit, OnModuleDestroy {
  private readonly clients = new Set<ActiveSseClient>();
  private readonly cheersByRoom = new Map<string, StudyRoomCheerDto[]>();
  private readonly unsubscribers: Array<() => void> = [];
  readonly epoch = randomUUID();
  private seq = 0;

  // Coalescing broadcast pool (Issue 1 fix: wait 3.5s, max 6.5s before broadcasting batch snapshot)
  private dirty = false;
  private coalesceTimer?: NodeJS.Timeout;
  private firstDirtyAt = 0;
  private keepaliveTimer?: NodeJS.Timeout;

  constructor(
    private readonly events: EventBus,
    private readonly tokens: TokenService,
    private readonly presence: PeerPresenceService,
    private readonly rooms: StudyRoomService,
  ) {}

  currentSeq(): number {
    return this.seq;
  }

  recentCheers(roomId: string, sinceSeq = 0): StudyRoomCheerDto[] {
    const list = this.cheersByRoom.get(roomId) || [];
    return sinceSeq > 0
      ? list.filter((item) => item.seq > sinceSeq)
      : [...list];
  }

  onModuleInit() {
    // Issue 3 fix: periodically re-validate access tokens for all open SSE connections
    this.keepaliveTimer = setInterval(() => {
      void this.runKeepaliveAndRevalidate();
    }, KEEPALIVE_INTERVAL_MS);
    this.keepaliveTimer.unref();

    this.unsubscribers.push(
      this.events.subscribe('study-room.opted-out', async ({ userUuid }) => {
        this.closeStreamsForUser(userUuid);
        this.scheduleCoalescedBroadcast();
      }),
      this.events.subscribe('study-room.presence-changed', async () => {
        this.scheduleCoalescedBroadcast();
      }),
    );

    this.unsubscribers.push(
      this.events.subscribe('study-room.catalog-changed', async (event) => {
        if (event.action === 'deleted') {
          this.cheersByRoom.delete(event.roomId);
          for (const client of this.clients) {
            if (client.roomId === event.roomId) {
              client.roomId = DEFAULT_ROOM_ID;
            }
          }
          await this.presence.moveDeletedRoomClientsToHall(event.roomId);
        }
        this.scheduleCoalescedBroadcast();
      }),
    );

    this.unsubscribers.push(
      this.events.subscribe('study-room.cheer-sent', async (event) => {
        if (!isValidStickerId(event.sticker)) return;
        const nextSeq = ++this.seq;
        const dto: StudyRoomCheerDto = {
          id: event.id,
          seq: nextSeq,
          roomId: event.roomId,
          memberId: event.memberId,
          senderNick: event.senderNick,
          senderAvatar: isValidAvatarId(event.senderAvatar)
            ? event.senderAvatar
            : 'avatar-01',
          sticker: event.sticker,
          caption: ALLOWED_STICKERS[event.sticker],
          createdAt: event.createdAt,
        };
        const list = this.cheersByRoom.get(event.roomId) || [];
        list.push(dto);
        if (list.length > MAX_CHEERS_PER_ROOM) {
          list.splice(0, list.length - MAX_CHEERS_PER_ROOM);
        }
        this.cheersByRoom.set(event.roomId, list);

        const chunk = this.formatEvent('cheer', dto);
        for (const client of [...this.clients]) {
          if (client.roomId === event.roomId) {
            this.safeWrite(client, chunk);
          }
        }
      }),
    );

    // Issue 2 fix: logout only terminates the specific device token's streams & presence
    this.unsubscribers.push(
      this.events.subscribe('account.logged-out', async (event) => {
        this.expireStreamsByTokenHashes(
          event.userUuid,
          [event.tokenHash],
          'logged_out',
        );
        await this.presence.leaveTokenSessions(event.userUuid, [
          event.tokenHash,
        ]);
      }),
    );

    // Issue 3 fix: token refresh rotation / 5-device eviction disconnects ONLY revoked token streams
    this.unsubscribers.push(
      this.events.subscribe('account.session-revoked', async (event) => {
        this.expireStreamsByTokenHashes(
          event.userUuid,
          event.tokenHashes,
          'session_revoked',
        );
        await this.presence.leaveTokenSessions(
          event.userUuid,
          event.tokenHashes,
        );
      }),
    );

    this.unsubscribers.push(
      this.events.subscribe('account.deleted', async (event) => {
        this.closeStreamsForUser(event.userUuid);
        await this.presence.clearAllPresenceForDeletedUser(event.userUuid);
      }),
    );
  }

  onModuleDestroy() {
    if (this.keepaliveTimer) clearInterval(this.keepaliveTimer);
    if (this.coalesceTimer) clearTimeout(this.coalesceTimer);
    while (this.unsubscribers.length) {
      this.unsubscribers.pop()?.();
    }
    for (const client of [...this.clients]) {
      this.destroyClient(client);
    }
  }

  attach(input: Omit<ActiveSseClient, 'memberId'>): () => void {
    const memberId = this.presence.memberIdFor(input.userUuid);
    const entry: ActiveSseClient = { ...input, memberId };

    // Replace existing stream for the same tab clientId if reconnecting
    for (const existing of [...this.clients]) {
      if (
        existing.userUuid === entry.userUuid &&
        existing.clientId === entry.clientId
      ) {
        this.destroyClient(existing);
      }
    }

    // Enforce bounded streams per user
    const sameUser = [...this.clients].filter(
      (c) => c.userUuid === entry.userUuid,
    );
    if (sameUser.length >= MAX_STREAMS_PER_USER) {
      this.destroyClient(sameUser[0]);
    }

    this.clients.add(entry);
    return () => {
      this.clients.delete(entry);
    };
  }

  updateClientRoom(userUuid: string, clientId: string, roomId: string): void {
    for (const client of this.clients) {
      if (client.userUuid === userUuid && client.clientId === clientId) {
        client.roomId = roomId;
      }
    }
  }

  private scheduleCoalescedBroadcast(): void {
    if (!this.clients.size) return;
    const now = Date.now();
    if (!this.dirty) {
      this.dirty = true;
      this.firstDirtyAt = now;
    }
    const elapsed = now - this.firstDirtyAt;
    const remainingCap = Math.max(0, COALESCE_MAX_WAIT_MS - elapsed);
    const delay = Math.min(COALESCE_DELAY_MS, remainingCap);

    if (this.coalesceTimer) clearTimeout(this.coalesceTimer);
    this.coalesceTimer = setTimeout(() => {
      this.coalesceTimer = undefined;
      this.dirty = false;
      this.firstDirtyAt = 0;
      void this.flushCoalescedSync();
    }, delay);
    this.coalesceTimer.unref();
  }

  private async flushCoalescedSync(): Promise<void> {
    if (!this.clients.size) return;
    try {
      const snapshot = await this.presence.collectActiveSnapshot(null);
      const baseRooms = await this.rooms.listRoomsInternal(
        snapshot.countsByRoom,
      );
      const seq = ++this.seq;

      for (const client of [...this.clients]) {
        const roomMembers = (
          snapshot.membersByRoom.get(client.roomId) || []
        ).map((member) => ({
          ...member,
          isSelf: member.memberId === client.memberId,
        }));
        const roomsForClient = baseRooms.map(({ creatorUuid, ...room }) => ({
          ...room,
          isOwner: Boolean(creatorUuid && creatorUuid === client.userUuid),
        }));
        const chunk = this.formatEvent('room_sync', {
          epoch: this.epoch,
          seq,
          onlineCount: snapshot.onlineCount,
          roomId: client.roomId,
          rooms: roomsForClient,
          members: roomMembers,
        });
        this.safeWrite(client, chunk);
      }
    } catch {
      // Ignore transient broadcast failure; next sync will recover.
    }
  }

  private async runKeepaliveAndRevalidate(): Promise<void> {
    if (!this.clients.size) return;

    const clients = [...this.clients];
    const visible = await this.presence
      .visibleUsers(clients.map((c) => c.userUuid))
      .catch(() => new Set<string>());
    for (const client of clients) {
      if (!visible.has(client.userUuid)) this.destroyClient(client);
    }

    // Deduplicate token validation calls per unique accessToken
    const uniqueTokens = new Map<string, string>();
    for (const client of this.clients) {
      uniqueTokens.set(client.tokenHash, client.accessToken);
    }

    const invalidHashes = new Map<string, string>();
    for (const [tokenHash, accessToken] of uniqueTokens.entries()) {
      const check = await this.tokens.validateAccessToken(accessToken);
      if (!check.valid) {
        invalidHashes.set(tokenHash, check.reason || 'expired');
      }
    }

    const revokedByUser = new Map<string, Set<string>>();
    for (const client of [...this.clients]) {
      const reason = invalidHashes.get(client.tokenHash);
      if (reason) {
        this.safeWrite(client, this.formatEvent('auth_expired', { reason }));
        this.destroyClient(client);
        const set = revokedByUser.get(client.userUuid) || new Set<string>();
        set.add(client.tokenHash);
        revokedByUser.set(client.userUuid, set);
      } else {
        this.safeWrite(client, ': ping\n\n');
      }
    }

    for (const [userUuid, hashes] of revokedByUser.entries()) {
      await this.presence.leaveTokenSessions(userUuid, [...hashes]);
    }
  }

  private expireStreamsByTokenHashes(
    userUuid: string,
    tokenHashes: string[],
    reason: string,
  ): void {
    const hashSet = new Set(tokenHashes);
    for (const client of [...this.clients]) {
      if (client.userUuid === userUuid && hashSet.has(client.tokenHash)) {
        this.safeWrite(client, this.formatEvent('auth_expired', { reason }));
        this.destroyClient(client);
      }
    }
  }

  private closeStreamsForUser(userUuid: string): void {
    for (const client of [...this.clients]) {
      if (client.userUuid === userUuid) {
        this.destroyClient(client);
      }
    }
  }

  private destroyClient(client: ActiveSseClient): void {
    this.clients.delete(client);
    try {
      if (!client.res.writableEnded && !client.res.destroyed) {
        client.res.end();
      }
    } catch {
      // Ignore already closed stream.
    }
  }

  private safeWrite(client: ActiveSseClient, chunk: string): void {
    if (client.res.writableEnded || client.res.destroyed) {
      this.clients.delete(client);
      return;
    }
    try {
      client.res.write(chunk);
    } catch {
      this.clients.delete(client);
    }
  }

  private formatEvent(eventName: string, data: unknown): string {
    return `event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`;
  }
}
