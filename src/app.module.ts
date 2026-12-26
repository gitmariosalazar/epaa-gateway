import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { HomeModule } from './app/module/app.module';
import { QRCodeGatewayModule } from './services/qrcode/modules/qrcode/infrastructure/modules/qrcode.gateway.module';
import { QRCodeKafkaModule } from './shared/kafka/qrcode.kafka.module';
import { ReadingGatewayModule } from './services/readings/modules/reading/infrastructure/modules/reading.gateway.module';
import { ReadingRoutesGatewayModule } from './services/readings/modules/reading-routes/infrastructure/modules/reading-routes.gateway.module';
import { ReadingLegacyModule } from './services/epaa-legacy/modules/readings/infrastructure/modules/reading.gateway.module';
import { ObservationsGatewayModule } from './services/readings/modules/observations/infrastructure/modules/observations.gateway.module';
import { PhotoReadingGatewayModule } from './services/readings/modules/images-readings/infrastructure/modules/photo-reading.gateway.module';
import { LocationGatewayModule } from './services/readings/modules/location/infrastructure/modules/location.gateway.module';
import { IncidentGatewayModule } from './services/readings/modules/incident/infrastructure/modules/incident.gateway.module';
import { CustomerGatewayModule } from './services/customers/modules/clients/infrastructure/modules/customer.gateway.module';
import { CompanyGatewayModule } from './services/customers/modules/companies/infrastructure/modules/company.gateway.module';
import { ConnectionGatewayModule } from './services/connections/modules/connection/infrastructure/modules/connection.gateway.module';
import { PropertyGatewayModule } from './services/properties/modules/property/infrastructure/modules/property.gateway.module';
import { ObservationConnectionGatewayModule } from './services/connections/modules/observations/infrastructure/modules/observation-connection.gateway.module';
import { PhotoConnectionGatewayModule } from './services/connections/modules/images-connections/infrastructure/modules/photo-connection.gateway.module';
import { WorkTypeGatewayModule } from './services/work-orders/modules/work-order-type/infrastructure/modules/work-type.gateway.module';
import { WorkOrderGatewayModule } from './services/work-orders/modules/work-order/infrastructure/modules/work-order.gateway.module';
import { WorkOrderHistoryGatewayModule } from './services/work-orders/modules/work-order-history/infrastructure/modules/work-order-history.gateway.module';
import { WorkOrderObservationGatewayModule } from './services/work-orders/modules/work-order-observation/infrastructure/modules/work-order-observation.gateway.module';
import { DashboardGatewayModule } from './services/work-orders/modules/dashboard/infrastructure/modules/dashboard.gateway.module';
import { ProcessWorkOrderGatewayModule } from './services/work-orders/modules/process-work-order/infrastructure/modules/process-work-order.gateway.module';
import { CrewsGatewayModule } from './services/work-orders/modules/crews/infrastructure/modules/crews.gateway.module';
import { InventoryGatewayModule } from './services/sigame-legacy/modules/inventory/modules/inventory.gateway.module';
import { WorkerGatewayModule } from './services/workers/modules/workers/infrastructure/modules/worker.gateway.module';
import { DetailWorkOrderMaterialGatewayModule } from './services/work-orders/modules/product-details/infrastructure/modules/detail-work-order-material.gateway.module';
import { WorkOrderWorkerAssignmentGatewayModule } from './services/work-orders/modules/worker-assignment/infrastructure/modules/work-order-worker-assignment.gateway.module';
import { PostgresqlWorkOrderAttachmentsGatewayModule } from './services/work-orders/modules/work-order-attachments/infrastructure/modules/postgresql.work-order-attachments.gateway.module';
import { RolGatewayModule } from './services/security/modules/roles/infrastructure/modules/rol.gateway.module';
import { CategoriesModule } from './services/security/modules/categories/infrastructure/modules/category.gateway.module';
import { PermissionGatewayModule } from './services/security/modules/permissions/infrastructure/modules/permission.gateway.module';
import { RolPermissionGatewayModule } from './services/security/modules/rol-permission/infrastructure/modules/rol-permission.gateway.module';
import { UserGatewayModule } from './services/security/modules/users/infrastructure/modules/user.gateway.module';
import { SecurityCustomerGatewayModule } from './services/security/modules/customer/infrastructure/modules/security-customer.gateway.module';
import { AuditGatewayModule } from './services/security/modules/audit/infrastructure/modules/audit.gateway.module';
import { UserEmployeeGatewayModule } from './services/security/modules/user-employee/infrastructure/modules/user-employee.gateway.module';
import { AuthGatewayModule } from './services/security/modules/auth/infrastructure/modules/auth.gateway.module';
import { JwtModule } from '@nestjs/jwt';
import { AuthCoreModule } from './auth/auth-core.module';
import { LocationGlobalGatewayModule } from './services/location/modules/location/infrastructure/modules/location-global.gateway.module';
import { EpaaLegacyFactoryModule } from './services/epaa-legacy/modules/factory/epaa-legacy.factory.module';
import { ConnectionFactoryModule } from './services/connections/modules/factory/connection.factory.module';
import { AuditContextInterceptor } from './shared/interceptors/audit-context.interceptor';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { RealtimeModule } from './shared/realtime';
import { KafkaProxyModule } from './shared/kafka/kafka-proxy.module';
import { NotificationGatewayModule } from './services/notifications/modules/infrastructure/notification.gateway.module';
import { DocumentsFactoryModule } from './services/documents/factory/documents-factory.module';
import { ImageServeModule } from './shared/files/files-serve.module';
import { NetworkOperationsGatewayModule } from './services/network-operations/gis/infrastructure/modules/gis.gateway.module';
import { BillingFactoryModule } from './services/billing/factory/billing.factory.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    HomeModule,
    KafkaProxyModule,
    RealtimeModule, // ← WebSocket global: RealtimeService disponible en TODA la app
    QRCodeKafkaModule,
    QRCodeGatewayModule,
    ReadingGatewayModule,
    ReadingRoutesGatewayModule,
    ReadingLegacyModule,
    ObservationsGatewayModule,
    PhotoReadingGatewayModule,
    LocationGatewayModule,
    IncidentGatewayModule,
    CustomerGatewayModule,
    CompanyGatewayModule,
    ConnectionGatewayModule,
    PropertyGatewayModule,
    ObservationConnectionGatewayModule,
    PhotoConnectionGatewayModule,
    WorkTypeGatewayModule,
    WorkOrderGatewayModule,
    ProcessWorkOrderGatewayModule,
    CrewsGatewayModule,
    DashboardGatewayModule,
    WorkOrderObservationGatewayModule,
    WorkOrderHistoryGatewayModule,
    InventoryGatewayModule,
    WorkerGatewayModule,
    DetailWorkOrderMaterialGatewayModule,
    WorkOrderWorkerAssignmentGatewayModule,
    PostgresqlWorkOrderAttachmentsGatewayModule,
    RolGatewayModule,
    CategoriesModule,
    PermissionGatewayModule,
    RolPermissionGatewayModule,
    UserGatewayModule,
    SecurityCustomerGatewayModule,
    AuditGatewayModule,
    UserEmployeeGatewayModule,
    AuthGatewayModule,
    LocationGlobalGatewayModule,
    EpaaLegacyFactoryModule,
    ConnectionFactoryModule,
    NotificationGatewayModule,
    DocumentsFactoryModule,
    ImageServeModule,
    AuthCoreModule,
    NetworkOperationsGatewayModule,
    BillingFactoryModule,
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '1d', algorithm: 'HS256' },
    }),
  ],
  controllers: [],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditContextInterceptor,
    },
  ],
  exports: [],
})
export class AppModule {}
