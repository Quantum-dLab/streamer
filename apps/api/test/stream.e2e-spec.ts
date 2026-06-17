import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { DomainExceptionFilter } from '../src/common/filters/domain-exception.filter';

describe('Stream (e2e)', () => {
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
    // Leave the seeded "demo" channel offline, regardless of test outcome.
    await request(app.getHttpServer()).post('/channels/demo/broadcast/end');
    await app.close();
  });

  it('rejects viewer tokens while the channel is offline', async () => {
    const res = await request(app.getHttpServer()).post('/channels/demo/viewer-token').send();

    expect(res.status).toBe(409);
    expect(res.body.code).toBe('CHANNEL_NOT_LIVE');
  });

  it('goes live, issues a viewer token, then ends the broadcast', async () => {
    const start = await request(app.getHttpServer())
      .post('/channels/demo/broadcast/start')
      .send()
      .expect(201);

    expect(start.body.channel.isLive).toBe(true);
    expect(start.body.channel.liveKitRoom).toBe('channel-demo');
    expect(start.body.connection.room).toBe('channel-demo');
    expect(start.body.sourceType).toBe('browser');
    expect(start.body.ingress).toBeUndefined();
    expect(typeof start.body.connection.token).toBe('string');

    const viewerToken = await request(app.getHttpServer())
      .post('/channels/demo/viewer-token')
      .send()
      .expect(201);

    expect(viewerToken.body.room).toBe('channel-demo');
    expect(typeof viewerToken.body.token).toBe('string');

    const end = await request(app.getHttpServer())
      .post('/channels/demo/broadcast/end')
      .send()
      .expect(201);

    expect(end.body.channel.isLive).toBe(false);
  });
});
