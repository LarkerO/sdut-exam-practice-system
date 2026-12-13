import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import { EventBus } from '../common/events';
import { QrLoginService } from './qrcode.service';

@Injectable()
export class QrLoginListener implements OnModuleInit, OnModuleDestroy {
  private unsubscribe?: () => void;
  private readonly logger = new Logger(QrLoginListener.name);
  constructor(
    private readonly events: EventBus,
    private readonly qrcodes: QrLoginService,
  ) {}
  onModuleInit() {
    this.unsubscribe = this.events.subscribe(
      'authing.credential-available',
      async (event) => {
        try {
          await this.qrcodes.remember(event);
        } catch {
          this.logger.warn('扫码授权凭证暂存失败');
        }
      },
    );
  }
  onModuleDestroy() {
    this.unsubscribe?.();
  }
}
