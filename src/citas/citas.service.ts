import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { PacientesService } from '../pacientes/pacientes.service.js';

@Injectable()
export class CitasService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pacientesService: PacientesService,
  ) {}

  async create(data: {
    patientId: number;
    medicId: number;
    date: string | Date;
    reason: string;
    notes?: string;
  }) {
    const paciente = await this.pacientesService.findOne(data.patientId);
    if (!paciente) {
      throw new NotFoundException('El paciente no existe');
    }

    return this.prisma.appointment.create({
      data: {
        patientId: data.patientId,
        medicId: data.medicId,
        date: new Date(data.date),
        reason: data.reason,
        notes: data.notes,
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
