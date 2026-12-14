import { describe, expect, it } from 'vitest'
import MmuGateSummary from '@/components/panels/Mmu/MmuGateSummary.vue'

const createSummary = (mmu: Record<string, unknown>, spools: Record<string, unknown>[] = []) => {
    const summary = new MmuGateSummary({ propsData: { gateIndex: 0 } }) as InstanceType<typeof MmuGateSummary>

    Object.defineProperty(summary, '$store', {
        value: { state: { printer: { mmu }, server: { spoolman: { spools } } } },
    })
    Object.defineProperty(summary, '$t', { value: (key: string) => key })

    return summary
}

describe('MmuGateSummary vendorText', () => {
    it('shows the Spoolman vendor of the gate spool', () => {
        const summary = createSummary({ gate_spool_id: [7], gate_vendor: ['eSUN'] }, [
            { id: 7, filament: { vendor: { name: 'Polymaker' } } },
        ])

        expect(summary.vendorText).toBe('Polymaker')
    })

    it("falls back to Happy Hare's gate vendor without a Spoolman spool", () => {
        const summary = createSummary({ gate_spool_id: [-1], gate_vendor: ['eSUN'] })

        expect(summary.vendorText).toBe('eSUN')
    })

    it('shows Unknown when neither has a vendor', () => {
        const summary = createSummary({ gate_spool_id: [-1], gate_vendor: [''] })

        expect(summary.vendorText).toBe('Panels.MmuPanel.Unknown')
    })
})
