export interface IncidenciaFinalizada {
  id: number;
  usuarioId: number;
  fecha: string | Date;
  fechaFinalizado?: string | Date | null;
  usuario: string;
  usuarioFinalizado?: string;
  cliente: string;
  clienteId: number;
  tarea: string;
  incidenciaId: number;
  asistencia: string;
  asistenciaId: number;
  destino: string;
  destinoId: number;
  incidencia: string;
  otro?: string;
  trabajoRealizado?: string;
  guardia: boolean;
}
