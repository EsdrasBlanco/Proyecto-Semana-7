import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { PacientesService } from '../pacientes/pacientes.service.js';
import { CreateCitaDto } from './dto/create-cita.dto.js';

@Injectable()
export class CitasService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pacientesService: PacientesService,
  ) {}

  async create(dto: CreateCitaDto) {
    const paciente = await this.pacientesService.findOne(dto.patientId);
    if (!paciente) {
      throw new NotFoundException('El paciente no existe');
    }

    return this.prisma.appointment.create({
      data: {
        patientId: dto.patientId,
        medicId: dto.medicId,
        date: new Date(dto.date),
        reason: dto.reason,
        notes: dto.notes,
      },
      include: {
        patient: true,
        medic: true,
      },
    });
  }

  findAll() {
    return this.prisma.appointment.findMany({
      orderBy: { date: 'asc' },
      include: {
        patient: true,
        medic: true,
      },
    });
  }
}
