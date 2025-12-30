'use client'

import { useState, useEffect } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowLeft, Star, ExternalLink, Zap, Cpu, HardDrive, Monitor, Battery } from 'lucide-react'

export default function DeviceRecommendations({ deviceType, budget, specifications, onBack }) {
  const [devices, setDevices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 300], [0, -50])

  useEffect(() => {
    fetchRecommendations()
  }, [deviceType, budget, specifications])

  const fetchRecommendations = async () => {
    try {
      setLoading(true)
      const response = await fetch('http://localhost:8000/recommend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          device_type: deviceType,
          budget_min: budget.min,
          budget_max: budget.max,
          specifications
        })
      })
      
      if (!response.ok) {
        throw new Error('Failed to fetch recommendations')
      }
      
      const data = await response.json()
      setDevices(data)
    } catch (err) {
      setError('Failed to fetch recommendations. Make sure the backend is running.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price)
  }

  const getScoreColor = (score) => {
    if (score >= 0.8) return 'text-green-500'
    if (score >= 0.6) return 'text-yellow-500'
    return 'text-red-500'
  }

  const getSpecIcon = (key) => {
    switch (key.toLowerCase()) {
      case 'processor': return <Cpu className="w-4 h-4" />
      case 'ram': return <Zap className="w-4 h-4" />
      case 'storage': return <HardDrive className="w-4 h-4" />
      case 'screen_size': return <Monitor className="w-4 h-4" />
      case 'battery': return <Battery className="w-4 h-4" />
      default: return <Zap className="w-4 h-4" />
    }
  }

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-center py-20"
      >
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </motion.div>
    )
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-20"
      >
        <p className="text-red-500 mb-4">{error}</p>
        <button
          onClick={onBack}
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-colors"
        >
          Go Back
        </button>
      </motion.div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Parallax Header */}
      <motion.div 
        style={{ y }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary-500 via-purple-600 to-pink-500 p-8 text-white"
      >
        <div className="relative z-10">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onBack}
            className="flex items-center space-x-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </motion.button>
          
          <h2 className="text-4xl font-bold mb-2">
            Perfect {deviceType === 'phone' ? 'Phones' : 'Laptops'} for You
          </h2>
          <p className="text-white/80">
            {devices.length} AI-curated recommendations matching your criteria
          </p>
        </div>
        
        {/* Animated background elements */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 left-10 w-20 h-20 bg-white rounded-full animate-pulse"></div>
          <div className="absolute bottom-10 right-10 w-32 h-32 bg-white rounded-full animate-bounce"></div>
          <div className="absolute top-1/2 left-1/3 w-16 h-16 bg-white rounded-full animate-ping"></div>
        </div>
      </motion.div>

      {/* Device Cards with Alternating Layout */}
      <div className="space-y-12">
        {devices.map((device, index) => {
          const isEven = index % 2 === 0
          
          return (
            <motion.div
              key={device.id}
              initial={{ opacity: 0, y: 100 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              className="glass-effect card-hover rounded-3xl overflow-hidden shadow-xl"
            >
              <div className="flex flex-col lg:flex-row min-h-[400px]">
                
                {/* Content Section - Full Width on Desktop */}
                <div className="w-full p-8 flex flex-col justify-between">
                  
                  {/* Header */}
                  <div>
                    <motion.div
                      initial={{ opacity: 0, x: -50 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 }}
                      className="mb-6 flex items-center justify-between"
                    >
                      <div>
                        <h3 className="text-3xl font-bold mb-2 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">{device.name}</h3>
                        <span className="text-lg text-gray-300">{device.brand}</span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className={`flex items-center space-x-1 px-3 py-2 rounded-full bg-white/10 backdrop-blur-sm ${getScoreColor(device.match_score)}`}>
                          <Star className="w-4 h-4 fill-current" />
                          <span className="text-sm font-bold">
                            {(device.match_score * 100).toFixed(0)}%
                          </span>
                        </div>
                        <span className="text-3xl font-bold bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
                          {formatPrice(device.price)}
                        </span>
                      </div>
                    </motion.div>

                    {/* AI Recommendation */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                      className="mb-6 p-4 bg-gradient-to-r from-purple-900/50 to-pink-900/50 rounded-xl border border-purple-500/30"
                    >
                      <p className="text-purple-200 font-medium">
                        💡 {device.recommendation_reason}
                      </p>
                    </motion.div>

                    {/* Specifications Grid */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      transition={{ delay: 0.5 }}
                      className="mb-6"
                    >
                      <h4 className="text-lg font-semibold mb-4 bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">Key Specifications</h4>
                      <div className="grid grid-cols-2 gap-3">
                        {Object.entries(device.specs).slice(0, 6).map(([key, value], specIndex) => (
                          <motion.div
                            key={key}
                            initial={{ opacity: 0, scale: 0.8 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.6 + specIndex * 0.1 }}
                            className="flex items-center space-x-2 p-3 bg-gray-700/50 rounded-lg hover:bg-gray-600/50 transition-colors border border-gray-600/30"
                          >
                            {getSpecIcon(key)}
                            <div>
                              <p className="text-xs text-gray-400 capitalize">{key.replace('_', ' ')}</p>
                              <p className="font-semibold text-sm text-white">{value}</p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>

                    {/* Pros & Cons */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7 }}
                      className="grid md:grid-cols-2 gap-4 mb-6"
                    >
                      <div>
                        <h5 className="font-semibold text-green-600 mb-2 flex items-center">
                          <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                          Pros
                        </h5>
                        <ul className="space-y-1">
                          {device.pros.slice(0, 3).map((pro, i) => (
                            <motion.li
                              key={i}
                              initial={{ opacity: 0, x: -20 }}
                              whileInView={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.8 + i * 0.1 }}
                              className="text-sm text-gray-600 dark:text-gray-400 flex items-start"
                            >
                              <span className="text-green-500 mr-2">✓</span>
                              {pro}
                            </motion.li>
                          ))}
                        </ul>
                      </div>
                      
                      <div>
                        <h5 className="font-semibold text-red-600 mb-2 flex items-center">
                          <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                          Cons
                        </h5>
                        <ul className="space-y-1">
                          {device.cons.slice(0, 3).map((con, i) => (
                            <motion.li
                              key={i}
                              initial={{ opacity: 0, x: -20 }}
                              whileInView={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.8 + i * 0.1 }}
                              className="text-sm text-gray-600 dark:text-gray-400 flex items-start"
                            >
                              <span className="text-red-500 mr-2">✗</span>
                              {con}
                            </motion.li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  </div>

                  {/* Action Button */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.9 }}
                  >
                    <motion.a
                      whileHover={{ scale: 1.05, boxShadow: "0 10px 30px rgba(59, 130, 246, 0.3)" }}
                      whileTap={{ scale: 0.95 }}
                      href={device.buy_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center space-x-3 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-purple-500/25 transition-all duration-300"
                    >
                      <ExternalLink className="w-5 h-5" />
                      <span>Buy Now - {formatPrice(device.price)}</span>
                    </motion.a>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {devices.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <p className="text-gray-300 mb-4">
            No devices found matching your criteria. Try adjusting your budget or specifications.
          </p>
        </motion.div>
      )}
    </div>
  )
}