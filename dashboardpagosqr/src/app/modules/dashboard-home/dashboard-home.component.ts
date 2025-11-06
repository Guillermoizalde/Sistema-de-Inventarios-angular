import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ClienteService } from '../../services/cliente.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-dashboard-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './dashboard-home.component.html',
  styleUrls: ['./dashboard-home.component.css']
})
export class HomeComponent implements OnInit {
  clientes: any[] = [];
  mostrarModal: boolean = false;
  registroForm!: FormGroup;
  mensajeExito: string = '';
  mensajeError: string = '';
  cargando: boolean = false;
  modoEdicion: boolean = false;
  clienteEditandoId: number | null = null;

  constructor(
    private clienteService: ClienteService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.cargarClientes();
    this.inicializarFormulario();
  }

  cargarClientes(): void {
    this.clienteService.obtenerClientes().subscribe({
      next: (data) => {
        this.clientes = data;
        console.log('Clientes cargados:', this.clientes);
      },
      error: (error) => {
        console.error('Error al obtener clientes:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'No se pudieron cargar los clientes',
          confirmButtonText: 'Cerrar'
        });
      }
    });
  }

  inicializarFormulario(): void {
    this.registroForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      fechaNacimiento: ['', [Validators.required, this.validadorEdadMinima(18)]],
      celular: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      correoElectronico: ['', [Validators.required, Validators.email]]
    });
  }

  validadorEdadMinima(edadMinima: number) {
    return (control: any) => {
      if (!control.value) return null;
      const fechaNacimiento = new Date(control.value);
      const hoy = new Date();
      let edad = hoy.getFullYear() - fechaNacimiento.getFullYear();
      const mes = hoy.getMonth() - fechaNacimiento.getMonth();
      if (mes < 0 || (mes === 0 && hoy.getDate() < fechaNacimiento.getDate())) {
        edad--;
      }
      if (fechaNacimiento > hoy) return { fechaFutura: true };
      if (edad < edadMinima) return { edadMinima: { requiere: edadMinima, actual: edad } };
      return null;
    };
  }

  get nombre() { return this.registroForm.get('nombre'); }
  get fechaNacimiento() { return this.registroForm.get('fechaNacimiento'); }
  get celular() { return this.registroForm.get('celular'); }
  get correoElectronico() { return this.registroForm.get('correoElectronico'); }

  abrirModal(): void {
    this.modoEdicion = false;
    this.clienteEditandoId = null;
    this.mostrarModal = true;
    this.limpiarFormulario();
  }

  abrirModalEditar(cliente: any): void {
    this.modoEdicion = true;
    this.clienteEditandoId = cliente.id;
    this.mostrarModal = true;
    
    // Convertir fecha al formato yyyy-MM-dd para el input type="date"
    const fechaFormateada = this.formatearFechaParaInput(cliente.fechaNacimiento);
    
    this.registroForm.patchValue({
      nombre: cliente.nombre,
      fechaNacimiento: fechaFormateada,
      celular: cliente.celular,
      correoElectronico: cliente.correoElectronico
    });
  }

  formatearFechaParaInput(fecha: string): string {
    // Si la fecha viene en formato ISO (2000-01-15T00:00:00)
    if (fecha.includes('T')) {
      return fecha.split('T')[0];
    }
    // Si ya está en formato yyyy-MM-dd
    return fecha;
  }

  cerrarModal(): void {
    this.mostrarModal = false;
    this.modoEdicion = false;
    this.clienteEditandoId = null;
    this.limpiarFormulario();
  }

  onSubmit(): void {
    if (this.registroForm.invalid) {
      this.registroForm.markAllAsTouched();
      return;
    }

    this.cargando = true;

    if (this.modoEdicion && this.clienteEditandoId) {
      // ACTUALIZAR CLIENTE
      this.clienteService.actualizarCliente(this.clienteEditandoId, this.registroForm.value).subscribe({
        next: () => {
          this.cargando = false;
          Swal.fire({
            icon: 'success',
            title: '¡Cliente actualizado!',
            text: 'Los datos se han actualizado correctamente 🎉',
            confirmButtonText: 'Aceptar',
            customClass: {
              popup: 'swal-front'
            }
          }).then(() => {
            this.cerrarModal();
            this.cargarClientes();
          });
        },
        error: (error) => {
          this.cargando = false;
          let mensaje = 'Error al actualizar el cliente. Intenta nuevamente.';
          if (error.status === 409) {
            mensaje = 'El correo o celular ya están registrados.';
          }
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: mensaje,
            confirmButtonText: 'Cerrar',
            customClass: {
              popup: 'swal-front'
            }
          });
        }
      });
    } else {
      // CREAR CLIENTE
      this.clienteService.crearCliente(this.registroForm.value).subscribe({
        next: () => {
          this.cargando = false;
          Swal.fire({
            icon: 'success',
            title: '¡Cliente registrado!',
            text: 'El cliente se ha guardado correctamente 🎉',
            confirmButtonText: 'Aceptar',
            customClass: {
              popup: 'swal-front'
            }
          }).then(() => {
            this.cerrarModal();
            this.cargarClientes();
          });
        },
        error: (error) => {
          this.cargando = false;
          let mensaje = 'Error al registrar el cliente. Intenta nuevamente.';
          if (error.status === 409) {
            mensaje = 'El correo o celular ya están registrados.';
          }
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: mensaje,
            confirmButtonText: 'Cerrar',
            customClass: {
              popup: 'swal-front'
            }
          });
        }
      });
    }
  }

  eliminarCliente(cliente: any): void {
    Swal.fire({
      title: '¿Estás seguro?',
      html: `¿Deseas eliminar al cliente <strong>${cliente.nombre}</strong>?<br>Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      customClass: {
        popup: 'swal-front'
      }
    }).then((result) => {
      if (result.isConfirmed) {
        this.clienteService.eliminarCliente(cliente.id).subscribe({
          next: () => {
            Swal.fire({
              icon: 'success',
              title: '¡Eliminado!',
              text: 'El cliente ha sido eliminado correctamente',
              confirmButtonText: 'Aceptar',
              customClass: {
                popup: 'swal-front'
              }
            });
            this.cargarClientes();
          },
          error: (error) => {
            console.error('Error al eliminar:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'No se pudo eliminar el cliente. Intenta nuevamente.',
              confirmButtonText: 'Cerrar',
              customClass: {
                popup: 'swal-front'
              }
            });
          }
        });
      }
    });
  }

  limpiarFormulario(): void {
    this.registroForm.reset();
    this.mensajeExito = '';
    this.mensajeError = '';
  }
}