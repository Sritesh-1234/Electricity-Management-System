import { AdminConsumerListItem, LinkedConsumerRecord } from '../../core/models/admin-consumer.models';

/**
 * US012 mock linked consumers and taken consumer numbers.
 * TODO: Replace with AdminConsumerService API responses.
 */

/** Globally taken consumer numbers — TODO: replace with API uniqueness check */
/** Generates a unique 13-digit consumer number — TODO: replace with backend assignment */
export function generateConsumerNumber(taken: string[]): string {
  let consumerNumber: string;
  do {
    consumerNumber = String(Math.floor(1_000_000_000_000 + Math.random() * 9_000_000_000_000));
  } while (taken.includes(consumerNumber));
  return consumerNumber;
}

export const MOCK_TAKEN_CONSUMER_NUMBERS: string[] = [
  '1234567890123',
  '2345678901234',
  '3456789012345',
  '4567890123456',
  '5678901234567',
  '6789012345678',
  '7890123456789',
  '8901234567890',
  '9012345678901',
  '0123456789012',
];

export const MOCK_LINKED_CONSUMERS: LinkedConsumerRecord[] = [
  {
    consumerNumber: '1234567890123',
    customerId: 'CUS10234',
    address: '42 MG Road, Pune, Maharashtra 411001',
    phoneNumber: '9876543210',
    email: 'john.doe@example.com',
    customerType: 'Residential',
    addedDate: '12 Jan 2026',
    status: 'Active',
  },
  {
    consumerNumber: '2345678901234',
    customerId: 'CUS10235',
    address: '15 Business Park, Ahmedabad, Gujarat 380015',
    phoneNumber: '9123456780',
    email: 'priya.shah@example.com',
    customerType: 'Commercial',
    addedDate: '18 Jan 2026',
    status: 'Active',
  },
  {
    consumerNumber: '3456789012345',
    customerId: 'CUS10237',
    address: '8 Lake View Apartments, Bangalore, Karnataka 560001',
    phoneNumber: '9012345678',
    email: 'ananya.gupta@example.com',
    customerType: 'Residential',
    addedDate: '22 Jan 2026',
    status: 'Active',
  },
  {
    consumerNumber: '4567890123456',
    customerId: 'CUS10237',
    address: 'Shop 3, Commercial Complex, Bangalore, Karnataka 560002',
    phoneNumber: '9012345678',
    email: 'ananya.gupta@example.com',
    customerType: 'Commercial',
    addedDate: '05 Feb 2026',
    status: 'Active',
  },
  {
    consumerNumber: '5678901234567',
    customerId: 'CUS10238',
    address: '22 Industrial Area, Ludhiana, Punjab 141003',
    phoneNumber: '8899001122',
    email: 'vikram.singh@example.com',
    customerType: 'Commercial',
    addedDate: '10 Feb 2026',
    status: 'Active',
  },
  {
    consumerNumber: '6789012345678',
    customerId: 'CUS10240',
    address: '5 Tech Park, Hyderabad, Telangana 500081',
    phoneNumber: '9654321098',
    email: 'arjun.desai@example.com',
    customerType: 'Commercial',
    addedDate: '14 Feb 2026',
    status: 'Active',
  },
  {
    consumerNumber: '7890123456789',
    customerId: 'CUS10241',
    address: '17 Green Valley, Chennai, Tamil Nadu 600028',
    phoneNumber: '9543210987',
    email: 'kavya.reddy@example.com',
    customerType: 'Residential',
    addedDate: '20 Feb 2026',
    status: 'Active',
  },
  {
    consumerNumber: '8901234567890',
    customerId: 'CUS10243',
    address: '9 Hilltop Residency, Jaipur, Rajasthan 302001',
    phoneNumber: '9321098765',
    email: 'neha.sharma@example.com',
    customerType: 'Residential',
    addedDate: '01 Mar 2026',
    status: 'Active',
  },
  {
    consumerNumber: '9012345678901',
    customerId: 'CUS10243',
    address: 'Plot 12, Solar Farm, Jaipur, Rajasthan 302017',
    phoneNumber: '9321098765',
    email: 'neha.sharma@example.com',
    customerType: 'Commercial',
    addedDate: '08 Mar 2026',
    status: 'Active',
  },
  {
    consumerNumber: '0123456789012',
    customerId: 'CUS10244',
    address: '33 Trade Center, Mumbai, Maharashtra 400001',
    phoneNumber: '9210987654',
    email: 'rohan.mehta@example.com',
    customerType: 'Commercial',
    addedDate: '15 Mar 2026',
    status: 'Active',
  },
];

/**
 * US013 mock consumer list — replace with AdminConsumerService.getConsumers() API response.
 * TODO: Remove when backend is ready.
 */
export const MOCK_CONSUMER_LIST: AdminConsumerListItem[] = [
  { consumerNumber: '1234567890123', customerName: 'John Doe', customerId: 'CUS10234', section: 'West Zone', customerType: 'Residential', phone: '9876543210', email: 'john.doe@example.com', address: '42 MG Road, Pune, Maharashtra 411001', connectionStatus: 'Active', status: 'Active', linkedDate: '12 Jan 2026' },
  { consumerNumber: '2345678901234', customerName: 'Priya Shah', customerId: 'CUS10235', section: 'West Zone', customerType: 'Commercial', phone: '9123456780', email: 'priya.shah@example.com', address: '15 Business Park, Ahmedabad, Gujarat 380015', connectionStatus: 'Active', status: 'Active', linkedDate: '18 Jan 2026' },
  { consumerNumber: '3456789012345', customerName: 'Ananya Gupta', customerId: 'CUS10237', section: 'South Zone', customerType: 'Residential', phone: '9012345678', email: 'ananya.gupta@example.com', address: '8 Lake View Apartments, Bangalore, Karnataka 560001', connectionStatus: 'Active', status: 'Active', linkedDate: '22 Jan 2026' },
  { consumerNumber: '4567890123456', customerName: 'Ananya Gupta', customerId: 'CUS10237', section: 'South Zone', customerType: 'Commercial', phone: '9012345678', email: 'ananya.gupta@example.com', address: 'Shop 3, Commercial Complex, Bangalore, Karnataka 560002', connectionStatus: 'Active', status: 'Active', linkedDate: '05 Feb 2026' },
  { consumerNumber: '5678901234567', customerName: 'Vikram Singh', customerId: 'CUS10238', section: 'North Zone', customerType: 'Commercial', phone: '8899001122', email: 'vikram.singh@example.com', address: '22 Industrial Area, Ludhiana, Punjab 141003', connectionStatus: 'Active', status: 'Active', linkedDate: '10 Feb 2026' },
  { consumerNumber: '6789012345678', customerName: 'Arjun Desai', customerId: 'CUS10240', section: 'South Zone', customerType: 'Commercial', phone: '9654321098', email: 'arjun.desai@example.com', address: '5 Tech Park, Hyderabad, Telangana 500081', connectionStatus: 'Inactive', status: 'Inactive', linkedDate: '14 Feb 2026' },
  { consumerNumber: '7890123456789', customerName: 'Kavya Reddy', customerId: 'CUS10241', section: 'South Zone', customerType: 'Residential', phone: '9543210987', email: 'kavya.reddy@example.com', address: '17 Green Valley, Chennai, Tamil Nadu 600028', connectionStatus: 'Active', status: 'Active', linkedDate: '20 Feb 2026' },
  { consumerNumber: '8901234567890', customerName: 'Neha Sharma', customerId: 'CUS10243', section: 'North Zone', customerType: 'Residential', phone: '9321098765', email: 'neha.sharma@example.com', address: '9 Hilltop Residency, Jaipur, Rajasthan 302001', connectionStatus: 'Active', status: 'Active', linkedDate: '01 Mar 2026' },
  { consumerNumber: '9012345678901', customerName: 'Neha Sharma', customerId: 'CUS10243', section: 'North Zone', customerType: 'Commercial', phone: '9321098765', email: 'neha.sharma@example.com', address: 'Plot 12, Solar Farm, Jaipur, Rajasthan 302017', connectionStatus: 'Active', status: 'Active', linkedDate: '08 Mar 2026' },
  { consumerNumber: '0123456789012', customerName: 'Rohan Mehta', customerId: 'CUS10244', section: 'West Zone', customerType: 'Commercial', phone: '9210987654', email: 'rohan.mehta@example.com', address: '33 Trade Center, Mumbai, Maharashtra 400001', connectionStatus: 'Active', status: 'Active', linkedDate: '15 Mar 2026' },
  { consumerNumber: '1100110011001', customerName: 'Meera Joshi', customerId: 'CUS10239', section: 'Central Zone', customerType: 'Residential', phone: '8765432109', email: 'meera.joshi@example.com', address: '14 Civil Lines, Nagpur, Maharashtra 440001', connectionStatus: 'Active', status: 'Active', linkedDate: '18 Mar 2026' },
  { consumerNumber: '2200220022002', customerName: 'Sanjay Kumar', customerId: 'CUS10242', section: 'East Zone', customerType: 'Commercial', phone: '9432109876', email: 'sanjay.kumar@example.com', address: '7 Park Street, Kolkata, West Bengal 700016', connectionStatus: 'Inactive', status: 'Inactive', linkedDate: '20 Mar 2026' },
  { consumerNumber: '3300330033003', customerName: 'Rahul Patel', customerId: 'CUS10236', section: 'West Zone', customerType: 'Residential', phone: '9988776655', email: 'rahul.patel@example.com', address: '21 Satellite Road, Ahmedabad, Gujarat 380015', connectionStatus: 'Active', status: 'Active', linkedDate: '22 Mar 2026' },
  { consumerNumber: '4400440044004', customerName: 'Divya Nair', customerId: 'CUS10245', section: 'South Zone', customerType: 'Residential', phone: '9109876543', email: 'divya.nair@example.com', address: '3 Marine Drive, Kochi, Kerala 682001', connectionStatus: 'Inactive', status: 'Inactive', linkedDate: '25 Mar 2026' },
  { consumerNumber: '5500550055005', customerName: 'Amit Verma', customerId: 'CUS10246', section: 'North Zone', customerType: 'Commercial', phone: '9098765432', email: 'amit.verma@example.com', address: '88 Connaught Place, New Delhi 110001', connectionStatus: 'Active', status: 'Active', linkedDate: '28 Mar 2026' },
  { consumerNumber: '6600660066006', customerName: 'Pooja Iyer', customerId: 'CUS10247', section: 'South Zone', customerType: 'Residential', phone: '9087654321', email: 'pooja.iyer@example.com', address: '12 Residency Road, Bangalore, Karnataka 560025', connectionStatus: 'Inactive', status: 'Inactive', linkedDate: '01 Apr 2026' },
  { consumerNumber: '7700770077007', customerName: 'Karan Malhotra', customerId: 'CUS10248', section: 'North Zone', customerType: 'Commercial', phone: '9076543210', email: 'karan.malhotra@example.com', address: '45 Sector 17, Chandigarh 160017', connectionStatus: 'Active', status: 'Active', linkedDate: '03 Apr 2026' },
  { consumerNumber: '8800880088008', customerName: 'Sneha Rao', customerId: 'CUS10249', section: 'East Zone', customerType: 'Residential', phone: '9065432109', email: 'sneha.rao@example.com', address: '6 Bhubaneswar Central, Odisha 751001', connectionStatus: 'Active', status: 'Active', linkedDate: '05 Apr 2026' },
  { consumerNumber: '9900990099009', customerName: 'Harish Choudhary', customerId: 'CUS10250', section: 'Central Zone', customerType: 'Commercial', phone: '9054321098', email: 'harish.choudhary@example.com', address: '19 Ring Road, Bhopal, Madhya Pradesh 462001', connectionStatus: 'Inactive', status: 'Inactive', linkedDate: '08 Apr 2026' },
  { consumerNumber: '1010101010101', customerName: 'Lakshmi Menon', customerId: 'CUS10251', section: 'South Zone', customerType: 'Residential', phone: '9043210987', email: 'lakshmi.menon@example.com', address: '2 Trivandrum Heights, Kerala 695001', connectionStatus: 'Inactive', status: 'Inactive', linkedDate: '10 Apr 2026' },
  { consumerNumber: '2020202020202', customerName: 'Rajesh Tiwari', customerId: 'CUS10252', section: 'Central Zone', customerType: 'Residential', phone: '9032109876', email: 'rajesh.tiwari@example.com', address: '33 Gomti Nagar, Lucknow, Uttar Pradesh 226010', connectionStatus: 'Inactive', status: 'Inactive', linkedDate: '12 Apr 2026' },
  { consumerNumber: '3030303030303', customerName: 'Fatima Khan', customerId: 'CUS10253', section: 'West Zone', customerType: 'Commercial', phone: '9021098765', email: 'fatima.khan@example.com', address: '5 Bandra Kurla Complex, Mumbai 400051', connectionStatus: 'Inactive', status: 'Inactive', linkedDate: '14 Apr 2026' },
  { consumerNumber: '4040404040404', customerName: 'Deepak Bhatt', customerId: 'CUS10254', section: 'North Zone', customerType: 'Residential', phone: '9010987654', email: 'deepak.bhatt@example.com', address: '11 Mall Road, Dehradun, Uttarakhand 248001', connectionStatus: 'Active', status: 'Active', linkedDate: '16 Apr 2026' },
  { consumerNumber: '5050505050505', customerName: 'Isha Agarwal', customerId: 'CUS10255', section: 'East Zone', customerType: 'Commercial', phone: '9009876543', email: 'isha.agarwal@example.com', address: '27 Salt Lake, Kolkata, West Bengal 700091', connectionStatus: 'Active', status: 'Active', linkedDate: '18 Apr 2026' },
  { consumerNumber: '6060606060606', customerName: 'Manoj Pillai', customerId: 'CUS10256', section: 'South Zone', customerType: 'Commercial', phone: '8998765432', email: 'manoj.pillai@example.com', address: '9 Electronic City, Bangalore, Karnataka 560100', connectionStatus: 'Inactive', status: 'Inactive', linkedDate: '20 Apr 2026' },
  { consumerNumber: '7070707070707', customerName: 'Nisha Kapoor', customerId: 'CUS10257', section: 'Central Zone', customerType: 'Residential', phone: '8987654321', email: 'nisha.kapoor@example.com', address: '4 Indore City Center, Madhya Pradesh 452001', connectionStatus: 'Active', status: 'Active', linkedDate: '22 Apr 2026' },
  { consumerNumber: '8080808080808', customerName: 'Vivek Saxena', customerId: 'CUS10258', section: 'East Zone', customerType: 'Residential', phone: '8976543210', email: 'vivek.saxena@example.com', address: '18 Patna Main Road, Bihar 800001', connectionStatus: 'Inactive', status: 'Inactive', linkedDate: '24 Apr 2026' },
  { consumerNumber: '9090909090909', customerName: 'Tanvi Deshmukh', customerId: 'CUS10259', section: 'West Zone', customerType: 'Residential', phone: '8965432109', email: 'tanvi.deshmukh@example.com', address: '40 FC Road, Pune, Maharashtra 411004', connectionStatus: 'Active', status: 'Active', linkedDate: '26 Apr 2026' },
  { consumerNumber: '1212121212121', customerName: 'Gaurav Mishra', customerId: 'CUS10260', section: 'North Zone', customerType: 'Commercial', phone: '8954321098', email: 'gaurav.mishra@example.com', address: '62 Agra Road, Mathura, Uttar Pradesh 281001', connectionStatus: 'Inactive', status: 'Inactive', linkedDate: '28 Apr 2026' },
];
