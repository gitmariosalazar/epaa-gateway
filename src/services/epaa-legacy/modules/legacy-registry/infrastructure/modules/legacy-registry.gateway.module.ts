import { Module } from '@nestjs/common';
import { KafkaEpaaLegacyModule } from '../../../kafka/kafka-epaa-legacy.module';
import { LegacyCitizenGatewayController } from '../controllers/legacy-citizen.gateway.controller';
import { LegacyConnectionGatewayController } from '../controllers/legacy-connection.gateway.controller';
import { LegacyIncomeDataGatewayController } from '../controllers/legacy-income-data.gateway.controller';

@Module({
  imports: [KafkaEpaaLegacyModule],
  controllers: [
    LegacyCitizenGatewayController,
    LegacyConnectionGatewayController,
    LegacyIncomeDataGatewayController,
  ],
  providers: [],
  exports: [],
})
export class LegacyRegistryGatewayModule {}
