import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ClienteService } from '../../services/cliente.service';
import Swal from 'sweetalert2';


@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './registro.component.html',
  styleUrls: ['./registro.component.css']
})
export class RegistroComponent implements OnInit {
  registroForm!: FormGroup;
  mensajeExito: string = '';
  mensajeError: string = '';
  cargando: boolean = false;

  constructor(
    private fb: FormBuilder,
    private clienteService: ClienteService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.inicializarFormulario();
  }

  inicializarFormulario(): void {
    this.registroForm = this.fb.group({
      nombre: ['', [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(100)
      ]],
      fechaNacimiento: ['', [
        Validators.required,
        this.validadorEdadMinima(18)
      ]],
      celular: ['', [
        Validators.required,
        Validators.pattern(/^[0-9]{10}$/)
      ]],
      correoElectronico: ['', [
        Validators.required,
        Validators.email
      ]]
    });
  }

  // Validador de edad mínima
  validadorEdadMinima(edadMinima: number) {
    return (control: any) => {
      if (!control.value) {
        return null;
      }

      const fechaNacimiento = new Date(control.value);
      const hoy = new Date();
      
      // Calcular la edad
      let edad = hoy.getFullYear() - fechaNacimiento.getFullYear();
      const mes = hoy.getMonth() - fechaNacimiento.getMonth();
      
      // Ajustar si aún no ha cumplido años este año
      if (mes < 0 || (mes === 0 && hoy.getDate() < fechaNacimiento.getDate())) {
        edad--;
      }

      // Validar que la fecha no sea futura
      if (fechaNacimiento > hoy) {
        return { fechaFutura: true };
      }

      // Validar edad mínima
      if (edad < edadMinima) {
        return { edadMinima: { requiere: edadMinima, actual: edad } };
      }

      return null;
    };
  }

  get nombre() {
    return this.registroForm.get('nombre');
  }

  get fechaNacimiento() {
    return this.registroForm.get('fechaNacimiento');
  }

  get celular() {
    return this.registroForm.get('celular');
  }

  get correoElectronico() {
    return this.registroForm.get('correoElectronico');
  }

  onSubmit(): void {
  if (this.registroForm.invalid) {
    this.registroForm.markAllAsTouched();
    return;
  }

  this.cargando = true;

  this.clienteService.crearCliente(this.registroForm.value).subscribe({
    next: () => {
      this.cargando = false;

      Swal.fire({
        icon: 'success',
        title: '¡Cliente registrado!',
        text: 'El cliente fue registrado exitosamente.',
        showConfirmButton: false,
        timer: 2000,
      });

      // Redirigir después del éxito
      setTimeout(() => {
        this.router.navigate(['/home']);
      }, 2000);
    },
    error: (error) => {
      this.cargando = false;

      let mensaje = 'Error al registrar el cliente. Intenta nuevamente.';

      if (error.status === 409) {
        mensaje = 'El correo o celular ya están registrados.';
      } else if (error.error?.message) {
        mensaje = error.error.message;
      }

      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: mensaje,
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#667eea',
      });
    }
  });

  }

  limpiarFormulario(): void {
    this.registroForm.reset();
    this.mensajeExito = '';
    this.mensajeError = '';
  }

  testAlert() {
  Swal.fire({
    title: '¡SweetAlert2 funciona!',
    text: 'La librería está correctamente instalada 🎉',
    icon: 'success',
    confirmButtonText: 'Ok'
  });
}

}