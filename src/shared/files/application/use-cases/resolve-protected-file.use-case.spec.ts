import { Readable } from 'stream';
import { ResolveProtectedFileUseCase } from './resolve-protected-file.use-case';
import { FileCategoryNotFoundError } from '../../domain/errors/file-serve.errors';
import {
  IFileStoragePort,
  ResolvedFileResource,
} from '../../domain/ports/file-storage.port';

describe('ResolveProtectedFileUseCase', () => {
  const mockResource: ResolvedFileResource = {
    stream: Readable.from(['pdf-bytes']),
    mimeType: 'application/pdf',
    fileName: 'planilla.pdf',
    disposition: 'inline',
    absolutePath: '/tmp/docs/planilla.pdf',
  };

  let storagePort: jest.Mocked<IFileStoragePort>;
  let useCase: ResolveProtectedFileUseCase;

  beforeEach(() => {
    storagePort = {
      resolveCategoryDirectory: jest.fn(),
      getAllowedCategories: jest.fn().mockReturnValue(['readings', 'documents']),
      openFileStream: jest.fn().mockResolvedValue(mockResource),
    };
    useCase = new ResolveProtectedFileUseCase(storagePort);
  });

  it('resolves a flat file for a valid category (e.g. readings)', async () => {
    storagePort.resolveCategoryDirectory.mockReturnValue(
      '/home/sigepaa/sigepaa/images/readings',
    );

    const result = await useCase.executeByCategory({
      category: 'readings',
      relativePath: '101-photo.jpg',
      allowSubdirectories: false,
      disposition: 'inline',
    });

    expect(result).toBe(mockResource);
    expect(storagePort.openFileStream).toHaveBeenCalledWith({
      baseDirectory: '/home/sigepaa/sigepaa/images/readings',
      relativePath: '101-photo.jpg',
      allowSubdirectories: false,
      disposition: 'inline',
      mimeTypeOverride: undefined,
      downloadFileName: undefined,
    });
  });

  it('resolves a nested document file for documents category', async () => {
    storagePort.resolveCategoryDirectory.mockReturnValue(
      '/home/sigepaa/sigepaa/documents/sigepaa-documents',
    );

    await useCase.executeByCategory({
      category: 'documents',
      relativePath: 'documents/PLANILLA_AGUA/2026-12-04/abc.pdf',
      allowSubdirectories: true,
      disposition: 'attachment',
    });

    expect(storagePort.openFileStream).toHaveBeenCalledWith({
      baseDirectory: '/home/sigepaa/sigepaa/documents/sigepaa-documents',
      relativePath: 'documents/PLANILLA_AGUA/2026-12-04/abc.pdf',
      allowSubdirectories: true,
      disposition: 'attachment',
      mimeTypeOverride: undefined,
      downloadFileName: undefined,
    });
  });

  it('throws FileCategoryNotFoundError when category is unknown', async () => {
    storagePort.resolveCategoryDirectory.mockReturnValue(null);

    await expect(
      useCase.executeByCategory({
        category: 'unknown',
        relativePath: 'file.pdf',
        allowSubdirectories: false,
        disposition: 'inline',
      }),
    ).rejects.toThrow(FileCategoryNotFoundError);
    expect(storagePort.openFileStream).not.toHaveBeenCalled();
  });

  it('delegates base-directory resolution with subdirectories enabled and metadata overrides', async () => {
    await useCase.executeByBaseDirectory({
      baseDirectory: '/home/sigepaa/sigepaa/documents',
      relativePath: 'sigepaa-documents/documents/PLANILLA_AGUA/2026-12-04/legacy.pdf_undefined_undefined',
      disposition: 'inline',
      mimeTypeOverride: 'application/pdf',
      downloadFileName: 'planilla-agua.pdf',
    });

    expect(storagePort.openFileStream).toHaveBeenCalledWith({
      baseDirectory: '/home/sigepaa/sigepaa/documents',
      relativePath:
        'sigepaa-documents/documents/PLANILLA_AGUA/2026-12-04/legacy.pdf_undefined_undefined',
      allowSubdirectories: true,
      disposition: 'inline',
      mimeTypeOverride: 'application/pdf',
      downloadFileName: 'planilla-agua.pdf',
    });
  });
});
