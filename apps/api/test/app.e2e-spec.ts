import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { DomainExceptionFilter } from '../src/common/filters/domain-exception.filter';

describe('Channels (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.useGlobalFilters(new DomainExceptionFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /channels/demo returns the seeded demo channel', async () => {
    const res = await request(app.getHttpServer()).get('/channels/demo').expect(200);

    expect(res.body.slug).toBe('demo');
    expect(res.body.deliveryMode).toBe('webrtc');
    expect(typeof res.body.isLive).toBe('boolean');
  });

  it('GET /channels/does-not-exist returns 404 with a domain error code', async () => {
    const res = await request(app.getHttpServer()).get('/channels/does-not-exist').expect(404);

    expect(res.body.code).toBe('CHANNEL_NOT_FOUND');
  });
});
