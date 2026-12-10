export type FacilitoValidationStatus = 'OK' | 'DIFERENCIA';

export interface FacilitoGroupedReportResponse {
  day: string;
  date: string;
  collector: string;
  titleCode: string;
  paymentMethod: string;
  status: string;
  titleValue: number;
  thirdPartyValue: number;
  surchargeValue: number;
  interestValue?: number;
  trashRateValue: number;
  discountTrashRateValue: number;
  totalValue: number;
  recordCount: number;
  detailValue: number;
  validate: FacilitoValidationStatus | string;
  difference: number;
}

export interface FacilitoDailyCollectionDetailResponse {
  day: string;
  date: string;
  paymentDatetime: string;
  incomeCode: number;
  clientId: number | string | null;
  clientName: string | null;
  cadastralKey: string | null;
  collector: string | null;
  titleCode: string | null;
  titleNumber: number | string | null;
  invoiceSeries: string | null;
  invoiceNumber: string | null;
  paymentMethod: string | null;
  status: string | null;
  titleValue: number;
  thirdPartyValue: number;
  surchargeValue: number;
  interestValue: number;
  trashRateValue: number;
  discountTrashRateValue: number;
  totalValue: number;
  detailValue: number;
  validate: FacilitoValidationStatus;
  difference: number;
}
