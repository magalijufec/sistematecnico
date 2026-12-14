export interface EditarIncidenciaDto {
  clienteId: number;
  destinoId: number;
  asistenciaId: number;
  tareaId: number;
  otro: string | null;
  comentario: string | null;
  trabajoRealizado: string | null;
  guardia: boolean;
}