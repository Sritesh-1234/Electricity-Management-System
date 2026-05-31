export const ADMIN_DASHBOARD_STATS = [
  {
    key: 'customers',
    label: 'Customers',
    icon: 'pi pi-users',
    theme: 'action-icon-violet',
    route: '/admin/customers',
  },
  {
    key: 'consumers',
    label: 'Consumers',
    icon: 'pi pi-link',
    theme: 'action-icon-blue',
    route: '/admin/consumers',
  },
  {
    key: 'bills',
    label: 'Bills',
    icon: 'pi pi-file',
    theme: 'action-icon-violet',
    route: '/admin/bills',
  },
  {
    key: 'complaints',
    label: 'Open Complaints',
    icon: 'pi pi-comments',
    theme: 'action-icon-blue',
    route: '/admin/complaints',
  },
] as const;

export const ADMIN_QUICK_ACTIONS = [
  {
    label: 'Add Customer',
    description: 'Create a new customer account with login credentials',
    icon: 'pi pi-user-plus',
    route: '/admin/customers/new',
    theme: 'action-icon-violet',
  },
  {
    label: 'Link Consumer',
    description: 'Assign a consumer number to an existing customer',
    icon: 'pi pi-link',
    route: '/admin/consumers/new',
    theme: 'action-icon-blue',
  },
  {
    label: 'Add Bill',
    description: 'Generate and assign a bill to a consumer',
    icon: 'pi pi-file-edit',
    route: '/admin/bills/add',
    theme: 'action-icon-violet',
  },
  {
    label: 'Manage Complaints',
    description: 'Review and update customer complaints',
    icon: 'pi pi-inbox',
    route: '/admin/complaints',
    theme: 'action-icon-blue',
  },
] as const;

export type AdminDashboardStatKey = (typeof ADMIN_DASHBOARD_STATS)[number]['key'];
