import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

interface ReportFilters {
  restaurantId: string;
  branchId?: string;
  from?: string;
  to?: string;
}

interface BillRow {
  id: string;
  billNumber: string;
  orderId: string;
  branchId: string;
  subtotal: string;
  discountAmount: string;
  taxAmount: string;
  totalAmount: string;
  paidAmount: string;
  paymentStatus: string;
  createdAt: Date;
}

interface PaymentRow {
  id: string;
  billId: string;
  paymentMethod: string;
  amount: string;
  createdAt: Date;
}

interface NormalizedFilters {
  restaurantId: string;
  branchId: string | null;
  from: string;
  to: string;
}

@Injectable()
export class SalesReportsService {
  constructor(private readonly prisma: PrismaService) {}

  private normalize(filters: ReportFilters): NormalizedFilters {
    if (!filters.restaurantId?.trim()) {
      throw new BadRequestException(
        'x-restaurant-id header is required.',
      );
    }

    const today = new Date().toISOString().slice(0, 10);

    const from = filters.from ?? today;
    const to = filters.to ?? today;

    const validDate = (value: string): boolean => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
      }

      const date = new Date(`${value}T00:00:00.000Z`);

      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      );
    };

    if (!validDate(from) || !validDate(to)) {
      throw new BadRequestException(
        'Dates must use YYYY-MM-DD format.',
      );
    }

    if (from > to) {
      throw new BadRequestException(
        'From date cannot be later than to date.',
      );
    }

    const days =
      (
        Date.parse(`${to}T00:00:00Z`) -
        Date.parse(`${from}T00:00:00Z`)
      ) / 86400000;

    if (days > 365) {
      throw new BadRequestException(
        'Maximum reporting period is 366 days.',
      );
    }

    return {
      restaurantId: filters.restaurantId.trim(),
      branchId: filters.branchId?.trim() || null,
      from,
      to,
    };
  }

  private toPaise(value: string): number {
    const number = Number(value);

    if (!Number.isFinite(number)) {
      throw new Error('Invalid database amount.');
    }

    return Math.round(number * 100);
  }

  private amount(paise: number): string {
    return (paise / 100).toFixed(2);
  }

  private day(date: Date): string {
    // Dates are interpreted as UTC calendar days.
    // Production reports should use each branch's
    // configured business timezone.
    return new Date(date).toISOString().slice(0, 10);
  }

  private async fetchData(filters: NormalizedFilters) {
    const {
      restaurantId,
      branchId,
      from,
      to,
    } = filters;

    const [bills, payments] = await Promise.all([
      this.prisma.$queryRaw<BillRow[]>`
        SELECT
          b.id,
          b."billNumber",
          b."orderId",
          b."branchId",
          b.subtotal::text AS subtotal,
          b."discountAmount"::text AS "discountAmount",
          b."taxAmount"::text AS "taxAmount",
          b."totalAmount"::text AS "totalAmount",
          b."paidAmount"::text AS "paidAmount",
          b."paymentStatus",
          b."createdAt"
        FROM "RestaurantBill" b
        WHERE b."restaurantId" = ${restaurantId}
          AND (
            ${branchId}::text IS NULL
            OR b."branchId" = ${branchId}
          )
          AND b."createdAt" >= ${from}::date
          AND b."createdAt" < (${to}::date + INTERVAL '1 day')
        ORDER BY b."createdAt" DESC
      `,

      this.prisma.$queryRaw<PaymentRow[]>`
        SELECT
          p.id,
          p."billId",
          p."paymentMethod",
          p.amount::text AS amount,
          p."createdAt"
        FROM "RestaurantPayment" p
        JOIN "RestaurantBill" b
          ON b.id = p."billId"
        WHERE b."restaurantId" = ${restaurantId}
          AND (
            ${branchId}::text IS NULL
            OR b."branchId" = ${branchId}
          )
          AND p."createdAt" >= ${from}::date
          AND p."createdAt" < (${to}::date + INTERVAL '1 day')
        ORDER BY p."createdAt" DESC
      `,
    ]);

    return { bills, payments };
  }

  async getSalesReport(filters: ReportFilters) {
    const normalized = this.normalize(filters);

    const { bills, payments } =
      await this.fetchData(normalized);

    let totalBilled = 0;
    let totalDiscount = 0;
    let totalTax = 0;
    let outstanding = 0;

    let paidBills = 0;
    let partialBills = 0;
    let unpaidBills = 0;

    const paymentMethods: Record<string, number> = {
      CASH: 0,
      UPI: 0,
      CARD: 0,
    };

    const daily = new Map<
      string,
      {
        billed: number;
        collected: number;
        billCount: number;
        paymentCount: number;
      }
    >();

    const ensureDay = (day: string) => {
      if (!daily.has(day)) {
        daily.set(day, {
          billed: 0,
          collected: 0,
          billCount: 0,
          paymentCount: 0,
        });
      }

      return daily.get(day)!;
    };

    for (const bill of bills) {
      const total = this.toPaise(bill.totalAmount);
      const paid = this.toPaise(bill.paidAmount);

      totalBilled += total;
      totalDiscount += this.toPaise(bill.discountAmount);
      totalTax += this.toPaise(bill.taxAmount);

      outstanding += Math.max(0, total - paid);

      if (bill.paymentStatus === 'PAID') {
        paidBills++;
      } else if (bill.paymentStatus === 'PARTIAL') {
        partialBills++;
      } else {
        unpaidBills++;
      }

      const entry = ensureDay(this.day(bill.createdAt));

      entry.billed += total;
      entry.billCount++;
    }

    let totalCollected = 0;

    for (const payment of payments) {
      const value = this.toPaise(payment.amount);

      totalCollected += value;

      if (paymentMethods[payment.paymentMethod] === undefined) {
        paymentMethods[payment.paymentMethod] = 0;
      }

      paymentMethods[payment.paymentMethod] += value;

      const entry = ensureDay(this.day(payment.createdAt));

      entry.collected += value;
      entry.paymentCount++;
    }

    const dailySales = Array.from(daily.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, values]) => ({
        date,
        totalBills: values.billCount,
        totalPayments: values.paymentCount,
        billedAmount: this.amount(values.billed),
        collectedAmount: this.amount(values.collected),
      }));

    return {
      success: true,

      filters: normalized,

      summary: {
        totalBills: bills.length,
        paidBills,
        partialBills,
        unpaidBills,
        totalBilled: this.amount(totalBilled),
        totalDiscount: this.amount(totalDiscount),
        totalTax: this.amount(totalTax),
        totalCollected: this.amount(totalCollected),
        outstandingForSelectedBills: this.amount(outstanding),
      },

      paymentMethods: Object.entries(paymentMethods).map(
        ([method, value]) => ({
          method,
          amount: this.amount(value),
        }),
      ),

      dailySales,

      bills: bills.map((bill) => ({
        id: bill.id,
        billNumber: bill.billNumber,
        orderId: bill.orderId,
        branchId: bill.branchId,
        totalAmount: bill.totalAmount,
        paidAmount: bill.paidAmount,
        balanceAmount: this.amount(
          Math.max(
            0,
            this.toPaise(bill.totalAmount) -
              this.toPaise(bill.paidAmount),
          ),
        ),
        paymentStatus: bill.paymentStatus,
        createdAt: bill.createdAt,
      })),
    };
  }

  async getSalesCsv(filters: ReportFilters): Promise<string> {
    const report = await this.getSalesReport(filters);

    const csvCell = (value: unknown): string => {
      const raw = String(value ?? '');

      // Prevent spreadsheet formula execution.
      const safe = /^[\s]*[=+\-@\t\r]/.test(raw)
        ? `'${raw}`
        : raw;

      return `"${safe.replace(/"/g, '""')}"`;
    };

    const columns = [
      'Bill Number',
      'Order ID',
      'Branch ID',
      'Bill Date',
      'Total Amount',
      'Paid Amount',
      'Balance Amount',
      'Payment Status',
    ];

    const lines = [columns.map(csvCell).join(',')];

    for (const bill of report.bills) {
      lines.push(
        [
          bill.billNumber,
          bill.orderId,
          bill.branchId,
          bill.createdAt,
          bill.totalAmount,
          bill.paidAmount,
          bill.balanceAmount,
          bill.paymentStatus,
        ]
          .map(csvCell)
          .join(','),
      );
    }

    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }
}