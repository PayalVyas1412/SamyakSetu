import { Routes } from '@angular/router';
import { Auth } from './features/authentication/auth/auth';
import { authGuard } from './core/Guards/auth-guard';
import { Home } from './features/home/home/home';
import { AppShell } from './core/layout/app-shell/app-shell';
import { Configuration } from './features/config/configuration/configuration';
import { Adminconfiguration } from './features/config/adminconfiguration/adminconfiguration';
import { Dashboard } from './features/dashboard/dashboard/dashboard';
import { Transaction } from './features/transaction/transaction/transaction';
import { ProcessList } from './features/config/configuration/process-master/pages/process-list/process-list';
import { CustomerList } from './features/config/configuration/customer-details/pages/customer-list/customer-list';
import { ReturnPacketList } from './features/config/configuration/return-packet/pages/return-packet-list/return-packet-list';
import { BarcodeListComponent } from './features/config/configuration/barcode-master/pages/barcode-list/barcode-list';
import { EmployeeList } from './features/config/configuration/employee-details/pages/employee-list/employee-list';
import { IssuePacketList } from './features/transaction/issue-packet/pages/issue-packet-list/issue-packet-list';
import { CompanyList } from './features/config/configuration/company-master/pages/company-list/company-list';
export const routes: Routes = [
    {
        path:'',
        redirectTo:'login',
        pathMatch:'full'
    },
    {
        path:'login',
        component:Auth,

    },
    {
        path: '',
        component: AppShell,
        canActivateChild: [authGuard],
        children: [
        {
            path: 'home',
            component: Home,
        },
        {
            path: 'configuration',
            component: Configuration,
        },
        {
            path: 'configuration/process-master',
            component: ProcessList,
        },
        {
            path: 'configuration/company-master',
            component: CompanyList,
        },
        {
            path: 'configuration/customer-details',
            component: CustomerList,
        },
        {
            path: 'configuration/employee-details',
            component: EmployeeList,
        },
        {
            path: 'configuration/return-packet',
            redirectTo: 'transaction-module/return-packet',
            pathMatch: 'full',
        },
        {
            path: 'configuration/barcode-master',
            component: BarcodeListComponent,
        },
        {
            path: 'admin-configuration',
            component: Adminconfiguration,
        },
        {
            path: 'dashboard',
            component: Dashboard,
        },
        {
            path: 'transaction-module',
            component: Transaction,
        },
        {
            path: 'transaction-module/issue-packet',
            component: IssuePacketList,
        },
        {
            path: 'transaction-module/return-packet',
            component: ReturnPacketList,
        },
        {
            path: '',
            pathMatch: 'full',
            redirectTo: 'home',
        },
        ],
    },
    {
        path:'**',
        redirectTo:'login'
    }
];
