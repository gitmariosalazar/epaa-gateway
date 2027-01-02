import { Module } from '@nestjs/common';
import { ReadingLegacyModule } from '../readings/infrastructure/modules/reading.gateway.module';
import { TrashRateReportGatewayModule } from '../trash/infrastructure/modules/trash-rate-report.gateway.module';
import { AccountingLegacyModule } from '../accounting/infrastructure/modules/accounting-legacy.gateway.module';
import { MigrationLegacyGatewayModule } from '../migration/infrastructure/modules/migration-legacy.gateway.module';
import { TankAnalyticsLegacyGatewayModule } from '../tank-analytics/infrastructure/modules/tank-analytics-legacy.gateway.module';
import { LegacyRegistryGatewayModule } from '../legacy-registry/infrastructure/modules/legacy-registry.gateway.module';
import { CondonedDebtLegacyGatewayModule } from '../condoned-debt/infrastructure/modules/condoned-debt-legacy.gateway.module';

@Module({
  imports: [
    ReadingLegacyModule,
    TrashRateReportGatewayModule,
    AccountingLegacyModule,
    MigrationLegacyGatewayModule,
    TankAnalyticsLegacyGatewayModule,
    LegacyRegistryGatewayModule,
    CondonedDebtLegacyGatewayModule,
  ],
  controllers: [],
  providers: [],
  exports: [],
})
export class EpaaLegacyFactoryModule {}
