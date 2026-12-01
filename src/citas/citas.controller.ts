import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CitasService } from './citas.service.js';

@ApiTags('Citas')
@Controller('citas')
export class CitasController {
  constructor(private readonly citasService: CitasService) {}

  @Post()
  @ApiOperation({ summary: 'Agendar una nueva cita validando el paciente' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['patientId', 'medicId', 'date', 'reason'],
      properties: {
        patientId: { type: 'number', example: 1 },
        medicId: { type: 'number', example: 1 },
        date: {
          type: 'string',
          format: 'date-time',
          example: '2026-12-10T10:00:00.000Z',
        },
        reason: { type: 'string', example: 'Consulta general' },
        notes: { type: 'string', example: 'Revisión anual' },
      },
    },
  })
  create(@Body() body: any) {
    return this.citasService.create(body);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas las citas' })
  findAll() {
    return this.citasService.findAll();
  }
}
