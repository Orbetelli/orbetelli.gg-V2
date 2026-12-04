import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConquistaToastComponent } from './shared/conquista-toast.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ConquistaToastComponent],
  template: `<router-outlet /><app-conquista-toast />`,
})
export class App {}