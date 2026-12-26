import { Module } from '@nestjs/common';
import { KafkaWorkOrdersModule } from '../../../../kafka/kafka-work_orders.module';
import { CrewsGatewayService } from '../../application/services/crews-gateway.service';
import { CREWS_GATEWAY_PORT } from '../../domain/contracts/crews-gateway.port';
import { KafkaCrewsGatewayAdapter } from '../adapters/kafka-crews.gateway.adapter';
import { CrewsGatewayController } from '../controllers/crews.gateway.controller';

@Module({
  imports: [KafkaWorkOrdersModule],
  controllers: [CrewsGatewayController],
  providers: [
    KafkaCrewsGatewayAdapter,
    {
      provide: CREWS_GATEWAY_PORT,
      useExisting: KafkaCrewsGatewayAdapter,
    },
    CrewsGatewayService,
  ],
  exports: [CrewsGatewayService],
})
export class CrewsGatewayModule {}
