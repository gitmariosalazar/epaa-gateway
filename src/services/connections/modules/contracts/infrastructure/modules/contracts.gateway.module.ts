import { Module } from '@nestjs/common';
import { KafkaConnectionsModule } from '../../../../kafka/kafka-connections.module';
import { CONTRACT_DOCUMENT_UPLOAD_PORT } from '../../domain/contracts/contract-document-upload.port';
import { ContractsGatewayController } from '../controllers/contracts.gateway.controller';
import { ContractDocumentUploadGatewayService } from '../services/contract-document-upload.gateway.service';

@Module({
  imports: [KafkaConnectionsModule],
  controllers: [ContractsGatewayController],
  providers: [
    ContractDocumentUploadGatewayService,
    {
      provide: CONTRACT_DOCUMENT_UPLOAD_PORT,
      useExisting: ContractDocumentUploadGatewayService,
    },
  ],
})
export class ContractsGatewayModule {}
