import { BadRequestException } from '@nestjs/common';
import { SubmitWithDocumentsPayloadMapper } from './submit-with-documents-payload.mapper';

describe('SubmitWithDocumentsPayloadMapper', () => {
  it('parses SolicitudAdditionalInfoDto JSON string into typed object', () => {
    const parsed = SubmitWithDocumentsPayloadMapper.parseAdditionalInfo(
      JSON.stringify({
        nombres: 'Silvia',
        apellidos: 'Quinchiguango',
        email: 'silvia@example.com',
        telefono: '0991234567',
        referencia: 'Modesto Larrea y Línea Férrea',
        diametro_solicitado: '1/2',
        observaciones: 'Nueva acometida',
      }),
    );

    expect(parsed.nombres).toBe('Silvia');
    expect(parsed.diametro_solicitado).toBe('1/2');
  });

  it('throws BadRequestException on malformed JSON in additionalInfo', () => {
    expect(() =>
      SubmitWithDocumentsPayloadMapper.parseAdditionalInfo('{invalid-json'),
    ).toThrow(BadRequestException);
  });

  it('parses JSON array documentDescriptions preserving commas inside labels', () => {
    const descriptions =
      SubmitWithDocumentsPayloadMapper.parseDocumentDescriptions(
        JSON.stringify([
          'Cédula de Identidad - Titular',
          'Cédula de Identidad, Cónyuge',
          '',
        ]),
      );

    expect(descriptions).toEqual([
      'Cédula de Identidad - Titular',
      'Cédula de Identidad, Cónyuge',
      '',
    ]);
  });

  it('supports pipe-delimited fallback for documentDescriptions', () => {
    const descriptions =
      SubmitWithDocumentsPayloadMapper.parseDocumentDescriptions(
        'Titular|Cónyuge|Copropietario',
      );

    expect(descriptions).toEqual(['Titular', 'Cónyuge', 'Copropietario']);
  });
});
