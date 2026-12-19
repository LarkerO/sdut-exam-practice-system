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
import { AuthenticatedUser, hashAccessToken } from '../auth/token.service';
import {
  DEFAULT_ROOM_ID,
  isValidRoomId,
  normalizeClientId,
} from './peer.constants';
import {
  PeerPresenceError,
  PeerPresenceService,
} from './peer-presence.service';
import { PeerStreamListener } from './peer-stream.listener';
import { StudyRoomError, StudyRoomService } from './study-room.service';

@Controller('peers')
export class PeersController {
  constructor(
    private readonly presence: PeerPresenceService,
    private readonly rooms: StudyRoomService,
    private readonly streamListener: PeerStreamListener,
  ) {}

  private extractToken(request: Request): string {
    return request.headers['authorization']?.split(' ')[1] || '';
  }

  @Get('summary')
  async summary(@Res({ passthrough: true }) response: Response) {
    response.setHeader('Cache-Control', 'no-store');
    const snapshot = await this.presence.collectActiveSnapshot(null);
    const activeIds = new Set<string>();
    for (const [id, count] of snapshot.countsByRoom.entries()) {
      if (count > 0) activeIds.add(id);
    }
    const roomCount = await this.rooms.countPublicRooms(activeIds);
    return ApiResponseUtil.success(200, {
      onlineCount: snapshot.onlineCount,
      roomCount,
    });
  }

  @Get('me')
  @UseGuards(TokenGuard)
  async me(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    const [self, snapshot] = await Promise.all([
      this.presence.getMyState(user.uuid),
      this.presence.collectActiveSnapshot(user.uuid),
    ]);
    const rooms = await this.rooms.listRooms(user.uuid, snapshot.countsByRoom);
    return ApiResponseUtil.success(200, {
      self,
      onlineCount: snapshot.onlineCount,
      rooms,
    });
  }

  @Get('rooms')
  @UseGuards(TokenGuard)
  async listRooms(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    const snapshot = await this.presence.collectActiveSnapshot(user.uuid);
    const rooms = await this.rooms.listRooms(user.uuid, snapshot.countsByRoom);
    return ApiResponseUtil.success(200, {
      onlineCount: snapshot.onlineCount,
      rooms,
    });
  }

  @Post('rooms')
  @UseGuards(TokenGuard)
  async createRoom(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body() body: { name?: unknown; subjectLabel?: unknown },
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    try {
      const snapshot = await this.presence.collectActiveSnapshot(user.uuid);
      const activeIds = new Set<string>();
      for (const [id, count] of snapshot.countsByRoom.entries()) {
        if (count > 0) activeIds.add(id);
      }
      const room = await this.rooms.createRoom(
        user.uuid,
        body || {},
        activeIds,
      );
      return ApiResponseUtil.success(200, { room });
    } catch (error) {
      if (error instanceof StudyRoomError) {
        return ApiResponseUtil.error(error.status, error.code, error.message);
      }
      return ApiResponseUtil.error(
        503,
        'room_create_failed',
        '创建自习室暂不可用，请稍后重试',
      );
    }
  }

  @Post('rooms/:roomId/rename')
  @UseGuards(TokenGuard)
  async renameRoom(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Param('roomId') roomId: string,
    @Body() body: { name?: unknown; subjectLabel?: unknown },
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    try {
      const room = await this.rooms.renameRoom(
        user.uuid,
        user.permission >= 10,
        roomId,
        body || {},
      );
      return ApiResponseUtil.success(200, { room });
    } catch (error) {
      if (error instanceof StudyRoomError) {
        return ApiResponseUtil.error(error.status, error.code, error.message);
      }
      return ApiResponseUtil.error(
        503,
        'room_rename_failed',
        '重命名自习室失败，请稍后重试',
      );
    }
  }

  @Post('rooms/:roomId/delete')
  @UseGuards(TokenGuard)
  async deleteRoom(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Param('roomId') roomId: string,
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    try {
      await this.rooms.deleteRoom(user.uuid, user.permission >= 10, roomId);
      return ApiResponseUtil.success(200, { deleted: true });
    } catch (error) {
      if (error instanceof StudyRoomError) {
        return ApiResponseUtil.error(error.status, error.code, error.message);
      }
      return ApiResponseUtil.error(
        503,
        'room_delete_failed',
        '解散自习室失败，请稍后重试',
      );
    }
  }

  @Get('rooms/:roomId/state')
  @UseGuards(TokenGuard)
  async roomState(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Param('roomId') roomId: string,
    @Query('sinceSeq') sinceSeq?: string,
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    const optedIn = await this.presence.isUserOptedIn(user.uuid);
    if (!optedIn) {
      return ApiResponseUtil.error(
        403,
        'not_opted_in',
        '请先加入公共自习室后再查看房间成员',
      );
    }

    const targetRoomId =
      isValidRoomId(roomId) && (await this.rooms.roomExists(roomId))
        ? roomId
        : DEFAULT_ROOM_ID;

    const snapshot = await this.presence.collectActiveSnapshot(user.uuid);
    const rooms = await this.rooms.listRooms(user.uuid, snapshot.countsByRoom);
    const room =
      rooms.find((item) => item.id === targetRoomId) ||
      rooms.find((item) => item.id === DEFAULT_ROOM_ID)!;

    return ApiResponseUtil.success(200, {
      seq: this.streamListener.currentSeq(),
      onlineCount: snapshot.onlineCount,
      rooms,
      room,
      members: snapshot.membersByRoom.get(room.id) || [],
      cheers: this.streamListener.recentCheers(
        room.id,
        sinceSeq ? Number(sinceSeq) || 0 : 0,
      ),
    });
  }

  @Post('join')
  @UseGuards(TokenGuard)
  async join(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body()
    body: {
      roomId?: unknown;
      clientId?: unknown;
      activity?: unknown;
      subjectLabel?: unknown;
    },
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    const clientId = normalizeClientId(body?.clientId);
    if (!clientId) {
      return ApiResponseUtil.error(
        400,
        'invalid_client_id',
        '会话标识无效，请刷新页面后重试',
      );
    }

    const requestedRoom = isValidRoomId(body?.roomId)
      ? body.roomId
      : DEFAULT_ROOM_ID;
    const roomId = (await this.rooms.roomExists(requestedRoom))
      ? requestedRoom
      : DEFAULT_ROOM_ID;

    const tokenHash = hashAccessToken(this.extractToken(request));
    await this.rooms.touchRoom(roomId);
    const self = await this.presence.joinRoom(user.uuid, clientId, tokenHash, {
      roomId,
      activity: body?.activity,
      subjectLabel: body?.subjectLabel,
    });
    this.streamListener.updateClientRoom(user.uuid, clientId, roomId);

    const snapshot = await this.presence.collectActiveSnapshot(user.uuid);
    const rooms = await this.rooms.listRooms(user.uuid, snapshot.countsByRoom);
    const room = rooms.find((item) => item.id === roomId) || rooms[0];

    return ApiResponseUtil.success(200, {
      seq: this.streamListener.currentSeq(),
      self,
      onlineCount: snapshot.onlineCount,
      rooms,
      room,
      members: snapshot.membersByRoom.get(room.id) || [],
      cheers: this.streamListener.recentCheers(room.id),
    });
  }

  @Post('presence')
  @UseGuards(TokenGuard)
  async heartbeat(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body()
    body: {
      clientId?: unknown;
      roomId?: unknown;
      activity?: unknown;
      subjectLabel?: unknown;
    },
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    const clientId = normalizeClientId(body?.clientId);
    if (!clientId) {
      return ApiResponseUtil.error(400, 'invalid_client_id', '会话标识无效');
    }
    const tokenHash = hashAccessToken(this.extractToken(request));
    const roomId = isValidRoomId(body?.roomId) ? body.roomId : undefined;
    if (roomId && (await this.rooms.roomExists(roomId))) {
      await this.rooms.touchRoom(roomId);
    }
    const self = await this.presence.heartbeat(user.uuid, clientId, tokenHash, {
      roomId,
      activity: body?.activity,
      subjectLabel: body?.subjectLabel,
    });
    const snapshot = await this.presence.collectActiveSnapshot(user.uuid);
    return ApiResponseUtil.success(200, {
      self,
      onlineCount: snapshot.onlineCount,
    });
  }

  @Post('presence/leave')
  @UseGuards(TokenGuard)
  async leaveClient(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body() body: { clientId?: unknown },
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    const clientId = normalizeClientId(body?.clientId);
    if (clientId) {
      await this.presence.leaveClient(user.uuid, clientId);
    }
    return ApiResponseUtil.success(200, { left: true });
  }

  @Post('opt-out')
  @UseGuards(TokenGuard)
  async optOut(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    const self = await this.presence.optOut(user.uuid);
    const snapshot = await this.presence.collectActiveSnapshot(user.uuid);
    return ApiResponseUtil.success(200, {
      self,
      onlineCount: snapshot.onlineCount,
    });
  }

  @Post('profile')
  @UseGuards(TokenGuard)
  async updateProfile(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body() body: { avatar?: unknown; mood?: unknown },
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    try {
      const self = await this.presence.updateProfile(user.uuid, body || {});
      return ApiResponseUtil.success(200, { self });
    } catch (error) {
      if (error instanceof PeerPresenceError) {
        return ApiResponseUtil.error(error.status, error.code, error.message);
      }
      return ApiResponseUtil.error(
        400,
        'invalid_peer_profile',
        '状态更新失败，请稍后重试',
      );
    }
  }

  @Post('rooms/:roomId/cheer')
  @UseGuards(TokenGuard)
  async sendCheer(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Param('roomId') roomId: string,
    @Body() body: { sticker?: unknown },
  ) {
    response.setHeader('Cache-Control', 'no-store');
    const user = request.user as AuthenticatedUser;
    try {
      if (!isValidRoomId(roomId) || !(await this.rooms.roomExists(roomId))) {
        return ApiResponseUtil.error(404, 'room_not_found', '自习室不存在');
      }
      await this.rooms.touchRoom(roomId);
      await this.presence.sendCheer(user.uuid, roomId, body?.sticker);
      return ApiResponseUtil.success(200, { sent: true });
    } catch (error) {
      if (error instanceof PeerPresenceError) {
        return ApiResponseUtil.error(error.status, error.code, error.message);
      }
      return ApiResponseUtil.error(
        503,
        'cheer_unavailable',
        '加油贴纸发送失败，请稍后重试',
      );
    }
  }

  @Get('stream')
  @UseGuards(TokenGuard)
  async stream(
    @Req() request: Request,
    @Res() response: Response,
    @Query('roomId') roomIdQuery?: string,
    @Query('clientId') clientIdQuery?: string,
  ) {
    const user = request.user as AuthenticatedUser;
    const optedIn = await this.presence.isUserOptedIn(user.uuid);
    if (!optedIn) {
      response
        .status(200)
        .json(
          ApiResponseUtil.error(
            403,
            'not_opted_in',
            '未加入公共自习室，不建立实时连接',
          ),
        );
      return;
    }

    const clientId = normalizeClientId(clientIdQuery);
    if (!clientId) {
      response
        .status(200)
        .json(
          ApiResponseUtil.error(400, 'invalid_client_id', '缺少有效的会话标识'),
        );
      return;
    }

    const requestedRoom = isValidRoomId(roomIdQuery)
      ? roomIdQuery
      : DEFAULT_ROOM_ID;
    const roomId = (await this.rooms.roomExists(requestedRoom))
      ? requestedRoom
      : DEFAULT_ROOM_ID;

    const accessToken = this.extractToken(request);
    const tokenHash = hashAccessToken(accessToken);

    response.status(200);
    response.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    response.setHeader('Cache-Control', 'no-cache, no-transform');
    response.setHeader('Connection', 'keep-alive');
    response.setHeader('X-Accel-Buffering', 'no');
    response.flushHeaders();

    const detach = this.streamListener.attach({
      userUuid: user.uuid,
      clientId,
      accessToken,
      tokenHash,
      roomId,
      res: response,
    });
    request.on('close', detach);

    const snapshot = await this.presence
      .collectActiveSnapshot(user.uuid)
      .catch(() => null);
    if (!response.writableEnded && !response.destroyed) {
      response.write(
        `event: ready\ndata: ${JSON.stringify({
          seq: this.streamListener.currentSeq(),
          roomId,
          onlineCount: snapshot?.onlineCount ?? 0,
        })}\n\n`,
      );
    }
  }
}
