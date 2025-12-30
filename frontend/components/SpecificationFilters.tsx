'use client'

import { motion } from 'framer-motion'

export default function SpecificationFilters({ deviceType, specifications, setSpecifications }) {
  const phoneSpecs = {
    ram: { options: ['4GB', '6GB', '8GB', '12GB', '16GB'] },
    storage: { options: ['64GB', '128GB', '256GB', '512GB', '1TB'] },
    brand: { options: ['Apple', 'Samsung', 'Google', 'OnePlus', 'Xiaomi', 'Realme'] },
    os: { options: ['iOS', 'Android'] },
    camera: { options: ['Basic (≤12MP)', 'Good (13-48MP)', 'Excellent (≥48MP)'] }
  }

  const laptopSpecs = {
    ram: { options: ['8GB', '16GB', '32GB', '64GB'] },
    storage: { options: ['256GB SSD', '512GB SSD', '1TB SSD', '2TB SSD'] },
    brand: { options: ['Apple', 'Dell', 'HP', 'Lenovo', 'ASUS', 'Acer'] },
    os: { options: ['Windows 11', 'macOS', 'Linux'] },
    processor: { options: ['Intel Core i3', 'Intel Core i5', 'Intel Core i7', 'AMD Ryzen 5', 'AMD Ryzen 7', 'Apple M1/M2'] }
  }

  const specs = deviceType === 'phone' ? phoneSpecs : laptopSpecs

  const updateSpec = (key, value) => {
    if (specifications[key] === value) {
      const newSpecs = { ...specifications }
      delete newSpecs[key]
      setSpecifications(newSpecs)
    } else {
      setSpecifications({ ...specifications, [key]: value })
    }
  }

  return (
    <div className="space-y-8">
      {Object.entries(specs).map(([key, { options }]) => (
        <div key={key} className="space-y-4">
          <h4 className="text-xl font-semibold capitalize text-slate-200 border-b border-slate-700 pb-2">
            {key.replace('_', ' ')}
          </h4>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {options.map((option) => {
              const isSelected = specifications[key] === option
              return (
                <motion.button
                  key={option}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => updateSpec(key, option)}
                  className={`p-3 rounded-lg font-medium transition-all duration-200 text-sm ${
                    isSelected
                      ? 'bg-slate-600 text-white border-2 border-slate-500'
                      : 'bg-slate-800/40 text-slate-300 border-2 border-slate-700/50 hover:bg-slate-700/40 hover:border-slate-600'
                  }`}
                >
                  {option}
                </motion.button>
              )
            })}
          </div>
        </div>
      ))}

      {/* Selected Specifications Summary */}
      {Object.keys(specifications).length > 0 && (
        <div className="p-6 bg-slate-800/40 backdrop-blur-sm rounded-xl border border-slate-700/50">
          <h5 className="text-lg font-semibold mb-4 text-slate-200">
            Selected Specifications
          </h5>
          
          <div className="flex flex-wrap gap-3 mb-4">
            {Object.entries(specifications).map(([key, value]) => (
              <div
                key={key}
                className="px-4 py-2 bg-slate-700 text-slate-200 rounded-lg text-sm font-medium"
              >
                {key}: {value}
              </div>
            ))}
          </div>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSpecifications({})}
            className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
          >
            Clear All Filters
          </motion.button>
        </div>
      )}
    </div>
  )
}