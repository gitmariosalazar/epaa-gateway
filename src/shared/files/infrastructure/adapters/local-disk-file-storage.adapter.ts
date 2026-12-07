import { Injectable } from '@nestjs/common';
import { createReadStream } from 'fs';
import { access, constants as fsConstants } from 'fs/promises';
import { basename, join, resolve, sep } from 'path';
import {
  FileNotFoundOnDiskError,
  InvalidFilePathError,
} from '../../domain/errors/file-serve.errors';
import {
  IFileStoragePort,
  OpenFileStreamInput,
  ResolvedFileResource,
} from '../../domain/ports/file-storage.port';
import { resolveMimeType } from '../../domain/value-objects/file-mime-type';
import { FILE_TYPE_DIR_MAP } from '../../files-type.map';

@Injectable()
export class LocalDiskFileStorageAdapter implements IFileStoragePort {
  resolveCategoryDirectory(category: string): string | null {
    const dir = FILE_TYPE_DIR_MAP[category];
    return typeof dir === 'string' && dir.trim().length > 0 ? dir : null;
  }

  getAllowedCategories(): string[] {
    return Object.keys(FILE_TYPE_DIR_MAP);
  }

  async openFileStream(
    input: OpenFileStreamInput,
  ): Promise<ResolvedFileResource> {
    const absolutePath = this.resolveSafeAbsolutePath(
      input.baseDirectory,
      input.relativePath,
      input.allowSubdirectories,
    );

    try {
      await access(absolutePath, fsConstants.R_OK);
    } catch (error: unknown) {
      const fsError = error as NodeJS.ErrnoException;
      if (fsError?.code === 'ENOENT' || fsError?.code === 'ENOTDIR') {
        throw new FileNotFoundOnDiskError(input.relativePath);
      }
      throw error;
    }

    const diskFileName = basename(absolutePath);
    const displayFileName = this.sanitizeHeaderFileName(
      input.downloadFileName || diskFileName,
    );
    const mimeType = resolveMimeType(diskFileName, input.mimeTypeOverride);
    const stream = createReadStream(absolutePath);

    return {
      stream,
      mimeType,
      fileName: displayFileName,
      disposition: input.disposition,
      absolutePath,
    };
  }

  private resolveSafeAbsolutePath(
    baseDirectory: string,
    rawRelativePath: string,
    allowSubdirectories: boolean,
  ): string {
    if (!rawRelativePath || typeof rawRelativePath !== 'string') {
      throw new InvalidFilePathError('Invalid file path', 400);
    }

    if (rawRelativePath.includes('\0')) {
      throw new InvalidFilePathError('Invalid file path', 403);
    }

    const normalized = rawRelativePath.split('?')[0].split('#')[0].trim();
    if (!normalized) {
      throw new InvalidFilePathError('Invalid file path', 400);
    }

    const resolvedBase = resolve(baseDirectory);

    if (!allowSubdirectories) {
      const safeFileName = basename(normalized);
      if (!safeFileName || safeFileName === '.' || safeFileName === '..') {
        throw new InvalidFilePathError('Invalid filename', 400);
      }
      const flatPath = resolve(join(resolvedBase, safeFileName));
      if (!flatPath.startsWith(resolvedBase + sep)) {
        throw new InvalidFilePathError('Path traversal is not allowed', 403);
      }
      return flatPath;
    }

    const strippedLeadingSlash = normalized
      .replace(/\\/g, '/')
      .replace(/^\/+/, '');
    if (!strippedLeadingSlash) {
      throw new InvalidFilePathError('Invalid file path', 400);
    }

    const absolutePath = resolve(resolvedBase, strippedLeadingSlash);
    if (!absolutePath.startsWith(resolvedBase + sep)) {
      throw new InvalidFilePathError('Path traversal is not allowed', 403);
    }

    return absolutePath;
  }

  private sanitizeHeaderFileName(rawName: string): string {
    const clean = basename(rawName)
      .replace(/[\r\n"]/g, '_')
      .trim();
    return clean || 'file';
  }
}
