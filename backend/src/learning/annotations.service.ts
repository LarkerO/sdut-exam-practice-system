import { BadRequestException, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  lockStudyRecords,
  assertStudyRevision,
} from '../common/study-revision';
import { EventBus } from '../common/events';

export interface RecitationAnnotation {
  id: string;
  entry: string;
  start: number;
  end: number;
  text: string;
  kind: 'red' | 'blue' | 'yellow' | 'cloze';
  deleted: boolean;
  updated_at: number;
}

@Injectable()
export class AnnotationsService {
  constructor(
    private readonly database: DataSource,
    private readonly events: EventBus,
  ) {}
  async save(user: string, input: RecitationAnnotation, revision?: string) {
    if (
      !input ||
      typeof input.id !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        input.id,
      ) ||
      typeof input.entry !== 'string' ||
      input.entry.length > 500 ||
      typeof input.text !== 'string' ||
      !input.text.length ||
      input.text.length > 50000 ||
      !Number.isSafeInteger(input.start) ||
      !Number.isSafeInteger(input.end) ||
      input.start < 0 ||
      input.end <= input.start ||
      input.end - input.start !== input.text.length ||
      !['red', 'blue', 'yellow', 'cloze'].includes(input.kind) ||
      typeof input.deleted !== 'boolean' ||
      !Number.isSafeInteger(input.updated_at) ||
      input.updated_at < 0 ||
      input.updated_at > Date.now() + 300000
    )
      throw new BadRequestException('背诵标记格式不合法');
    const data: RecitationAnnotation = {
      id: input.id,
      entry: input.entry,
      start: input.start,
      end: input.end,
      text: input.text,
      kind: input.kind,
      deleted: input.deleted,
      updated_at: input.updated_at,
    };
    await this.database.transaction(async (manager) => {
      await lockStudyRecords(manager, user);
      await assertStudyRevision(manager, user, 'annotations', revision);
      await manager.query(
        `INSERT INTO recitation_annotations ("user", id, data, updated_at) VALUES ($1,$2,$3::jsonb,$4) ON CONFLICT ("user", id) DO UPDATE SET data=EXCLUDED.data, updated_at=EXCLUDED.updated_at WHERE recitation_annotations.updated_at < EXCLUDED.updated_at`,
        [user, data.id, JSON.stringify(data), data.updated_at],
      );
    });
    await this.events.publish('recitation.annotated', {
      userUuid: user,
      annotationId: data.id,
    });
  }
  async snapshot(user: string): Promise<RecitationAnnotation[]> {
    const rows: { data: RecitationAnnotation }[] = await this.database.query(
      'SELECT data FROM recitation_annotations WHERE "user"=$1',
      [user],
    );
    return rows.map((row) => row.data);
  }
}
