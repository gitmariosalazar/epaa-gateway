import { Module } from '@nestjs/common';
import { KafkaConnectionsModule } from '../../../../kafka/kafka-connections.module';
import { OwnerProcessGatewayController } from '../controllers/owner-process.gateway.controller';
import { OwnerDocumentUploadGatewayService } from '../services/owner-document-upload.gateway.service';

@Module({
  imports: [KafkaConnectionsModule],
  controllers: [OwnerProcessGatewayController],
  providers: [OwnerDocumentUploadGatewayService],
})
export class OwnerProcessGatewayModule {}
