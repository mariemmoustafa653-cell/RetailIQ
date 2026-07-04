import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, ArrowRight, Check, X } from "lucide-react"
import { Button } from "@/shared/components/ui/Button"
import { useUiStore } from "@/shared/stores/ui.store"

const steps = [
  {
    title: "Welcome to RetailIQ",
    content: "Predict. Explain. Decide. Your new AI-powered retail decision support platform.",
  },
  {
    title: "Executive Dashboard",
    content: "Get real-time insights into revenue, forecasts, and critical alerts at a glance.",
  },
  {
    title: "Global Command Palette",
    content: "Press Cmd/Ctrl + K from anywhere to navigate quickly, generate reports, or ask the AI assistant.",
  },
  {
    title: "Decision Center",
    content: "Review AI-generated recommendations, risks, and optimization opportunities.",
  },
]

export function OnboardingTour() {
  // Normally we would persist this state in localStorage or backend
  const [isOpen, setIsOpen] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)

  useEffect(() => {
    // Show tour on first mount (for demo purposes)
    const hasSeenTour = localStorage.getItem("retailiq_tour_seen")
    if (!hasSeenTour) {
      const timer = setTimeout(() => setIsOpen(true), 1500)
      return () => clearTimeout(timer)
    }
  }, [])

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(s => s + 1)
    } else {
      handleComplete()
    }
  }

  const handleComplete = () => {
    setIsOpen(false)
    localStorage.setItem("retailiq_tour_seen", "true")
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-6 right-6 z-50 w-80 bg-primary text-primary-foreground rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Close button */}
          <button 
            onClick={handleComplete}
            className="absolute top-4 right-4 text-primary-foreground/70 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="p-6">
            <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center mb-4 backdrop-blur-sm">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            
            <h3 className="text-lg font-bold mb-2">{steps[currentStep].title}</h3>
            <p className="text-sm text-primary-foreground/80 leading-relaxed min-h-[60px]">
              {steps[currentStep].content}
            </p>

            <div className="flex items-center justify-between mt-6">
              <div className="flex gap-1.5">
                {steps.map((_, i) => (
                  <div 
                    key={i} 
                    className={`h-1.5 rounded-full transition-all duration-300 ${i === currentStep ? "w-4 bg-white" : "w-1.5 bg-white/30"}`}
                  />
                ))}
              </div>
              
              <Button 
                onClick={handleNext} 
                variant="secondary" 
                size="sm" 
                className="bg-white text-primary hover:bg-white/90"
              >
                {currentStep === steps.length - 1 ? (
                  <>Get Started <Check className="h-4 w-4 ml-1.5" /></>
                ) : (
                  <>Next <ArrowRight className="h-4 w-4 ml-1.5" /></>
                )}
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
