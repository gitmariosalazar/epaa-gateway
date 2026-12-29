import { HttpException, Logger } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { statusCode } from '../../../../../../settings/environments/status-code';

/**
 * LegacyGatewayErrorHelper — SRP helper para reenvío consistente de excepciones RPC/HTTP.
 */
export class LegacyGatewayErrorHelper {
  public static handle(logger: Logger, action: string, error: unknown): never {
    if (error instanceof HttpException || error instanceof RpcException) {
      throw error;
    }

    if (error instanceof Error) {
      logger.error(`Error in ${action}: ${error.message}`, error.stack);
      throw new RpcException({
        statusCode: statusCode.INTERNAL_SERVER_ERROR,
        message: error.message,
      });
    }

    if (typeof error === 'object' && error !== null) {
      logger.error(`Error in ${action}: ${JSON.stringify(error)}`);
      throw new RpcException(error);
    }

    const fallbackMessage = String(error);
    logger.error(`Error in ${action}: ${fallbackMessage}`);
    throw new RpcException({
      statusCode: statusCode.INTERNAL_SERVER_ERROR,
      message: fallbackMessage,
    });
  }
}
