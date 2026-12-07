import { Injectable, Logger } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { Response } from 'express';
import { statusCode } from '../../../../settings/environments/status-code';
import { FileServeDomainError } from '../../domain/errors/file-serve.errors';
import { ResolvedFileResource } from '../../domain/ports/file-storage.port';

interface RpcErrorPayload {
  statusCode?: number;
  message?: string | string[];
}

@Injectable()
export class HttpFileStreamPresenter {
  private readonly logger = new Logger(HttpFileStreamPresenter.name);

  send(resource: ResolvedFileResource, response: Response): void {
    response.setHeader('Content-Type', resource.mimeType);
    response.setHeader(
      'Content-Disposition',
      `${resource.disposition}; filename="${resource.fileName}"`,
    );
    response.setHeader(
      'Cache-Control',
      'no-store, no-cache, must-revalidate, private',
    );
    response.setHeader('Pragma', 'no-cache');
    response.setHeader('X-Content-Type-Options', 'nosniff');

    resource.stream.on('error', (err: Error) => {
      this.logger.error(
        `Error streaming file ${resource.absolutePath}: ${err.message}`,
      );
      if (!response.headersSent) {
        response.status(statusCode.INTERNAL_SERVER_ERROR).json({
          statusCode: statusCode.INTERNAL_SERVER_ERROR,
          message: 'Error streaming file',
        });
      } else {
        response.end();
      }
    });

    resource.stream.pipe(response);
  }

  handleError(error: unknown, response: Response): void {
    if (response.headersSent) return;

    if (error instanceof FileServeDomainError) {
      response.status(error.statusCode).json({
        statusCode: error.statusCode,
        message: error.message,
      });
      return;
    }

    if (error instanceof RpcException) {
      const rpcError = error.getError();
      const payload: RpcErrorPayload =
        rpcError && typeof rpcError === 'object'
          ? (rpcError as RpcErrorPayload)
          : {
              statusCode: statusCode.INTERNAL_SERVER_ERROR,
              message:
                typeof rpcError === 'string' ? rpcError : 'Error serving file',
            };
      const code = payload.statusCode ?? statusCode.INTERNAL_SERVER_ERROR;
      response.status(code).json({
        statusCode: code,
        message: payload.message ?? 'Error serving file',
      });
      return;
    }

    const err = error as Error;
    this.logger.error(`Unexpected error serving file: ${err?.message}`);
    response.status(statusCode.INTERNAL_SERVER_ERROR).json({
      statusCode: statusCode.INTERNAL_SERVER_ERROR,
      message: 'Error serving file',
    });
  }
}
