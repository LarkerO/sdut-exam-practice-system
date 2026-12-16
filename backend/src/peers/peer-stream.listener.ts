import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Response } from 'express';
import { Repository } from 'typeorm';
import { EventBus } from '../common/events';
import { PeerProfile } from '../database/entities/peer_profile.entity';
import { User } from '../database/entities/user.entity';
import { resolveAvatar } from './peer.constants';
import { PeerPresenceService } from './peer-presence.service';

const MAX_STREAMS_PER_USER = 5;
const HEARTBEAT_INTERVAL_MS = 25_000;

@Injectable()
export class PeerStreamListener implements OnModuleInit, OnModuleDestroy {
  private readonly streams = new Map<string, Set<Response>>();
  private readonly unsubscribers: Array<() => void> = [];
  private keepaliveTimer?: NodeJS.Timeout;

  constructor(
    private readonly events: EventBus,
    private readonly presence: PeerPresenceService,
    @InjectRepository(User)
    private readonly users: Repository<User>,
    @InjectRepository(PeerProfile)
    private readonly profiles: Repository<PeerProfile>,
  ) {}

  onModuleInit() {
    this.keepaliveTimer = setInterval(() => {
      for (const [userUuid, clients] of this.streams.entries()) {
        for (const res of [...clients]) {
          this.safeWrite(userUuid, res, ': ping\n\n');
        }
      }
    }, HEARTBEAT_INTERVAL_MS);
    this.keepaliveTimer.unref();

    this.unsubscribers.push(
      this.events.subscribe('peer.message-sent', async (event) => {
        const [sender, senderProfile] = await Promise.all([
          this.users.findOneBy({ uuid: event.senderUuid }),
          this.profiles.findOneBy({ user: event.senderUuid }),
        ]);
        const payload = {
          message: {
            id: event.messageId,
            senderUuid: event.senderUuid,
            recipientUuid: event.recipientUuid,
            kind: event.kind,
            content: event.content,
            sticker: event.sticker,
            createdAt: event.createdAt,
            readAt: null,
          },
          sender: {
            uuid: event.senderUuid,
            nick: sender?.nick || '同学',
            avatar: resolveAvatar(event.senderUuid, senderProfile?.avatar),
          },
        };
        this.pushToUser(event.recipientUuid, 'message', payload);
        this.pushToUser(event.senderUuid, 'message', payload);
      }),
    );

    this.unsubscribers.push(
      this.events.subscribe('peer.conversation-read', async (event) => {
        const payload = {
          readerUuid: event.readerUuid,
          peerUuid: event.peerUuid,
          readAt: event.readAt,
        };
        this.pushToUser(event.peerUuid, 'read', payload);
        this.pushToUser(event.readerUuid, 'read', payload);
      }),
    );

    this.unsubscribers.push(
      this.events.subscribe('peer.presence-updated', async (event) => {
        this.broadcast('presence', {
          userUuid: event.userUuid,
          online: event.online,
          visible: event.visible,
          activity: event.activity,
          subjectLabel: event.subjectLabel,
          updatedAt: event.updatedAt,
        });
      }),
    );

    this.unsubscribers.push(
      this.events.subscribe('account.logged-out', async (event) => {
        this.closeUserStreams(event.userUuid);
        await this.presence.leave(event.userUuid);
      }),
    );

    this.unsubscribers.push(
      this.events.subscribe('account.deleted', async (event) => {
        this.closeUserStreams(event.userUuid);
        await this.presence.leave(event.userUuid);
      }),
    );
  }

  onModuleDestroy() {
    if (this.keepaliveTimer) clearInterval(this.keepaliveTimer);
    while (this.unsubscribers.length) {
      this.unsubscribers.pop()?.();
    }
    for (const userUuid of [...this.streams.keys()]) {
      this.closeUserStreams(userUuid);
    }
  }

  attach(userUuid: string, res: Response): () => void {
    let userSet = this.streams.get(userUuid);
    if (!userSet) {
      userSet = new Set();
      this.streams.set(userUuid, userSet);
    }
    if (userSet.size >= MAX_STREAMS_PER_USER) {
      const oldest = userSet.values().next().value;
      if (oldest) {
        userSet.delete(oldest);
        try {
          oldest.end();
        } catch {
          // Ignore already closed stream.
        }
      }
    }
    userSet.add(res);
    return () => {
      const set = this.streams.get(userUuid);
      if (!set) return;
      set.delete(res);
      if (set.size === 0) this.streams.delete(userUuid);
    };
  }

  private safeWrite(userUuid: string, res: Response, chunk: string) {
    if (res.writableEnded || res.destroyed) {
      this.removeStream(userUuid, res);
      return;
    }
    try {
      res.write(chunk);
    } catch {
      this.removeStream(userUuid, res);
    }
  }

  private removeStream(userUuid: string, res: Response) {
    const set = this.streams.get(userUuid);
    if (!set) return;
    set.delete(res);
    if (set.size === 0) this.streams.delete(userUuid);
  }

  private closeUserStreams(userUuid: string) {
    const set = this.streams.get(userUuid);
    if (!set) return;
    this.streams.delete(userUuid);
    for (const res of set) {
      try {
        res.end();
      } catch {
        // Ignore already closed response.
      }
    }
  }

  private formatEvent(eventName: string, data: unknown): string {
    return `event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`;
  }

  private pushToUser(userUuid: string, eventName: string, data: unknown) {
    const clients = this.streams.get(userUuid);
    if (!clients?.size) return;
    const chunk = this.formatEvent(eventName, data);
    for (const res of [...clients]) {
      this.safeWrite(userUuid, res, chunk);
    }
  }

  private broadcast(eventName: string, data: unknown) {
    if (!this.streams.size) return;
    const chunk = this.formatEvent(eventName, data);
    for (const [userUuid, clients] of this.streams.entries()) {
      for (const res of [...clients]) {
        this.safeWrite(userUuid, res, chunk);
      }
    }
  }
}
