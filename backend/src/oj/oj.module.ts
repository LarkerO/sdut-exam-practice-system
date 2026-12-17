import { Module } from '@nestjs/common';
import { TokenModule } from '../auth/token.module';
import { OjController, WorkerController } from './oj.controller';
import { OjDispatchService } from './oj-dispatch.service';
import { OjService } from './oj.service';
@Module({
  imports: [TokenModule],
  controllers: [OjController, WorkerController],
  providers: [OjService, OjDispatchService],
})
export class OjModule {}
