import { Module } from '@nestjs/common';
import { RateGatewayModule } from '../rates/infrastructure/modules/rate.gateway.module';
import { ConnectionGatewayModule } from '../connection/infrastructure/modules/connection.gateway.module';
import { ObservationConnectionGatewayModule } from '../observations/infrastructure/modules/observation-connection.gateway.module';
import { PhotoConnectionGatewayModule } from '../images-connections/infrastructure/modules/photo-connection.gateway.module';
import { RequestGatewayModule } from '../requests/infrastructure/modules/request.gateway.module';
import { ConnectionDocumentGatewayModule } from '../documents/infrastructure/modules/connection-document.gateway.module';
import { InspectionInvoiceGatewayModule } from '../inspection-invoice/infrastructure/modules/inspection-invoice.gateway.module';
import { DocumentValidationGatewayModule } from '../document-validation/infrastructure/modules/document-validation.gateway.module';
import { PaymentConfirmationGatewayModule } from '../payment-confirmation/infrastructure/modules/payment-confirmation.gateway.module';
import { InspectionReportGatewayModule } from '../inspection-report/infrastructure/modules/inspection-report.gateway.module';
import { ContractsGatewayModule } from '../contracts/infrastructure/modules/contracts.gateway.module';
import { CadastralGatewayModule } from '../cadastral/infrastructure/modules/cadastral.gateway.module';
import { InspectionOrderGatewayModule } from '../inspection-order/infrastructure/modules/inspection-order.gateway.module';
import { InstallationOrderGatewayModule } from '../installation-order/infrastructure/modules/installation-order.gateway.module';
import { InstallationReportGatewayModule } from '../installation-report/infrastructure/modules/installation-report.gateway.module';
import { StateHistoryGatewayModule } from '../state-history/infrastructure/modules/state-history.gateway.module';
import { OwnerProcessGatewayModule } from '../owner-process/infrastructure/modules/owner-process.gateway.module';
import { SuspensionProcessGatewayModule } from '../suspension-process/infrastructure/modules/suspension-process.gateway.module';
import { BenefitProcessGatewayModule } from '../benefit-process/infrastructure/modules/benefit-process.gateway.module';

@Module({
  imports: [
    // Módulos existentes
    RateGatewayModule,
    ConnectionGatewayModule,
    ObservationConnectionGatewayModule,
    PhotoConnectionGatewayModule,
    RequestGatewayModule,
    ConnectionDocumentGatewayModule,
    InspectionInvoiceGatewayModule,
    // Nuevos módulos del proceso BPMN (Fases 3, 5, 8-9, 10-11, 14)
    DocumentValidationGatewayModule,
    PaymentConfirmationGatewayModule,
    InspectionReportGatewayModule,
    ContractsGatewayModule,
    CadastralGatewayModule,
    // Nuevos módulos del proceso BPMN (Fases 6-7, 12-13)
    InspectionOrderGatewayModule,
    InstallationOrderGatewayModule,
    InstallationReportGatewayModule,
    // State management module for connection state history & catalog
    StateHistoryGatewayModule,
    // Módulo de Cambio de Propietario / Titularidad de Acometida (Trámite 3)
    OwnerProcessGatewayModule,
    // Módulo de Suspensión de Servicio Temporal y Definitiva (Trámite 7)
    SuspensionProcessGatewayModule,
    // Módulo de Beneficios Sociales Tercera Edad y Discapacidad (Trámites 5 y 6)
    BenefitProcessGatewayModule,
  ],
  controllers: [],
  providers: [],
  exports: [],
})
export class ConnectionFactoryModule {}

