import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiResponseUtil } from '../common/api.response';
import { TokenGuard } from '../auth/token.guard';
import { AuthenticatedUser } from '../auth/token.service';
import { PeerPresenceService } from './peer-presence.service';
import { PeerMessageError, PeerMessageService } from './peer-message.service';
import { PeerStreamListener } from './peer-stream.listener';
import { PeerConversationSummaryDto, PeerUserSummary } from './peer.constants';

@Controller('peers')
export class PeersController {
  constructor(
    private readonly presence: PeerPresenceService,
    private readonly messages: PeerMessageService,
    private readonly streamListener: PeerStreamListener,
  ) {}

  @Get('summary')
  async summary(@Res({ passthrough: true }) response: Response) {
    response.setHeader('Cache-Control', 'no-store');
    const onlineCount = await this.presence.onlineCount();
    return ApiResponseUtil.success(200, { onlineCount });
  }

  @Get('online')
  @UseGuards(TokenGuard)
  async online(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    const [{ onlineCount, peers }, self, unreadTotal] = await Promise.all([
      this.presence.listOnlinePeers(user.uuid),
      this.presence.getMyState(user.uuid),
      this.messages.unreadTotal(user.uuid),
    ]);
    return ApiResponseUtil.success(200, {
      onlineCount,
      self,
      peers,
      unreadTotal,
    });
  }

  @Post('presence')
  @UseGuards(TokenGuard)
  async heartbeat(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body() body: { activity?: unknown; subjectLabel?: unknown },
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    const self = await this.presence.heartbeat(user.uuid, body || {});
    const [onlineCount, unreadTotal] = await Promise.all([
      this.presence.onlineCount(),
      this.messages.unreadTotal(user.uuid),
    ]);
    return ApiResponseUtil.success(200, {
      self,
      onlineCount,
      unreadTotal,
    });
  }

  @Post('presence/leave')
  @UseGuards(TokenGuard)
  async leave(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    await this.presence.leave(user.uuid);
    return ApiResponseUtil.success(200, { left: true });
  }

  @Post('profile')
  @UseGuards(TokenGuard)
  async updateProfile(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body()
    body: { avatar?: unknown; statusText?: unknown; visible?: unknown },
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    try {
      const self = await this.presence.updateProfile(user.uuid, body || {});
      const onlineCount = await this.presence.onlineCount();
      return ApiResponseUtil.success(200, { self, onlineCount });
    } catch (error) {
      return ApiResponseUtil.error(
        400,
        'invalid_peer_profile',
        error instanceof Error ? error.message : '个人状态更新失败',
      );
    }
  }

  @Get('conversations')
  @UseGuards(TokenGuard)
  async conversations(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    const rows = await this.messages.listConversations(user.uuid);
    const presenceMap = await this.presence.getPresenceMap(
      rows.map((row) => row.peerUuid),
    );
    let unreadTotal = 0;
    const items: PeerConversationSummaryDto[] = rows.map((row) => {
      unreadTotal += row.unreadCount;
      const live = presenceMap.get(row.peerUuid);
      const peer: PeerUserSummary = {
        uuid: row.peerUuid,
        nick: row.nick,
        avatar: row.avatar,
        statusText: row.statusText,
        activity: live?.activity || 'other',
        subjectLabel: live?.subjectLabel || '',
        online: Boolean(live),
        lastActiveAt: live?.lastActiveAt || row.lastLoginAt,
        isAdmin: row.isAdmin,
      };
      return {
        peer,
        lastMessage: row.lastMessage,
        unreadCount: row.unreadCount,
      };
    });
    return ApiResponseUtil.success(200, {
      conversations: items,
      unreadTotal,
    });
  }

  @Get('messages/:peerUuid')
  @UseGuards(TokenGuard)
  async listMessages(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Param('peerUuid') peerUuid: string,
    @Query('before') before?: string,
    @Query('limit') limit?: string,
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    try {
      const result = await this.messages.listMessages(user.uuid, peerUuid, {
        before: before ? Number(before) : undefined,
        limit: limit ? Number(limit) : undefined,
      });
      const presenceMap = await this.presence.getPresenceMap([peerUuid]);
      const live = presenceMap.get(peerUuid);
      const peer: PeerUserSummary = {
        uuid: result.peer.uuid,
        nick: result.peer.nick,
        avatar: result.peer.avatar,
        statusText: result.peer.statusText,
        activity: live?.activity || 'other',
        subjectLabel: live?.subjectLabel || '',
        online: Boolean(live),
        lastActiveAt: live?.lastActiveAt || result.peer.lastLoginAt,
        isAdmin: result.peer.isAdmin,
      };
      return ApiResponseUtil.success(200, {
        peer,
        messages: result.messages,
        hasMore: result.hasMore,
      });
    } catch (error) {
      if (error instanceof PeerMessageError) {
        return ApiResponseUtil.error(error.status, error.code, error.message);
      }
      return ApiResponseUtil.error(
        503,
        'messages_unavailable',
        '消息加载暂不可用，请稍后重试',
      );
    }
  }

  @Post('messages')
  @UseGuards(TokenGuard)
  async sendMessage(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body()
    body: {
      recipientUuid?: unknown;
      kind?: unknown;
      content?: unknown;
      sticker?: unknown;
    },
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    try {
      const message = await this.messages.sendMessage(user.uuid, body || {});
      return ApiResponseUtil.success(200, { message });
    } catch (error) {
      if (error instanceof PeerMessageError) {
        return ApiResponseUtil.error(error.status, error.code, error.message);
      }
      return ApiResponseUtil.error(
        503,
        'send_failed',
        '消息发送暂不可用，请稍后重试',
      );
    }
  }

  @Post('messages/:peerUuid/read')
  @UseGuards(TokenGuard)
  async markRead(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Param('peerUuid') peerUuid: string,
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    try {
      const result = await this.messages.markRead(user.uuid, peerUuid);
      const unreadTotal = await this.messages.unreadTotal(user.uuid);
      return ApiResponseUtil.success(200, {
        ...result,
        unreadTotal,
      });
    } catch (error) {
      if (error instanceof PeerMessageError) {
        return ApiResponseUtil.error(error.status, error.code, error.message);
      }
      return ApiResponseUtil.error(
        503,
        'mark_read_failed',
        '已读状态更新失败，请稍后重试',
      );
    }
  }

  @Get('stream')
  @UseGuards(TokenGuard)
  async stream(@Req() request: Request, @Res() response: Response) {
    const user = request.user as AuthenticatedUser;
    response.status(200);
    response.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    response.setHeader('Cache-Control', 'no-cache, no-transform');
    response.setHeader('Connection', 'keep-alive');
    response.setHeader('X-Accel-Buffering', 'no');
    response.flushHeaders();

    const detach = this.streamListener.attach(user.uuid, response);
    request.on('close', detach);

    const [unreadTotal, onlineCount] = await Promise.all([
      this.messages.unreadTotal(user.uuid).catch(() => 0),
      this.presence.onlineCount().catch(() => 0),
    ]);
    if (!response.writableEnded && !response.destroyed) {
      response.write(
        `event: ready\ndata: ${JSON.stringify({ unreadTotal, onlineCount })}\n\n`,
      );
    }
  }
}
