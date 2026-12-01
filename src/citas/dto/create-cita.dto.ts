import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';

export class CreateCitaDto {
  @ApiProperty({ example: 1, description: 'ID del paciente' })
  @IsInt({ message: 'El id del paciente debe ser un número entero' })
  @IsPositive({ message: 'El id del paciente debe ser positivo' })
  patientId: number;

  @ApiProperty({ example: 1, description: 'ID del médico' })
  @IsInt({ message: 'El id del médico debe ser un número entero' })
  @IsPositive({ message: 'El id del médico debe ser positivo' })
  medicId: number;

  @ApiProperty({
    example: '2026-12-10T10:00:00.000Z',
    description: 'Fecha y hora programada de la cita (ISO 8601)',
  })
  @IsDateString({}, { message: 'La fecha debe tener un formato ISO válido' })
  @IsNotEmpty({ message: 'La fecha de la cita es obligatoria' })
  date: string;

  @ApiProperty({
    example: 'Consulta general',
    description: 'Motivo de la cita',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'El motivo debe ser un texto' })
  @IsNotEmpty({ message: 'El motivo de la cita es obligatorio' })
  reason: string;

  @ApiPropertyOptional({
    example: 'Primera valoración médica',
    description: 'Notas adicionales opcionales',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Las notas deben ser un texto' })
  notes?: string;
}
