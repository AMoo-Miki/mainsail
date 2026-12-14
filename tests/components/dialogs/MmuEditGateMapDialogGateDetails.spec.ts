import { describe, expect, it } from 'vitest'
import MmuEditGateMapDialogGateDetails from '@/components/dialogs/MmuEditGateMapDialogGateDetails.vue'

type Details = {
    filamentVendor: string
    setMmuGateMap: (attribute: string, value: string | number) => void
}

const createDetails = (mmu: Record<string, unknown>) => {
    const sent: string[] = []
    const store = {
        state: { printer: { mmu: { gate_spool_id: [-1, -1], ...mmu } }, server: { spoolman: { spools: [] } } },
    }
    const details = new MmuEditGateMapDialogGateDetails({
        propsData: { selectedGate: 1 },
        beforeCreate() {
            // The immediate selectedGate watcher reads the store while the component is created
            Object.defineProperty(this, '$store', { value: store })
            Object.defineProperty(this, '$t', { value: (key: string) => key })
        },
        methods: {
            doSend: (gcode: string) => sent.push(gcode),
        },
    }) as unknown as Details

    return { details, sent }
}

describe('MmuEditGateMapDialogGateDetails vendor', () => {
    it("shows the gate's vendor", () => {
        const { details } = createDetails({ gate_vendor: ['Flashforge', 'eSUN'] })

        expect(details.filamentVendor).toBe('eSUN')
    })

    it('is empty when Happy Hare reports no vendor', () => {
        const { details } = createDetails({})

        expect(details.filamentVendor).toBe('')
    })

    it('sets the vendor with MMU_GATE_MAP', () => {
        const { details, sent } = createDetails({ gate_vendor: ['', ''] })

        details.setMmuGateMap('vendor', 'Bambu Lab')

        expect(sent).toEqual(['MMU_GATE_MAP GATE=1 VENDOR="Bambu Lab" QUIET=1'])
    })
})
