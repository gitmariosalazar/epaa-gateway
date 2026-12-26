import { UnauthorizedException } from '@nestjs/common';
import { CrewsGatewayService } from './crews-gateway.service';
import { CrewsGatewayPort } from '../../domain/contracts/crews-gateway.port';
import {
  CREW_ASSIGNMENT_STATUS_CODES,
  CREW_STATUS_CODES,
  CREW_TYPE_CODES,
} from '../../domain/enums/crew.enums';

function createMockPort(): jest.Mocked<CrewsGatewayPort> {
  return {
    getCatalogs: jest.fn(),
    createCrew: jest.fn(),
    findAllCrews: jest.fn(),
    findCrewById: jest.fn(),
    updateCrew: jest.fn(),
    updateCrewStatus: jest.fn(),
    updateCrewLocation: jest.fn(),
    deleteCrew: jest.fn(),
    addCrewMember: jest.fn(),
    removeCrewMember: jest.fn(),
    syncCrewSpecialties: jest.fn(),
    syncCrewZones: jest.fn(),
    addCrewResource: jest.fn(),
    removeCrewResource: jest.fn(),
    createCrewUnavailability: jest.fn(),
    suggestCrewsForOrder: jest.fn(),
    checkScheduleConflicts: jest.fn(),
    assignCrewToOrder: jest.fn(),
    unassignCrewFromOrder: jest.fn(),
    updateCrewAssignmentStatus: jest.fn(),
    syncPendingOrdersMembers: jest.fn(),
    getCrewsKpis: jest.fn(),
    getActiveAssignments: jest.fn(),
    getUnifiedOrderAssignment: jest.fn(),
  };
}

describe('CrewsGatewayService', () => {
  let port: jest.Mocked<CrewsGatewayPort>;
  let service: CrewsGatewayService;

  beforeEach(() => {
    port = createMockPort();
    service = new CrewsGatewayService(port);
  });

  it('injects authenticated actor into createCrew payload', async () => {
    port.createCrew.mockResolvedValue({ crewId: 'crew-1' } as never);

    await service.createCrew(
      {
        name: 'Cuadrilla Norte',
        crewTypeCode: CREW_TYPE_CODES.EMERGENCIA,
        departmentId: 1,
      },
      'user-123',
    );

    expect(port.createCrew).toHaveBeenCalledWith({
      name: 'Cuadrilla Norte',
      crewTypeCode: CREW_TYPE_CODES.EMERGENCIA,
      departmentId: 1,
      createdByUserId: 'user-123',
    });
  });

  it('throws UnauthorizedException when actorUserId is missing on mutating calls', () => {
    expect(() =>
      service.updateCrewStatus(
        'crew-1',
        { statusCode: CREW_STATUS_CODES.EN_CAMPO },
        undefined,
      ),
    ).toThrow(UnauthorizedException);
  });

  it('merges route params and actorUserId on updateCrewAssignmentStatus', async () => {
    port.updateCrewAssignmentStatus.mockResolvedValue({
      assignmentId: 'asg-1',
    } as never);

    await service.updateCrewAssignmentStatus(
      'asg-1',
      {
        statusCode: CREW_ASSIGNMENT_STATUS_CODES.EN_SITIO,
        observations: 'Arribo confirmado',
      },
      'user-456',
    );

    expect(port.updateCrewAssignmentStatus).toHaveBeenCalledWith({
      assignmentId: 'asg-1',
      statusCode: CREW_ASSIGNMENT_STATUS_CODES.EN_SITIO,
      observations: 'Arribo confirmado',
      updatedByUserId: 'user-456',
    });
  });

  it('normalizes exitReason to null when removing a crew member', async () => {
    port.removeCrewMember.mockResolvedValue({} as never);

    await service.removeCrewMember('crew-1', 'worker-2', undefined, 'user-789');

    expect(port.removeCrewMember).toHaveBeenCalledWith({
      crewId: 'crew-1',
      workerId: 'worker-2',
      exitReason: null,
      removedByUserId: 'user-789',
    });
  });
});
