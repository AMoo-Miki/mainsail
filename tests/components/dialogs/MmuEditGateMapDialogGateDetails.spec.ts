import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import MmuEditGateMapDialogGateDetails from '@/components/dialogs/MmuEditGateMapDialogGateDetails.vue'

type Details = {
    filamentName: string
    filamentVendor: string
    spoolId: number
    setMmuGateMap: (attribute: string, value: string | number) => void
    _props: { selectedGate: number }
}

const createDetails = (mmu: Record<string, unknown>, spools: Record<string, unknown>[] = []) => {
    const sent: string[] = []
    const store = {
        state: { printer: { mmu: { gate_spool_id: [-1, -1], ...mmu } }, server: { spoolman: { spools } } },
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

describe('MmuEditGateMapDialogGateDetails text fields', () => {
    beforeEach(() => {
        vi.useFakeTimers()
    })

    afterEach(() => {
        vi.useRealTimers()
    })

    it('clears the vendor', () => {
        const { details, sent } = createDetails({ gate_vendor: ['', 'eSUN'] })

        details.filamentVendor = ''
        vi.advanceTimersByTime(500)

        expect(sent).toEqual(['MMU_GATE_MAP GATE=1 VENDOR= QUIET=1'])
    })

    it('strips characters that would break the command', () => {
        const { details, sent } = createDetails({ gate_vendor: ['', ''] })

        details.filamentVendor = 'Brand#1; "Pro" \\*x'
        vi.advanceTimersByTime(500)

        expect(sent).toEqual(['MMU_GATE_MAP GATE=1 VENDOR="Brand1 Pro x" QUIET=1'])
    })

    it('keeps quick edits to different fields', () => {
        const { details, sent } = createDetails({ gate_vendor: ['', ''], gate_filament_name: ['', ''] })

        details.filamentName = 'PLA Matte'
        details.filamentVendor = 'eSUN'
        vi.advanceTimersByTime(500)

        expect(sent).toEqual([
            'MMU_GATE_MAP GATE=1 NAME="PLA Matte" QUIET=1',
            'MMU_GATE_MAP GATE=1 VENDOR=eSUN QUIET=1',
        ])
    })

    it('writes an edit to the gate it was made on', () => {
        const { details, sent } = createDetails({ gate_vendor: ['', ''] })

        details.filamentVendor = 'eSUN'
        details._props.selectedGate = 0
        vi.advanceTimersByTime(500)

        expect(sent).toEqual(['MMU_GATE_MAP GATE=1 VENDOR=eSUN QUIET=1'])
    })

    it('sets the vendor from the assigned Spoolman spool', () => {
        const spool = {
            id: 7,
            filament: {
                name: 'PolyTerra',
                material: 'PLA',
                color_hex: 'ff0000',
                settings_extruder_temp: 210,
                vendor: { name: 'Poly#maker' },
            },
        }
        const { details, sent } = createDetails({ gate_vendor: ['', 'eSUN'] }, [spool])

        details.spoolId = 7

        expect(sent).toEqual([
            'MMU_GATE_MAP GATE=1 SPOOLID=7 NAME="PolyTerra" MATERIAL="PLA" VENDOR="Polymaker" COLOR="FF0000FF" TEMP=210 QUIET=1',
        ])
    })
})
