import { Module } from '@nestjs/common';
import { KafkaConnectionsModule } from '../../../../kafka/kafka-connections.module';
import { INSPECTION_REPORT_DOCUMENT_UPLOAD_PORT } from '../../domain/contracts/inspection-report-document-upload.port';
import { InspectionReportGatewayController } from '../controllers/inspection-report.gateway.controller';
import { InspectionReportDocumentUploadGatewayService } from '../services/inspection-report-document-upload.gateway.service';

@Module({
  imports: [KafkaConnectionsModule],
  controllers: [InspectionReportGatewayController],
  providers: [
    InspectionReportDocumentUploadGatewayService,
    {
      provide: INSPECTION_REPORT_DOCUMENT_UPLOAD_PORT,
      useExisting: InspectionReportDocumentUploadGatewayService,
    },
  ],
})
export class InspectionReportGatewayModule {}
