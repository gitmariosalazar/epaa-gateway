import { Module } from '@nestjs/common';
import { KafkaConnectionsModule } from '../../../../kafka/kafka-connections.module';
import { BenefitProcessGatewayController } from '../controllers/benefit-process.gateway.controller';
import { BenefitDocumentUploadGatewayService } from '../services/benefit-document-upload.gateway.service';

@Module({
  imports: [KafkaConnectionsModule],
  controllers: [BenefitProcessGatewayController],
  providers: [BenefitDocumentUploadGatewayService],
})
export class BenefitProcessGatewayModule {}
