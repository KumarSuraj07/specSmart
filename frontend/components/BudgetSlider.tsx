'use client'

import { motion } from 'framer-motion'

export default function BudgetSlider({ budget, setBudget, deviceType }) {
  const ranges = {
    phone: { min: 5000, max: 150000, step: 5000 },
    laptop: { min: 20000, max: 300000, step: 10000 }
  }

  const range = ranges[deviceType]

  const formatPrice = (price) => {
    if (price >= 100000) {
      return `₹${(price / 100000).toFixed(1)}L`
    }
    return `₹${(price / 1000).toFixed(0)}K`
  }

  return (
    <div className="space-y-6">
      {/* Price Display */}
      <div className="text-center">
        <div className="flex justify-center items-center space-x-4 mb-6">
          <div className="px-6 py-3 bg-slate-800/20 backdrop-blur-sm rounded-xl border border-slate-700/30">
            <p className="text-sm text-slate-400">Min Budget</p>
            <p className="text-2xl font-bold text-slate-200">{formatPrice(budget.min)}</p>
          </div>
          
          <div className="text-slate-400">—</div>
          
          <div className="px-6 py-3 bg-slate-800/20 backdrop-blur-sm rounded-xl border border-slate-700/30">
            <p className="text-sm text-slate-400">Max Budget</p>
            <p className="text-2xl font-bold text-slate-200">{formatPrice(budget.max)}</p>
          </div>
        </div>
      </div>

      {/* Sliders */}
      <div className="space-y-6">
        <div className="space-y-3">
          <label className="block text-sm font-medium text-slate-300">Minimum Budget</label>
          <input
            type="range"
            min={range.min}
            max={range.max}
            step={range.step}
            value={budget.min}
            onChange={(e) => {
              const newMin = parseInt(e.target.value)
              if (newMin < budget.max) {
                setBudget({ ...budget, min: newMin })
              }
            }}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer slider-thumb"
          />
        </div>
        
        <div className="space-y-3">
          <label className="block text-sm font-medium text-slate-300">Maximum Budget</label>
          <input
            type="range"
            min={range.min}
            max={range.max}
            step={range.step}
            value={budget.max}
            onChange={(e) => {
              const newMax = parseInt(e.target.value)
              if (newMax > budget.min) {
                setBudget({ ...budget, max: newMax })
              }
            }}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer slider-thumb"
          />
        </div>
      </div>

      {/* Quick Budget Presets */}
      <div className="space-y-4">
        <h4 className="text-lg font-semibold text-center text-slate-200">Quick Presets</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {(deviceType === 'phone' ? [
            { label: 'Budget', min: 10000, max: 25000 },
            { label: 'Mid-range', min: 25000, max: 50000 },
            { label: 'Premium', min: 50000, max: 80000 },
            { label: 'Flagship', min: 80000, max: 150000 }
          ] : [
            { label: 'Budget', min: 30000, max: 60000 },
            { label: 'Mid-range', min: 60000, max: 100000 },
            { label: 'Premium', min: 100000, max: 150000 },
            { label: 'High-end', min: 150000, max: 300000 }
          ]).map((preset) => (
            <motion.button
              key={preset.label}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setBudget({ min: preset.min, max: preset.max })}
              className="p-4 text-white font-medium rounded-xl bg-slate-800/40 border border-slate-700/50 hover:bg-slate-700/40 transition-colors"
            >
              <div className="text-sm">{preset.label}</div>
              <div className="text-xs mt-1 text-slate-400">{formatPrice(preset.min)} - {formatPrice(preset.max)}</div>
            </motion.button>
          ))}
        </div>
      </div>

      <style jsx>{`
        .slider-thumb::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #64748b;
          cursor: pointer;
          border: 2px solid #1e293b;
        }
        
        .slider-thumb::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #64748b;
          cursor: pointer;
          border: 2px solid #1e293b;
        }
      `}</style>
    </div>
  )
}