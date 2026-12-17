import { Module } from '@nestjs/common';
import { TokenModule } from '../auth/token.module';
import { OjController, WorkerController } from './oj.controller';
import { OjAdminController, OjAdminGuard } from './oj-admin.controller';
import { OjAdminService } from './oj-admin.service';
import { OjDispatchService } from './oj-dispatch.service';
import { OjService } from './oj.service';
@Module({
  imports: [TokenModule],
  controllers: [OjController, WorkerController, OjAdminController],
  providers: [OjService, OjDispatchService, OjAdminService, OjAdminGuard],
})
export class OjModule {}
