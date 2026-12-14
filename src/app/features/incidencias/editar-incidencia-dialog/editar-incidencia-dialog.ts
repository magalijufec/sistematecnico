import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA
} from '@angular/material/dialog';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { forkJoin } from 'rxjs';

import { IncidenciasService } from '../../../core/services/incidencia.service';
import { ClienteService } from '../../../core/services/cliente.service';
import { ToastService } from '../../../core/services/toast.service';

import { CatalogosIncidencia } from '../../../core/models/catalogos-incidencia';
import { ClienteCombo } from '../../../core/models/cliente-combo';
import { EditarIncidenciaDto } from '../../../core/models/editar-incidencia';

@Component({
  selector: 'app-editar-incidencia-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './editar-incidencia-dialog.html',
  styleUrl: './editar-incidencia-dialog.scss'
})
export class EditarIncidenciaDialogComponent implements OnInit {

  formulario: FormGroup;

  catalogos!: CatalogosIncidencia;
  clientes: ClienteCombo[] = [];

  cargando = true;
  guardando = false;

  constructor(
    private fb: FormBuilder,
    private incidenciasService: IncidenciasService,
    private clienteService: ClienteService,
    private toastService: ToastService,
    private dialogRef: MatDialogRef<EditarIncidenciaDialogComponent>,

    @Inject(MAT_DIALOG_DATA)
    public data: { incidenciaId: number }
  ) {

    this.formulario = this.fb.group({
      clienteId: [null, Validators.required],
      destinoId: [null, Validators.required],
      asistenciaId: [null, Validators.required],
      tareaId: [null, Validators.required],
      otro: [''],
      comentario: [''],
      trabajoRealizado: [''],
      guardia: [false]
    });

  }

  ngOnInit(): void {
    this.cargarDatos();
  }

  get mostrarOtro(): boolean {

    if (!this.catalogos?.tareas) {
      return false;
    }

    const tareaId = this.formulario.get('tareaId')?.value;

    const tarea = this.catalogos.tareas.find(
      x => x.id === tareaId
    );

    return tarea?.nombre === 'Otros';
  }

  cargarDatos(): void {

    this.cargando = true;

    forkJoin({
      incidencia: this.incidenciasService.obtenerPorId(
        this.data.incidenciaId
      ),
      catalogos: this.incidenciasService.obtenerCatalogos(),
      clientes: this.clienteService.obtenerCombo()
    })
    .subscribe({

      next: ({ incidencia, catalogos, clientes }) => {

        this.catalogos = catalogos;
        this.clientes = clientes;

        this.formulario.patchValue({
          clienteId: incidencia.clienteId,
          destinoId: incidencia.destinoId,
          asistenciaId: incidencia.asistenciaId,
          tareaId: incidencia.incidenciaId,
          otro: incidencia.otro ?? '',
          trabajoRealizado: incidencia.trabajoRealizado ?? '',
          guardia: incidencia.guardia
        });

        this.cargando = false;
      },

      error: error => {

        console.error(
          'Error al cargar incidencia:',
          error
        );

        this.toastService.error(
          'No se pudieron cargar los datos de la incidencia.'
        );

        this.cargando = false;
        this.dialogRef.close(false);
      }

    });
  }

  guardar(): void {

    if (this.guardando) {
      return;
    }

    if (this.formulario.invalid) {

      this.formulario.markAllAsTouched();

      this.toastService.warning(
        'Complete los campos obligatorios.'
      );

      return;
    }

    const dto: EditarIncidenciaDto = {
      ...this.formulario.getRawValue()
    };

    this.guardando = true;

    this.incidenciasService
      .editar(this.data.incidenciaId, dto)
      .subscribe({

        next: () => {

          this.toastService.success(
            'Incidencia actualizada correctamente.'
          );

          this.dialogRef.close(true);
        },

        error: error => {

          this.guardando = false;

          const mensaje =
            typeof error?.error === 'string'
              ? error.error
              : error?.error?.message
                ?? error?.error?.title
                ?? 'No se pudo actualizar la incidencia.';

          this.toastService.error(mensaje);
        }

      });
  }

  cancelar(): void {
    this.dialogRef.close(false);
  }
}
