import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TokenModule } from '../auth/token.module';
import { PeerMessage } from '../database/entities/peer_message.entity';
import { PeerProfile } from '../database/entities/peer_profile.entity';
import { User } from '../database/entities/user.entity';
import { PeerMessageService } from './peer-message.service';
import { PeerPresenceService } from './peer-presence.service';
import { PeerStreamListener } from './peer-stream.listener';
import { PeersController } from './peers.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, PeerProfile, PeerMessage]),
    TokenModule,
  ],
  controllers: [PeersController],
  providers: [PeerPresenceService, PeerMessageService, PeerStreamListener],
})
export class PeersModule {}
