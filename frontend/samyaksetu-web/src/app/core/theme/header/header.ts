import { Component } from '@angular/core';

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  firmName = 'Samyak Setu';
  firmTagline = 'Task Management Suite';
  clientName = 'Sopariwala Associates & Company';
  userName = 'John Doe';
  userRole = 'Firm Administrator';
}
