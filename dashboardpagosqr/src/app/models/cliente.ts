export interface Cliente {
  id?: number;
  nombre: string;
  fechaNacimiento: string; // tipo string porque viene como ISO date del backend
  celular: string;
  correoElectronico: string;
}
