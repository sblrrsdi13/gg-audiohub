import { Test, TestingModule } from '@nestjs/testing';
import { AudioJobsService } from './audio-jobs.service';

describe('AudioJobsService', () => {
  let service: AudioJobsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AudioJobsService],
    }).compile();

    service = module.get<AudioJobsService>(AudioJobsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
