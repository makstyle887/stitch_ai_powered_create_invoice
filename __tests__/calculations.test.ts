
import { describe, it, expect } from 'vitest'
import { calculateSubtotal, calculateTaxAmount, calculateTotal, getInvoiceTotals } from '../lib/calculations'

describe('Invoice Calculations', () => {
    const items = [
        { quantity: 2, unitPrice: 50 }, // 100
        { quantity: 1, unitPrice: 200 }, // 200
    ]
    const taxRate = 10

    it('calculates subtotal correctly', () => {
        expect(calculateSubtotal(items)).toBe(300)
    })

    it('calculates tax amount correctly', () => {
        expect(calculateTaxAmount(300, 10)).toBe(30)
    })

    it('calculates total correctly', () => {
        expect(calculateTotal(300, 30)).toBe(330)
    })

    it('returns all totals correctly', () => {
        const result = getInvoiceTotals(items, taxRate)
        expect(result).toEqual({
            subtotal: 300,
            taxAmount: 30,
            total: 330
        })
    })

    it('handles empty items', () => {
        const result = getInvoiceTotals([], 10)
        expect(result.total).toBe(0)
    })
})
