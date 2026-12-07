import { Global, Module } from '@nestjs/common';
import { ImageServeController } from './files-serve.controller';
import { ResolveProtectedFileUseCase } from './application/use-cases/resolve-protected-file.use-case';
import { FILE_STORAGE_PORT } from './domain/ports/file-storage.port';
import { LocalDiskFileStorageAdapter } from './infrastructure/adapters/local-disk-file-storage.adapter';
import { HttpFileStreamPresenter } from './infrastructure/presenters/http-file-stream.presenter';

/**
 * Global module that exposes authenticated endpoints to serve any protected file
 * (images, PDFs, Office documents, spreadsheets, archives, etc.):
 *
 *   Flat files:
 *     GET /files/:type/:filename/preview    → inline  (browser preview)
 *     GET /files/:type/:filename/download   → attachment (force download)
 *
 *   Nested files (subdirectories, e.g. documents microservice):
 *     GET /files/:type/preview?path=...     → inline  (browser preview)
 *     GET /files/:type/download?path=...    → attachment (force download)
 *
 * Also exports ResolveProtectedFileUseCase and HttpFileStreamPresenter so feature
 * controllers (such as DocumentsGatewayController) reuse the same Clean Architecture
 * streaming pipeline without duplicating I/O or security logic.
 *
 * To add a new file category, edit FILE_TYPE_DIR_MAP in files-type.map.ts.
 */
@Global()
@Module({
  controllers: [ImageServeController],
  providers: [
    {
      provide: FILE_STORAGE_PORT,
      useClass: LocalDiskFileStorageAdapter,
    },
    ResolveProtectedFileUseCase,
    HttpFileStreamPresenter,
  ],
  exports: [ResolveProtectedFileUseCase, HttpFileStreamPresenter],
})
export class ImageServeModule {}
