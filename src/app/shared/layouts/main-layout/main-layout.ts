import { Component, OnInit, ViewChild, inject } from '@angular/core';
import {
  RouterOutlet,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import { MatSidenavModule, MatSidenav } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';

import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';

import { MENU } from '../../../core/constants/menu';
import { AuthService } from '../../../core/services/auth.service';
import { MatMenuModule } from '@angular/material/menu';
import { MenuItem } from '../../../core/models/menu-item';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,

    MatSidenavModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatListModule,
    MatMenuModule
  ],
  templateUrl: './main-layout.html',
  styleUrls: ['./main-layout.scss']
})
export class MainLayoutComponent implements OnInit {

  protected menu = MENU;

  @ViewChild('drawer')
  drawer!: MatSidenav;
  private authService = inject(AuthService);
  private breakpointObserver = inject(BreakpointObserver);

  esMovil = false;
  nombreUsuario : string | undefined = '' ;
  esAdministrador = false;
  menuVisible: MenuItem[] = [];
  version = '261207';

  ngOnInit(): void {

    this.nombreUsuario = this.authService.obtenerUsuario()?.userName;
    this.esAdministrador = this.authService.esAdministrador();

    this.breakpointObserver
      .observe([Breakpoints.Handset])
      .subscribe(result => {

        this.esMovil = result.matches;

      });

      const rol = this.authService.obtenerRol(); 
      this.menuVisible = this.menu.filter(
        item => item.roles.includes(rol ?? '') );

  }

  toggleMenu(): void {

    this.drawer.toggle();

  }

  navegar(): void {
    // En celular cerramos el menú
    if (this.esMovil) {
      this.drawer.close();
    }
  }

  cerrarSesion(): void {
    this.authService.logout();
  }

}