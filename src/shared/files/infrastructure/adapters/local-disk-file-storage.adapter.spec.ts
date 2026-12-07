import { mkdtemp, mkdir, rm, writeFile } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import {
  FileNotFoundOnDiskError,
  InvalidFilePathError,
} from '../../domain/errors/file-serve.errors';
import { LocalDiskFileStorageAdapter } from './local-disk-file-storage.adapter';

jest.mock('../../files-type.map', () => ({
  FILE_TYPE_DIR_MAP: {
    readings: '/tmp/mock-readings',
    documents: '/tmp/mock-documents/sigepaa-documents',
  },
}));

describe('LocalDiskFileStorageAdapter', () => {
  let tempRoot: string;
  let adapter: LocalDiskFileStorageAdapter;

  beforeEach(async () => {
    tempRoot = await mkdtemp(join(tmpdir(), 'epaa-files-test-'));
    adapter = new LocalDiskFileStorageAdapter();
  });

  afterEach(async () => {
    await rm(tempRoot, { recursive: true, force: true });
  });

  it('opens a flat file and detects MIME type from extension', async () => {
    const filePath = join(tempRoot, 'meter-photo.jpg');
    await writeFile(filePath, 'fake-jpeg');

    const resource = await adapter.openFileStream({
      baseDirectory: tempRoot,
      relativePath: 'meter-photo.jpg',
      allowSubdirectories: false,
      disposition: 'inline',
    });

    expect(resource.mimeType).toBe('image/jpeg');
    expect(resource.fileName).toBe('meter-photo.jpg');
    expect(resource.disposition).toBe('inline');
    resource.stream.destroy();
  });

  it('opens a nested document inside subdirectories', async () => {
    const nestedDir = join(tempRoot, 'documents', 'PLANILLA_AGUA', '2026-12-04');
    await mkdir(nestedDir, { recursive: true });
    await writeFile(join(nestedDir, 'doc-123.pdf'), '%PDF-1.4');

    const resource = await adapter.openFileStream({
      baseDirectory: tempRoot,
      relativePath: 'documents/PLANILLA_AGUA/2026-12-04/doc-123.pdf',
      allowSubdirectories: true,
      disposition: 'inline',
    });

    expect(resource.mimeType).toBe('application/pdf');
    expect(resource.fileName).toBe('doc-123.pdf');
    resource.stream.destroy();
  });

  it('uses mimeTypeOverride and downloadFileName for legacy files without trailing extension', async () => {
    const nestedDir = join(tempRoot, 'sigepaa-documents', 'documents', 'PLANILLA_AGUA', '2026-12-04');
    await mkdir(nestedDir, { recursive: true });
    await writeFile(
      join(nestedDir, '47a1fe79.pdf_001061500.pdf_undefined_undefined'),
      '%PDF-1.4',
    );

    const resource = await adapter.openFileStream({
      baseDirectory: tempRoot,
      relativePath:
        'sigepaa-documents/documents/PLANILLA_AGUA/2026-12-04/47a1fe79.pdf_001061500.pdf_undefined_undefined',
      allowSubdirectories: true,
      disposition: 'inline',
      mimeTypeOverride: 'application/pdf',
      downloadFileName: '001061500_1002215869.pdf',
    });

    expect(resource.mimeType).toBe('application/pdf');
    expect(resource.fileName).toBe('001061500_1002215869.pdf');
    resource.stream.destroy();
  });

  it('blocks path traversal attempts when subdirectories are enabled', async () => {
    await expect(
      adapter.openFileStream({
        baseDirectory: tempRoot,
        relativePath: '../../etc/passwd',
        allowSubdirectories: true,
        disposition: 'inline',
      }),
    ).rejects.toThrow(InvalidFilePathError);
  });

  it('blocks null byte injection', async () => {
    await expect(
      adapter.openFileStream({
        baseDirectory: tempRoot,
        relativePath: 'documents/file.pdf\0.png',
        allowSubdirectories: true,
        disposition: 'inline',
      }),
    ).rejects.toThrow(InvalidFilePathError);
  });

  it('throws FileNotFoundOnDiskError when file does not exist', async () => {
    await expect(
      adapter.openFileStream({
        baseDirectory: tempRoot,
        relativePath: 'documents/PLANILLA_AGUA/2026-12-04/missing.pdf',
        allowSubdirectories: true,
        disposition: 'inline',
      }),
    ).rejects.toThrow(FileNotFoundOnDiskError);
  });
});
