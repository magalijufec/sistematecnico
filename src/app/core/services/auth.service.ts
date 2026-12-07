import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Login } from '../models/login';
import { LoginResponse } from '../models/login-response';
import { Router } from '@angular/router';
import { CambiarPassword } from '../models/cambiar-password';
import { environment } from '../../environments/environment';

interface JwtPayload {
    exp?: number;
    sub?: string;
    unique_name?: string;
    role?: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {

    private http = inject(HttpClient);
    private router = inject(Router);
    private api = `${environment.apiUrl}/auth`;
    private cerrandoSesion = false;

    login(dto: Login): Observable<LoginResponse> {

        return this.http
            .post<LoginResponse>(
                `${this.api}/login`,
                dto
            )
            .pipe(
                tap(response => {
                    localStorage.setItem(
                        'token',
                        response.token
                    );

                    localStorage.setItem(
                        'usuario',
                        JSON.stringify(response)
                    );

                })

            );
    }

    logout(sesionExpirada = false): void {
    if (this.cerrandoSesion) {
      return;
    }

    this.cerrandoSesion = true;

    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    localStorage.removeItem('rol');
    localStorage.removeItem('usuarioId');

    void this.router
      .navigate(['/login'], {
        queryParams: sesionExpirada
          ? { sesionExpirada: true }
          : undefined,
        replaceUrl: true
      })
      .finally(() => {
        this.cerrandoSesion = false;
      });
  }

    obtenerToken(): string | null {
        return localStorage.getItem('token');
    }

    obtenerUsuario(): LoginResponse | null {
        const usuario = localStorage.getItem('usuario');
        if (!usuario)
            return null;
        return JSON.parse(usuario);
    }

    obtenerUsuarioId(): number | null {
        const usuario = this.obtenerUsuario();
        return usuario?.idUsuario ?? null;
    }

    obtenerClienteId(): number | null {
        const usuario = this.obtenerUsuario();
        return usuario?.clienteId ?? null;
    }

    estaLogueado(): boolean {
        return (this.obtenerToken() !== null && !this.tokenExpirado());
    }

    cambiarPassword(datos: CambiarPassword): Observable<any> {
        return this.http.post(
            `${this.api}/cambiar-password`,
            datos
        );
    }

    obtenerRol(): string | null {
        const token =
            this.obtenerToken();
        if (!token) {
            return null;
        }
        try {
            const partes =
                token.split('.');

            const payload =
                JSON.parse(
                    atob(partes[1])
                );

            return (
                payload[
                'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'
                ] ?? null
            );

        } catch (error) {

            console.error(
                'Error al leer JWT',
                error
            );
            return null;
        }
    }

    esAdministrador(): boolean {
        return this.obtenerRol() === 'Administrador';
    }

    tieneRol(...roles: string[]): boolean {
        const rol = this.obtenerRol();
        return !!rol && roles.includes(rol);
    }

    obtenerPayload(): JwtPayload | null {
        const token = this.obtenerToken();

        if (!token) {
            return null;
        }

        try {
            const partes = token.split('.');

            if (partes.length !== 3) {
                return null;
            }

            const payloadBase64 = partes[1]
                .replace(/-/g, '+')
                .replace(/_/g, '/');

            const payloadDecodificado = decodeURIComponent(
                atob(payloadBase64)
                    .split('')
                    .map(
                        caracter =>
                            `%${caracter.charCodeAt(0)
                                .toString(16)
                                .padStart(2, '0')}`
                    )
                    .join('')
            );

            return JSON.parse(payloadDecodificado) as JwtPayload;
        } catch {
            return null;
        }
    }

    obtenerFechaExpiracion(): Date | null {
        const payload = this.obtenerPayload();

        if (!payload?.exp) {
            return null;
        }

        return new Date(payload.exp * 1000);
    }

    tokenExpirado(margenSegundos = 30): boolean {
        const token = this.obtenerToken();

        if (!token) {
            return true;
        }

        const fechaExpiracion = this.obtenerFechaExpiracion();

        if (!fechaExpiracion) {
            return true;
        }

        const ahoraConMargen =
            Date.now() + margenSegundos * 1000;

        return fechaExpiracion.getTime() <= ahoraConMargen;
    }
}