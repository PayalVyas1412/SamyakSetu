import { Component } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { TopNavHelper } from './top-nav.helper';

@Component({
  selector: 'app-top-nav',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './top-nav.html',
  styleUrl: './top-nav.scss',
})
export class TopNav {
  showConfigLinks = false;
  showTransactionLinks = false;
  constructor(private router: Router) {
    this.updateVisibility(this.router.url);
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.updateVisibility(event.urlAfterRedirects);
      });
  }
  private updateVisibility(url: string): void {
    this.showConfigLinks = TopNavHelper.shouldShowLink(url, [
      '/configuration',
      '/configuration/process-master',
      '/configuration/company-master',
      '/configuration/customer-details',
      '/configuration/employee-details',
      '/configuration/barcode-master',
    ]);
    this.showTransactionLinks = TopNavHelper.shouldShowLink(url, [
      '/transaction-module',
      '/transaction-module/return-packet',
    ]);
  }
}
