import { Module } from '@nestjs/common';
import { KafkaEpaaLegacyModule } from '../../../kafka/kafka-epaa-legacy.module';
import { CondonedDebtLegacyGatewayController } from '../controllers/condoned-debt-legacy.gateway.controller';

@Module({
  imports: [KafkaEpaaLegacyModule],
  controllers: [CondonedDebtLegacyGatewayController],
  providers: [],
  exports: [],
})
export class CondonedDebtLegacyGatewayModule {}
