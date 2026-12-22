import { Module } from '@nestjs/common';
import { BillingKafkaModule } from '../shared/billing-kafka.module';
import { BillingCatalogsGatewayController } from '../modules/catalogs/infrastructure/controllers/billing-catalogs.gateway.controller';
import { InvoiceGatewayController } from '../modules/invoices/infrastructure/controllers/invoice.gateway.controller';
import { ThirdPartyReceiptGatewayController } from '../modules/third-party-receipts/infrastructure/controllers/third-party-receipt.gateway.controller';
import { PaymentGatewayController } from '../modules/payments/infrastructure/controllers/payment.gateway.controller';
import { PortfolioGatewayController } from '../modules/portfolio/infrastructure/controllers/portfolio.gateway.controller';
import { ReconciliationGatewayController } from '../modules/reconciliation/infrastructure/controllers/reconciliation.gateway.controller';

@Module({
  imports: [BillingKafkaModule],
  controllers: [
    BillingCatalogsGatewayController,
    InvoiceGatewayController,
    ThirdPartyReceiptGatewayController,
    PaymentGatewayController,
    PortfolioGatewayController,
    ReconciliationGatewayController,
  ],
  exports: [BillingKafkaModule],
})
export class BillingFactoryModule {}
