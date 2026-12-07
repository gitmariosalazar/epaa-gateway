import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';

export class OwnerDocumentDecisionGatewayDto {
  @ApiProperty({
    example: 'b3f1a2c4-9d8e-4f7b-a1c2-3d4e5f6a7b8c',
    description: 'UUID del documento en documents.documento a validar',
  })
  @IsUUID('all')
  documentId!: string;

  @ApiProperty({
    enum: ['APROBADO', 'RECHAZADO', 'PENDIENTE'],
    example: 'APROBADO',
    description:
      'Decisión del analista. Si es RECHAZADO el campo observation es obligatorio.',
  })
  @IsIn(['APROBADO', 'RECHAZADO', 'PENDIENTE'])
  validationStatus!: 'APROBADO' | 'RECHAZADO' | 'PENDIENTE';

  @ApiPropertyOptional({
    example: 'La escritura está incompleta; falta la razón de inscripción del Registro de la Propiedad.',
    description: 'Observación obligatoria cuando validationStatus = RECHAZADO',
  })
  @IsOptional()
  @IsString()
  observation?: string;
}

export class ValidateOwnerChangeDocumentsGatewayRequest {
  @ApiProperty({
    type: [OwnerDocumentDecisionGatewayDto],
    description: 'Decisiones individuales por cada documento del expediente',
    example: [
      {
        documentId: 'b3f1a2c4-9d8e-4f7b-a1c2-3d4e5f6a7b8c',
        validationStatus: 'APROBADO',
      },
      {
        documentId: 'c4d5e6f7-0a1b-4c2d-b3e4-5f6a7b8c9d0e',
        validationStatus: 'RECHAZADO',
        observation: 'Copia de escritura ilegible, subir versión certificada.',
      },
    ],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => OwnerDocumentDecisionGatewayDto)
  decisions!: OwnerDocumentDecisionGatewayDto[];

  @ApiPropertyOptional({
    example: 'Revisión documental de cambio de titularidad completada.',
    description: 'Comentario general opcional para el historial del trámite',
  })
  @IsOptional()
  @IsString()
  generalComment?: string;
}
