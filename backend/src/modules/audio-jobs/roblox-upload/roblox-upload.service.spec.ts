import { Test, TestingModule } from '@nestjs/testing';
import { RobloxUploadService } from './roblox-upload.service';

describe('RobloxUploadService', () => {
  let service: RobloxUploadService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RobloxUploadService],
    }).compile();

    service = module.get<RobloxUploadService>(RobloxUploadService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
