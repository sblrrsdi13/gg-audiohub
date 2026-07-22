import { Test, TestingModule } from '@nestjs/testing';
import { AudioJobsController } from './audio-jobs.controller';

describe('AudioJobsController', () => {
  let controller: AudioJobsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AudioJobsController],
    }).compile();

    controller = module.get<AudioJobsController>(AudioJobsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
