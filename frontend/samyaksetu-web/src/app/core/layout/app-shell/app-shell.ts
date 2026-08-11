import { Component } from '@angular/core';
import { TopNav } from '../../theme/top-nav/top-nav';
import { Sidebar } from '../../theme/sidebar/sidebar';
import { Header } from '../../theme/header/header';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-app-shell',
  imports: [RouterOutlet, Header, Sidebar, TopNav],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.scss',
})
export class AppShell {}
