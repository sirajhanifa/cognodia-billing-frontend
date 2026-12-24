export type PaymentMethod = 'cash' | 'upi' | 'bank_transfer' | 'cheque' | 'card' | 'other'

export interface Payment {
  _id: string
  institution: string
  paymentDate: string
  method: PaymentMethod
  invoiceNumber: string
  amount: number
  expiryDate: string
  createdAt: string
}

export type PaymentInput = Omit<Payment, '_id' | 'institution' | 'createdAt' | 'amount'> & { amount: string }
