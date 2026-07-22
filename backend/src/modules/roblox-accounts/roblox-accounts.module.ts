import { Module } from '@nestjs/common';
import { RobloxAccountsController } from './roblox-accounts.controller';
import { RobloxAccountsService } from './roblox-accounts.service';

@Module({
  controllers: [RobloxAccountsController],
  providers: [RobloxAccountsService],
  exports: [RobloxAccountsService],
})
export class RobloxAccountsModule {}
