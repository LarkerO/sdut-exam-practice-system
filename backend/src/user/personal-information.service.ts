import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { User } from '../database/entities/user.entity';

interface CollectionRow {
  category: string;
  collection_count: string;
  last_collected_at: Date | null;
  has_legacy: boolean;
}

@Injectable()
export class PersonalInformationService {
  constructor(private readonly database: DataSource) {}

  async snapshot(uuid: string) {
    return this.database.transaction('REPEATABLE READ', async (manager) => {
      const user = await manager.findOneByOrFail(User, { uuid });
      const rows: CollectionRow[] = await manager.query(
        `SELECT category, collection_count, last_collected_at, has_legacy
         FROM personal_information_collections WHERE "user"=$1 ORDER BY category`,
        [uuid],
      );
      return {
        generatedAt: new Date().toISOString(),
        // An explicit allowlist: never return credentials, legacy identity data,
        // tokens, or the provider's raw subject through this endpoint.
        account: {
          uuid: user.uuid,
          nickname: user.nick,
          label: user.account_label,
        },
        collections: rows.map((row) => ({
          category: row.category,
          count: row.collection_count,
          lastCollectedAt: row.last_collected_at?.toISOString() ?? null,
          legacy: row.has_legacy,
        })),
      };
    });
  }
}
