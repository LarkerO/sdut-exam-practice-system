import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TokenModule } from '../auth/token.module';
import { UserController } from './user.controller';
import { StudyRecordsService } from './study-records.service';
import { UserService } from './user.service';
import { PersonalInformationService } from './personal-information.service';
import { User } from '../database/entities/user.entity';
import { UserSetting } from '../database/entities/user_setting.entity';
import { Question } from '../database/entities/question.entity';
import { DoneQuestion } from '../database/entities/done_question.entity';
import { StarQuestion } from '../database/entities/star_question.entity';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      UserSetting,
      Question,
      DoneQuestion,
      StarQuestion,
    ]),
    TokenModule,
  ],
  controllers: [UserController],
  providers: [UserService, StudyRecordsService, PersonalInformationService],
  exports: [UserService],
})
export class UserModule {}
