import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, Matches } from 'class-validator';

export class GetNextSriSequentialGatewayRequest {
  @ApiProperty({ example: '001', description: '3-digit SRI establishment code' })
  @IsString()
  @Matches(/^[0-9]{3}$/)
  establishment: string;

  @ApiProperty({ example: '001', description: '3-digit SRI emission point code' })
  @IsString()
  @Matches(/^[0-9]{3}$/)
  emissionPoint: string;

  @ApiPropertyOptional({
    example: '01',
    description: 'SRI document code (01=Invoice, 04=Credit Note, 05=Debit Note, 00=Internal Title)',
  })
  @IsOptional()
  @IsString()
  sriDocumentCode?: string;

  @ApiPropertyOptional({
    example: 2,
    enum: [1, 2],
    description: 'SRI environment (1=Test, 2=Production)',
  })
  @IsOptional()
  @IsIn([1, 2])
  sriEnvironment?: 1 | 2;
}
