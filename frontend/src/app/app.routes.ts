import { Route, Routes } from '@angular/router';

import {
  forcePasswordGuard,
  forcePasswordPageGuard,
} from './core/guards/force-password.guard';

import { LandingPage } from './features/landing/pages/landing/landing';
import { ChangePasswordPage } from './features/auth/change-password/change-password';
import { ForceChangePasswordPage } from './features/auth/force-change-password/force-change-password';
import { ForgotPasswordPage } from './features/auth/forgot-password/forgot-password';
import { LoginPage } from './features/auth/login/login';
import { RegisterComponent } from './features/auth/register/register';
import { ResetPasswordPage } from './features/auth/reset-password/reset-password';
import { VerifyOtpPage } from './features/auth/verify-otp/verify-otp';
import { BillSummaryPage } from './features/customer/bill-summary/pages/bill-summary/bill-summary';
import { BillsPage } from './features/customer/bills/pages/bills/bills';
import { BillHistoryPage } from './features/customer/bill-history/pages/bill-history/bill-history';
import { ComplaintHistoryPage } from './features/customer/complaints/pages/complaint-history/complaint-history';
import { ComplaintsListPage } from './features/customer/complaints/pages/complaints-list/complaints-list';
import { ComplaintStatusDetailPage } from './features/customer/complaints/pages/complaint-status-detail/complaint-status-detail';
import { ComplaintStatusSearchPage } from './features/customer/complaints/pages/complaint-status-search/complaint-status-search';
import { RegisterComplaintPage } from './features/customer/complaints/pages/register-complaint/register-complaint';
import { InvoicePage } from './features/customer/invoice/pages/invoice/invoice';
import { PayBillPage } from './features/customer/pay-bill/pages/pay-bill/pay-bill';
import { PaymentSuccessPage } from './features/customer/payment-success/pages/payment-success/payment-success';
import { HomePage } from './features/home/pages/home';
import { CustomerListPage } from './features/admin/customers/pages/customer-list/customer-list';
import { NewCustomerPage } from './features/admin/customers/pages/new-customer/new-customer';
import { AdminDashboardPage } from './features/admin/dashboard/pages/admin-dashboard/admin-dashboard';
import { ConsumerListPage } from './features/admin/consumers/pages/consumer-list/consumer-list';
import { EditConsumerPage } from './features/admin/consumers/pages/edit-consumer/edit-consumer';
import { NewConsumerPage } from './features/admin/consumers/pages/new-consumer/new-consumer';
import { AddBillPage } from './features/admin/bills/pages/add-bill/add-bill';
import { BillManagementPage } from './features/admin/bills/pages/bill-management/bill-management';
import { AdminComplaintsPage } from './features/admin/complaints/pages/admin-complaints/admin-complaints';
import { UpdateComplaintPage } from './features/admin/complaints/pages/update-complaint/update-complaint';
import { SmeComplaintsListPage } from './features/sme/complaints/pages/complaints-list/complaints-list';
import { SmeComplaintDetailsPage } from './features/sme/complaints/pages/complaint-details/complaint-details';
import { SmeDashboardPage } from './features/sme/dashboard/pages/sme-dashboard/sme-dashboard';
import { CustomerProfilePage } from './features/customer/profile/pages/profile/profile';

const appRoutes: Routes = [
  { path: '', component: LandingPage },
  // TODO: canActivate: [customerAuthGuard] — authenticated customers only
  { path: 'customer/dashboard', component: HomePage },
  { path: 'home', redirectTo: 'customer/dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginPage },
  { path: 'forgot-password', component: ForgotPasswordPage },
  { path: 'verify-otp', component: VerifyOtpPage },
  { path: 'reset-password', component: ResetPasswordPage },
  // TODO: canActivate: [customerAuthGuard] — authenticated customers only
  { path: 'change-password', component: ChangePasswordPage },
  {
    path: 'force-change-password',
    component: ForceChangePasswordPage,
    canActivate: [forcePasswordPageGuard],
  },
  { path: 'register', component: RegisterComponent },
  { path: 'customer/bills', component: BillsPage },
  { path: 'customer/bill-summary', component: BillSummaryPage },
  { path: 'customer/pay-bill', component: PayBillPage },
  // { path: 'customer/paybill', redirectTo: 'customer/pay-bill', pathMatch: 'full' },
  // { path: 'customer/payment', redirectTo: 'customer/pay-bill', pathMatch: 'full' },
  { path: 'customer/payment-success/:transactionId', component: PaymentSuccessPage },
  // {
  //   path: 'customer/paymentstatus/:transactionId',
  //   redirectTo: 'customer/payment-success/:transactionId',
  //   pathMatch: 'full',
  // },
  // { path: 'customer/paymentstatus', redirectTo: 'customer/pay-bill', pathMatch: 'full' },
  { path: 'customer/invoice/:transactionId', component: InvoicePage },
  // TODO: canActivate: [customerAuthGuard] — authenticated customers only
  { path: 'customer/bill-history', component: BillHistoryPage },
  // { path: 'bills', redirectTo: 'customer/bills', pathMatch: 'full' },
  // { path: 'pay-bill', redirectTo: 'customer/pay-bill', pathMatch: 'full' },
  // { path: 'paybill', redirectTo: 'customer/pay-bill', pathMatch: 'full' },
  // { path: 'bill-history', redirectTo: 'customer/bill-history', pathMatch: 'full' },
  // TODO: canActivate: [customerAuthGuard] — authenticated customers only
  { path: 'customer/complaints/new', component: RegisterComplaintPage },
  // { path: 'customer/complaint/new', redirectTo: 'customer/complaints/new', pathMatch: 'full' },
  { path: 'customer/complaints/status/:complaintId', component: ComplaintStatusDetailPage },
  { path: 'customer/complaints/status', component: ComplaintStatusSearchPage },
  // { path: 'customer/complaint/status', redirectTo: 'customer/complaints/status', pathMatch: 'full' },
  { path: 'customer/complaints/history', component: ComplaintHistoryPage },
  { path: 'customer/complaints', component: ComplaintsListPage },
  // { path: 'customer/complaint', redirectTo: 'customer/complaints', pathMatch: 'full' },
  // { path: 'complaints', redirectTo: 'customer/complaints', pathMatch: 'full' },
  // { path: 'complaint-status', redirectTo: 'customer/complaints/status', pathMatch: 'full' },
  { path: 'customer/profile', component: CustomerProfilePage },
  // { path: 'profile', redirectTo: 'customer/profile', pathMatch: 'full' },
  // TODO: canActivate: [adminAuthGuard]
  { path: 'admin/dashboard', component: AdminDashboardPage },
  { path: 'admin/customers', component: CustomerListPage },
  { path: 'admin/customers/new', component: NewCustomerPage },
  // { path: 'admin/customer/new', redirectTo: 'admin/customers/new', pathMatch: 'full' },
  // { path: 'admin/customer', redirectTo: 'admin/customers', pathMatch: 'full' },
  { path: 'admin/consumers', component: ConsumerListPage },
  { path: 'admin/consumers/new', component: NewConsumerPage },
  // { path: 'admin/consumer/new', redirectTo: 'admin/consumers/new', pathMatch: 'full' },
  // { path: 'admin/consumer', redirectTo: 'admin/consumers', pathMatch: 'full' },
  { path: 'admin/consumers/:consumerId/edit', component: EditConsumerPage },
  { path: 'admin/bills', component: BillManagementPage },
  { path: 'admin/bills/add', component: AddBillPage },
  { path: 'admin/complaints', component: AdminComplaintsPage },
  { path: 'admin/complaints/update/:complaintId', component: UpdateComplaintPage },
  // TODO: canActivate: [smeAuthGuard] — authenticated SME users only
  { path: 'sme/dashboard', component: SmeDashboardPage },
  { path: 'sme/complaints', component: SmeComplaintsListPage },
  { path: 'sme/complaints/:complaintId', component: SmeComplaintDetailsPage },
  { path: '**', redirectTo: '' },
];

export const routes: Routes = appRoutes.map(applyForcePasswordGuard);

function applyForcePasswordGuard(route: Route): Route {
  const path = route.path ?? '';

  if (
    path.startsWith('customer/') ||
    path.startsWith('admin/') ||
    path.startsWith('sme/')
  ) {
    return {
      ...route,
      canActivate: [...(route.canActivate ?? []), forcePasswordGuard],
    };
  }

  return route;
}
