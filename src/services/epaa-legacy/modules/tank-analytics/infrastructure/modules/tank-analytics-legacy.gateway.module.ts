import { Module } from '@nestjs/common';
import { KafkaEpaaLegacyModule } from '../../../kafka/kafka-epaa-legacy.module';
import { TankAnalyticsLegacyGatewayController } from '../controllers/tank-analytics-legacy.gateway.controller';

@Module({
  imports: [KafkaEpaaLegacyModule],
  controllers: [TankAnalyticsLegacyGatewayController],
  providers: [],
  exports: [],
})
export class TankAnalyticsLegacyGatewayModule {}
