import { Injectable } from '@nestjs/common';

@Injectable()
export class BillingService {
  getInvoices() {
    return { data: [], message: 'Billing service initialized' };
  }
}

