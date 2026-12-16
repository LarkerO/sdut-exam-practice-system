import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TokenModule } from '../auth/token.module';
import { PeerProfile } from '../database/entities/peer_profile.entity';
import { StudyRoom } from '../database/entities/study_room.entity';
import { User } from '../database/entities/user.entity';
import { PeerPresenceService } from './peer-presence.service';
import { PeerStreamListener } from './peer-stream.listener';
import { PeersController } from './peers.controller';
import { StudyRoomService } from './study-room.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, PeerProfile, StudyRoom]),
    TokenModule,
  ],
  controllers: [PeersController],
  providers: [PeerPresenceService, StudyRoomService, PeerStreamListener],
})
export class PeersModule {}
