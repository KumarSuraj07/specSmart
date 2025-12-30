'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Smartphone, Laptop, Search, Zap } from 'lucide-react'
import DeviceRecommendations from '../components/DeviceRecommendations'
import BudgetSlider from '../components/BudgetSlider'
import SpecificationFilters from '../components/SpecificationFilters'
import ChatSidebar from '../components/ChatSidebar'

export default function Home() {
  const [deviceType, setDeviceType] = useState('phone')
  const [budget, setBudget] = useState({ min: 10000, max: 50000 })
  const [specifications, setSpecifications] = useState({})
  const [showRecommendations, setShowRecommendations] = useState(false)

  const handleGetRecommendations = () => {
    setShowRecommendations(true)
  }

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="glass-effect sticky top-0 z-40 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Zap className="w-8 h-8 text-slate-400" />
            <h1 className="text-2xl font-bold text-slate-100">
              SpecSmart
            </h1>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-6 py-20 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-5xl md:text-7xl font-bold mb-6 text-slate-100">
            Find Your Perfect Device
          </h2>
          
          <p className="text-xl text-slate-400 mb-12 max-w-2xl mx-auto">
            AI-powered recommendations for phones and laptops based on your budget and preferences
          </p>

          {/* Device Type Selection */}
          <div className="flex justify-center space-x-4 mb-12">
            {[
              { type: 'phone', icon: Smartphone, label: 'Phones' },
              { type: 'laptop', icon: Laptop, label: 'Laptops' }
            ].map(({ type, icon: Icon, label }) => (
              <motion.button
                key={type}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setDeviceType(type)}
                className={`flex items-center space-x-3 px-8 py-4 rounded-xl font-semibold transition-all duration-300 ${
                  deviceType === type
                    ? 'bg-slate-700 text-white border-2 border-slate-600'
                    : 'glass-effect text-slate-300 hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-6 h-6" />
                <span>{label}</span>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="px-6 pb-20">
        <div className="max-w-6xl mx-auto">
          {!showRecommendations ? (
            <div className="space-y-12">
              {/* Budget Slider */}
              <div className="glass-effect rounded-2xl p-8">
                <h3 className="text-2xl font-semibold mb-8 text-center text-slate-200">
                  Set Your Budget
                </h3>
                <BudgetSlider
                  budget={budget}
                  setBudget={setBudget}
                  deviceType={deviceType}
                />
              </div>

              {/* Specification Filters */}
              <div className="glass-effect rounded-2xl p-8">
                <h3 className="text-2xl font-semibold mb-8 text-center text-slate-200">
                  Optional Specifications
                </h3>
                <SpecificationFilters
                  deviceType={deviceType}
                  specifications={specifications}
                  setSpecifications={setSpecifications}
                />
              </div>

              {/* Action Button */}
              <div className="flex justify-center">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleGetRecommendations}
                  className="flex items-center justify-center space-x-3 px-12 py-6 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-semibold text-lg transition-colors duration-300"
                >
                  <Search className="w-6 h-6" />
                  <span>Get Recommendations</span>
                </motion.button>
              </div>
            </div>
          ) : (
            <DeviceRecommendations
              deviceType={deviceType}
              budget={budget}
              specifications={specifications}
              onBack={() => setShowRecommendations(false)}
            />
          )}
        </div>
      </section>

      {/* Chat Sidebar */}
      <ChatSidebar deviceType={deviceType} />
    </div>
  )
}