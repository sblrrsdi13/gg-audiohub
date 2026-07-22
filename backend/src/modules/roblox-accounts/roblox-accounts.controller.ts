import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import type { SessionUser } from '../../auth/auth.instance';
import { CurrentUser } from '../../auth/decorators';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import type {
  CreateRobloxAccountInput,
  RobloxAccountResponse,
  UpdateRobloxAccountInput,
  ValidateRobloxAccountResponse,
} from './roblox-accounts.schema';
import { createRobloxAccountSchema, updateRobloxAccountSchema } from './roblox-accounts.schema';
import { RobloxAccountsService } from './roblox-accounts.service';

@ApiTags('roblox-accounts')
@ApiCookieAuth()
@Controller('roblox-accounts')
export class RobloxAccountsController {
  constructor(private readonly robloxAccountsService: RobloxAccountsService) {}

  @Get()
  list(@CurrentUser() user: SessionUser): Promise<RobloxAccountResponse[]> {
    return this.robloxAccountsService.list(user.id);
  }

  @Get(':id')
  findById(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<RobloxAccountResponse> {
    return this.robloxAccountsService.findById(user.id, id);
  }

  @Post()
  create(
    @CurrentUser() user: SessionUser,
    @Body(new ZodValidationPipe(createRobloxAccountSchema)) input: CreateRobloxAccountInput,
  ): Promise<RobloxAccountResponse> {
    return this.robloxAccountsService.create(user.id, input);
  }


  @Patch(':id')
  update(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(updateRobloxAccountSchema)) input: UpdateRobloxAccountInput,
  ): Promise<RobloxAccountResponse> {
    return this.robloxAccountsService.update(user.id, id, input);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    await this.robloxAccountsService.remove(user.id, id);
  }

  @Post(':id/validate')
  validate(
    @CurrentUser() user: SessionUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ValidateRobloxAccountResponse> {
    return this.robloxAccountsService.validateWithRoblox(user.id, id);
  }
}
