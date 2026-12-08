import { BadRequestException } from '@nestjs/common';
import {
  TankAnalyticsFilterQueryDto,
  TankAnalyticsKafkaPayload,
} from '../../domain/schemas/dto/request/tank-analytics-filter.request';

const MIN_VALID_YEAR = 1990;
const MAX_VALID_YEAR = 2100;
const MAX_TANK_CODE_LENGTH = 60;
const SAFE_TANK_CODE_PATTERN = /^[A-Za-z0-9_\-. ]+$/;

export class TankAnalyticsFilterMapper {
  public static toKafkaPayload(
    query: TankAnalyticsFilterQueryDto,
    includeExcludeDecember: boolean,
  ): TankAnalyticsKafkaPayload {
    const rawYear = query.year ?? query.anio;
    const rawTankCode = query.tankCode ?? query.codigoTanque;

    const year = TankAnalyticsFilterMapper.parseYear(rawYear);
    const tankCode = TankAnalyticsFilterMapper.parseTankCode(rawTankCode);

    if (!includeExcludeDecember) {
      return { year, tankCode };
    }

    const excludeDecember = TankAnalyticsFilterMapper.parseExcludeDecember(
      query.excludeDecember,
    );

    return {
      year,
      tankCode,
      excludeDecember,
    };
  }

  private static parseYear(rawYear: number | string | undefined): number {
    if (
      rawYear === undefined ||
      rawYear === null ||
      String(rawYear).trim() === ''
    ) {
      throw new BadRequestException(
        'El parámetro "year" (o "anio") es obligatorio.',
      );
    }

    const numericYear =
      typeof rawYear === 'number' ? rawYear : Number(String(rawYear).trim());

    if (
      !Number.isInteger(numericYear) ||
      numericYear < MIN_VALID_YEAR ||
      numericYear > MAX_VALID_YEAR
    ) {
      throw new BadRequestException(
        `El parámetro "year" debe ser un número entero entre ${MIN_VALID_YEAR} y ${MAX_VALID_YEAR}.`,
      );
    }

    return numericYear;
  }

  private static parseTankCode(rawTankCode: string | undefined): string {
    if (typeof rawTankCode !== 'string' || rawTankCode.trim() === '') {
      throw new BadRequestException(
        'El parámetro "tankCode" (o "codigoTanque") es obligatorio.',
      );
    }

    const normalizedCode = rawTankCode.trim();

    if (normalizedCode.length > MAX_TANK_CODE_LENGTH) {
      throw new BadRequestException(
        `El parámetro "tankCode" no puede exceder ${MAX_TANK_CODE_LENGTH} caracteres.`,
      );
    }

    if (!SAFE_TANK_CODE_PATTERN.test(normalizedCode)) {
      throw new BadRequestException(
        'El parámetro "tankCode" contiene caracteres no permitidos.',
      );
    }

    return normalizedCode;
  }

  private static parseExcludeDecember(
    rawValue: boolean | string | undefined,
  ): boolean {
    if (rawValue === undefined) {
      return true;
    }

    if (typeof rawValue === 'boolean') {
      return rawValue;
    }

    const normalized = rawValue.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1') {
      return true;
    }
    if (normalized === 'false' || normalized === '0') {
      return false;
    }

    throw new BadRequestException(
      'El parámetro "excludeDecember" debe ser un booleano válido (true o false).',
    );
  }
}
