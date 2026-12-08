import { Inject, Injectable } from '@nestjs/common';
import {
  FileCategoryNotFoundError,
  FileNotFoundOnDiskError,
} from '../../domain/errors/file-serve.errors';
import {
  FILE_STORAGE_PORT,
  FileDisposition,
  IFileStoragePort,
  ResolvedFileResource,
} from '../../domain/ports/file-storage.port';
import { FILE_CATEGORY_FALLBACK_MAP } from '../../files-type.map';

export interface ResolveByCategoryInput {
  readonly category: string;
  readonly relativePath: string;
  readonly allowSubdirectories: boolean;
  readonly disposition: FileDisposition;
  readonly mimeTypeOverride?: string;
  readonly downloadFileName?: string;
}

export interface ResolveByBaseDirectoryInput {
  readonly baseDirectory: string;
  readonly relativePath: string;
  readonly disposition: FileDisposition;
  readonly mimeTypeOverride?: string;
  readonly downloadFileName?: string;
}

@Injectable()
export class ResolveProtectedFileUseCase {
  constructor(
    @Inject(FILE_STORAGE_PORT)
    private readonly fileStorage: IFileStoragePort,
  ) {}

  async executeByCategory(
    input: ResolveByCategoryInput,
  ): Promise<ResolvedFileResource> {
    const baseDirectory = this.fileStorage.resolveCategoryDirectory(
      input.category,
    );
    if (!baseDirectory) {
      throw new FileCategoryNotFoundError(
        input.category,
        this.fileStorage.getAllowedCategories(),
      );
    }

    try {
      return await this.fileStorage.openFileStream({
        baseDirectory,
        relativePath: input.relativePath,
        allowSubdirectories: input.allowSubdirectories,
        disposition: input.disposition,
        mimeTypeOverride: input.mimeTypeOverride,
        downloadFileName: input.downloadFileName,
      });
    } catch (error: unknown) {
      if (
        !(error instanceof FileNotFoundOnDiskError) ||
        input.allowSubdirectories
      ) {
        throw error;
      }

      const fallbackCategories = FILE_CATEGORY_FALLBACK_MAP[input.category];
      if (!fallbackCategories || fallbackCategories.length === 0) {
        throw error;
      }

      for (const fallbackCategory of fallbackCategories) {
        const fallbackDir =
          this.fileStorage.resolveCategoryDirectory(fallbackCategory);
        if (!fallbackDir) continue;
        try {
          return await this.fileStorage.openFileStream({
            baseDirectory: fallbackDir,
            relativePath: input.relativePath,
            allowSubdirectories: false,
            disposition: input.disposition,
            mimeTypeOverride: input.mimeTypeOverride,
            downloadFileName: input.downloadFileName,
          });
        } catch (fallbackError: unknown) {
          if (!(fallbackError instanceof FileNotFoundOnDiskError)) {
            throw fallbackError;
          }
        }
      }

      throw error;
    }
  }

  async executeByBaseDirectory(
    input: ResolveByBaseDirectoryInput,
  ): Promise<ResolvedFileResource> {
    return this.fileStorage.openFileStream({
      baseDirectory: input.baseDirectory,
      relativePath: input.relativePath,
      allowSubdirectories: true,
      disposition: input.disposition,
      mimeTypeOverride: input.mimeTypeOverride,
      downloadFileName: input.downloadFileName,
    });
  }
}
