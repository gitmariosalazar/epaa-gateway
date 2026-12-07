import { Module } from '@nestjs/common';
import { KafkaConnectionsModule } from '../../../../kafka/kafka-connections.module';
import { SuspensionProcessGatewayController } from '../controllers/suspension-process.gateway.controller';
import { SuspensionDocumentUploadGatewayService } from '../services/suspension-document-upload.gateway.service';

@Module({
  imports: [KafkaConnectionsModule],
  controllers: [SuspensionProcessGatewayController],
  providers: [SuspensionDocumentUploadGatewayService],
})
export class SuspensionProcessGatewayModule {}
