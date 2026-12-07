import { Readable } from 'stream';
import { RpcException } from '@nestjs/microservices';
import { Response } from 'express';
import {
  FileCategoryNotFoundError,
  FileNotFoundOnDiskError,
  InvalidFilePathError,
} from '../../domain/errors/file-serve.errors';
import { HttpFileStreamPresenter } from './http-file-stream.presenter';

function createMockResponse() {
  const res = {
    headersSent: false,
    setHeader: jest.fn(),
    status: jest.fn(),
    json: jest.fn(),
    end: jest.fn(),
  };
  res.status.mockReturnValue(res);
  return res;
}

describe('HttpFileStreamPresenter', () => {
  let presenter: HttpFileStreamPresenter;

  beforeEach(() => {
    presenter = new HttpFileStreamPresenter();
  });

  it('sets secure headers and pipes stream to response', () => {
    const res = createMockResponse();
    const pipeSpy = jest.fn();
    const fakeStream = new Readable({ read() {} });
    fakeStream.pipe = pipeSpy as unknown as typeof fakeStream.pipe;

    presenter.send(
      {
        stream: fakeStream,
        mimeType: 'application/pdf',
        fileName: 'planilla.pdf',
        disposition: 'inline',
        absolutePath: '/tmp/planilla.pdf',
      },
      res as unknown as Response,
    );

    expect(res.setHeader).toHaveBeenCalledWith(
      'Content-Type',
      'application/pdf',
    );
    expect(res.setHeader).toHaveBeenCalledWith(
      'Content-Disposition',
      'inline; filename="planilla.pdf"',
    );
    expect(res.setHeader).toHaveBeenCalledWith(
      'X-Content-Type-Options',
      'nosniff',
    );
    expect(pipeSpy).toHaveBeenCalledWith(res);
  });

  it('maps FileCategoryNotFoundError to HTTP 404', () => {
    const res = createMockResponse();
    presenter.handleError(
      new FileCategoryNotFoundError('foo', ['readings', 'documents']),
      res as unknown as Response,
    );

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      statusCode: 404,
      message: expect.stringContaining('Unknown file category: "foo"'),
    });
  });

  it('maps InvalidFilePathError to HTTP 403 when path traversal occurs', () => {
    const res = createMockResponse();
    presenter.handleError(
      new InvalidFilePathError('Path traversal is not allowed', 403),
      res as unknown as Response,
    );

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({
      statusCode: 403,
      message: 'Path traversal is not allowed',
    });
  });

  it('maps FileNotFoundOnDiskError to HTTP 404', () => {
    const res = createMockResponse();
    presenter.handleError(
      new FileNotFoundOnDiskError('documents/PLANILLA_AGUA/missing.pdf'),
      res as unknown as Response,
    );

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      statusCode: 404,
      message: 'File not found: documents/PLANILLA_AGUA/missing.pdf',
    });
  });

  it('maps RpcException statusCode and message cleanly', () => {
    const res = createMockResponse();
    presenter.handleError(
      new RpcException({ statusCode: 404, message: 'Documento no encontrado' }),
      res as unknown as Response,
    );

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      statusCode: 404,
      message: 'Documento no encontrado',
    });
  });
});
