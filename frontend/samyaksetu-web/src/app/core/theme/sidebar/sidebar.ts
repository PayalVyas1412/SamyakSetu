import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface SidebarLink {
  route: string;
  icon: string;
  label: string;
}
@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  links: SidebarLink[] = [
    { route: '/home', icon: 'HM', label: 'Home' },
    { route: '/configuration', icon: 'CF', label: 'Configuration' },
    { route: '/admin-configuration', icon: 'AC', label: 'Admin Configuration' },
    { route: '/dashboard', icon: 'DB', label: 'Dashboard' },
    { route: '/transaction-module', icon: 'TM', label: 'Transaction Module' }
  ];
}
