import {
  Controller,
  Get,
  Param,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';
import { AuthGuard } from '../../auth/guard/auth.guard';
import { AllowedUserTypes } from '../../auth/decorator/allowed-user-types.decorator';
import { FILE_TYPE_DIR_MAP } from './files-type.map';
import { ResolveProtectedFileUseCase } from './application/use-cases/resolve-protected-file.use-case';
import { FileDisposition } from './domain/ports/file-storage.port';
import { HttpFileStreamPresenter } from './infrastructure/presenters/http-file-stream.presenter';

@Controller('files')
@ApiTags('Files (Secure Serve)')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@AllowedUserTypes('employee', 'customer')
export class ImageServeController {
  constructor(
    private readonly resolveProtectedFileUseCase: ResolveProtectedFileUseCase,
    private readonly httpFileStreamPresenter: HttpFileStreamPresenter,
  ) {}

  // ─────────────────────────────────────────────────────────────────────────
  // GET /files/:type/preview?path=...  → inline para rutas con subcarpetas
  // ─────────────────────────────────────────────────────────────────────────
  @Get(':type/preview')
  @ApiOperation({
    summary: 'Serve a nested file inline by relative path (authenticated)',
    description:
      'Returns a physical file stored inside subdirectories inline (browser preview) for authenticated users. ' +
      `The :type parameter must be one of: ${Object.keys(FILE_TYPE_DIR_MAP).join(', ')}. ` +
      'Example for documents: /files/documents/preview?path=documents/PLANILLA_AGUA/2026-12-04/file.pdf',
  })
  @ApiParam({
    name: 'type',
    description: 'File category',
    enum: Object.keys(FILE_TYPE_DIR_MAP),
  })
  @ApiQuery({
    name: 'path',
    required: true,
    description:
      'Relative path within the category directory (e.g. documents/PLANILLA_AGUA/2026-12-04/file.pdf)',
  })
  async previewNestedFile(
    @Param('type') type: string,
    @Query('path') relativePath: string,
    @Res() response: Response,
  ): Promise<void> {
    await this.serveCategoryFile(type, relativePath, true, 'inline', response);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // GET /files/:type/download?path=... → attachment para rutas con subcarpetas
  // ─────────────────────────────────────────────────────────────────────────
  @Get(':type/download')
  @ApiOperation({
    summary: 'Download a nested file as attachment by relative path (authenticated)',
    description:
      'Returns a physical file stored inside subdirectories as a downloadable attachment for authenticated users. ' +
      `The :type parameter must be one of: ${Object.keys(FILE_TYPE_DIR_MAP).join(', ')}.`,
  })
  @ApiParam({
    name: 'type',
    description: 'File category',
    enum: Object.keys(FILE_TYPE_DIR_MAP),
  })
  @ApiQuery({
    name: 'path',
    required: true,
    description:
      'Relative path within the category directory (e.g. documents/PLANILLA_AGUA/2026-12-04/file.pdf)',
  })
  async downloadNestedFile(
    @Param('type') type: string,
    @Query('path') relativePath: string,
    @Res() response: Response,
  ): Promise<void> {
    await this.serveCategoryFile(
      type,
      relativePath,
      true,
      'attachment',
      response,
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // GET /files/:type/:filename/preview  → inline (archivos planos)
  // ─────────────────────────────────────────────────────────────────────────
  @Get(':type/:filename/preview')
  @ApiOperation({
    summary: 'Serve a file inline (authenticated)',
    description:
      'Returns the physical file inline (browser preview) for authenticated users. ' +
      `The :type parameter must be one of: ${Object.keys(FILE_TYPE_DIR_MAP).join(', ')}. ` +
      'Supports images, PDFs, documents, spreadsheets, and more.',
  })
  @ApiParam({
    name: 'type',
    description: 'File category',
    enum: Object.keys(FILE_TYPE_DIR_MAP),
  })
  @ApiParam({
    name: 'filename',
    description: 'Filename including extension (e.g. report.pdf, photo.jpg)',
  })
  async previewFile(
    @Param('type') type: string,
    @Param('filename') filename: string,
    @Res() response: Response,
  ): Promise<void> {
    await this.serveCategoryFile(type, filename, false, 'inline', response);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // GET /files/:type/:filename/download  → attachment (archivos planos)
  // ─────────────────────────────────────────────────────────────────────────
  @Get(':type/:filename/download')
  @ApiOperation({
    summary: 'Download a file as attachment (authenticated)',
    description:
      'Returns the physical file as a downloadable attachment for authenticated users. ' +
      `The :type parameter must be one of: ${Object.keys(FILE_TYPE_DIR_MAP).join(', ')}. ` +
      'Supports images, PDFs, documents, spreadsheets, and more.',
  })
  @ApiParam({
    name: 'type',
    description: 'File category',
    enum: Object.keys(FILE_TYPE_DIR_MAP),
  })
  @ApiParam({
    name: 'filename',
    description: 'Filename including extension (e.g. report.pdf, photo.jpg)',
  })
  async downloadFile(
    @Param('type') type: string,
    @Param('filename') filename: string,
    @Res() response: Response,
  ): Promise<void> {
    await this.serveCategoryFile(type, filename, false, 'attachment', response);
  }

  private async serveCategoryFile(
    category: string,
    relativePath: string,
    allowSubdirectories: boolean,
    disposition: FileDisposition,
    response: Response,
  ): Promise<void> {
    try {
      const resource =
        await this.resolveProtectedFileUseCase.executeByCategory({
          category,
          relativePath,
          allowSubdirectories,
          disposition,
        });
      this.httpFileStreamPresenter.send(resource, response);
    } catch (error: unknown) {
      this.httpFileStreamPresenter.handleError(error, response);
    }
  }
}
