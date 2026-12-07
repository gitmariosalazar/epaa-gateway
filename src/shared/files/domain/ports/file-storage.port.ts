import { Readable } from 'stream';

export const FILE_STORAGE_PORT = Symbol('FILE_STORAGE_PORT');

export type FileDisposition = 'inline' | 'attachment';

export interface OpenFileStreamInput {
  readonly baseDirectory: string;
  readonly relativePath: string;
  readonly allowSubdirectories: boolean;
  readonly disposition: FileDisposition;
  readonly mimeTypeOverride?: string;
  readonly downloadFileName?: string;
}

export interface ResolvedFileResource {
  readonly stream: Readable;
  readonly mimeType: string;
  readonly fileName: string;
  readonly disposition: FileDisposition;
  readonly absolutePath: string;
}

export interface IFileStoragePort {
  resolveCategoryDirectory(category: string): string | null;
  getAllowedCategories(): string[];
  openFileStream(input: OpenFileStreamInput): Promise<ResolvedFileResource>;
}
