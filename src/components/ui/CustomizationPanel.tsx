import React, { useEffect, useState } from 'react'
import { ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react'
import type { CustomizationSpec, CustomizationChoice, ChosenOption } from '../../types/customization'
import { emptyChoice } from '../../types/customization'
import clsx from 'clsx'

interface Props {
  spec: CustomizationSpec
  value: CustomizationChoice
  onChange: (c: CustomizationChoice) => void
  disabled?: boolean
}

export default function CustomizationPanel({ spec, value, onChange, disabled = false }: Props) {
  const [open, setOpen] = useState(spec.length > 0)

  if (spec.length === 0) return null

  const totalAddOn = value.addOnTotal

  function toggle(group: { id: string; label: string; type: 'single' | 'multi' }, opt: { id: string; label: string; priceAdd: number }) {
    if (disabled) return
    let next = [...value.chosen]
    const existing = next.find(c => c.groupId === group.id && c.optionId === opt.id)
    if (group.type === 'single') {
      // replace any existing selection in this group
      next = next.filter(c => c.groupId !== group.id)
      if (!existing) {
        next.push({ groupId: group.id, groupLabel: group.label, optionId: opt.id, optionLabel: opt.label, priceAdd: opt.priceAdd })
      }
    } else {
      // multi: toggle
      if (existing) {
        next = next.filter(c => !(c.groupId === group.id && c.optionId === opt.id))
      } else {
        next.push({ groupId: group.id, groupLabel: group.label, optionId: opt.id, optionLabel: opt.label, priceAdd: opt.priceAdd })
      }
    }
    const addOnTotal = next.reduce((s, c) => s + c.priceAdd, 0)
    onChange({ ...value, chosen: next, addOnTotal })
  }

  function isSelected(groupId: string, optionId: string) {
    return value.chosen.some(c => c.groupId === groupId && c.optionId === optionId)
  }

  return (
    <div className="border border-orange-200 rounded-2xl overflow-hidden mt-4">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 bg-orange-50 hover:bg-orange-100 transition-colors"
      >
        <span className="flex items-center gap-2 font-semibold text-sm text-brand-brown">
          <SlidersHorizontal size={15} className="text-brand-orange" />
          Customize your order
          {totalAddOn > 0 && (
            <span className="bg-brand-orange text-white text-xs px-2 py-0.5 rounded-full">
              +₹{totalAddOn}
            </span>
          )}
        </span>
        {open ? <ChevronUp size={16} className="text-brand-brown-light" /> : <ChevronDown size={16} className="text-brand-brown-light" />}
      </button>

      {open && (
        <div className="px-4 py-4 space-y-5">
          {spec.map(group => (
            <div key={group.id}>
              <p className="text-sm font-semibold text-brand-brown mb-2">
                {group.label}
                {group.required && <span className="text-brand-orange ml-1 text-xs">*</span>}
                {group.type === 'multi' && <span className="text-brand-brown-light ml-1 text-xs">(choose multiple)</span>}
              </p>
              <div className="flex flex-wrap gap-2">
                {group.options.map(opt => {
                  const selected = isSelected(group.id, opt.id)
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => toggle(group, opt)}
                      className={clsx(
                        'px-3 py-1.5 rounded-xl text-sm font-medium border-2 transition-all',
                        selected
                          ? 'bg-brand-orange text-white border-brand-orange'
                          : 'bg-white text-brand-brown border-orange-200 hover:border-brand-orange',
                        disabled && 'opacity-50 cursor-not-allowed',
                      )}
                    >
                      {opt.label}
                      {opt.priceAdd > 0 && (
                        <span className={clsx('ml-1 text-xs', selected ? 'text-orange-100' : 'text-brand-orange')}>
                          +₹{opt.priceAdd}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}

          <div>
            <label className="block text-sm font-semibold text-brand-brown mb-1">
              Special cooking instructions <span className="text-brand-brown-light font-normal">(optional)</span>
            </label>
            <textarea
              value={value.specialInstructions}
              onChange={e => onChange({ ...value, specialInstructions: e.target.value })}
              disabled={disabled}
              rows={2}
              maxLength={200}
              placeholder="e.g. No garlic, extra crispy, less spicy..."
              className="input-field text-sm"
            />
          </div>

          {totalAddOn > 0 && (
            <p className="text-xs text-brand-orange font-medium">
              Customization charges: +₹{totalAddOn} per serving
            </p>
          )}
        </div>
      )}
    </div>
  )
}

/** Compact inline summary used in cart and order views. */
export function CustomizationSummary({ customization }: { customization: { chosen: ChosenOption[]; addOnTotal: number; specialInstructions: string } | null | undefined }) {
  if (!customization) return null
  const { chosen, addOnTotal, specialInstructions } = customization
  if (chosen.length === 0 && !specialInstructions) return null
  return (
    <div className="mt-1 space-y-0.5">
      {chosen.map(c => (
        <span key={c.optionId} className="inline-flex items-center mr-1.5 mb-0.5 px-2 py-0.5 bg-orange-50 text-brand-brown text-[11px] rounded-full border border-orange-100">
          {c.optionLabel}
          {c.priceAdd > 0 && <span className="ml-1 text-brand-orange">+₹{c.priceAdd}</span>}
        </span>
      ))}
      {specialInstructions && (
        <p className="text-[11px] text-brand-brown-light">📝 {specialInstructions}</p>
      )}
      {addOnTotal > 0 && (
        <p className="text-[11px] text-brand-orange font-medium">+₹{addOnTotal} extras</p>
      )}
    </div>
  )
}
