import type { StreamSourceType } from '@streaming/types';
import { IsIn, IsOptional } from 'class-validator';

const STREAM_SOURCE_TYPES: StreamSourceType[] = ['browser', 'whip'];

export class StartBroadcastDto {
  @IsOptional()
  @IsIn(STREAM_SOURCE_TYPES)
  sourceType?: StreamSourceType;
}
