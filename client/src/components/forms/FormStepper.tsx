import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle2, ChevronRight, Circle } from 'lucide-react';

export interface Step {
  id: string;
  title: string;
  description?: string;
  component: React.ReactNode;
}

interface FormStepperProps {
  steps: Step[];
  onComplete: () => void;
  currentStepIndex?: number;
  setCurrentStepIndex?: (index: number) => void;
  isSubmitting?: boolean;
}

const FormStepper = ({ 
  steps, 
  onComplete, 
  currentStepIndex: externalStepIndex, 
  setCurrentStepIndex: setExternalStepIndex,
  isSubmitting = false 
}: FormStepperProps) => {
  const [internalStepIndex, setInternalStepIndex] = useState(0);
  
  // Use either controlled or uncontrolled state
  const currentStepIndex = externalStepIndex !== undefined ? externalStepIndex : internalStepIndex;
  const setCurrentStepIndex = setExternalStepIndex || setInternalStepIndex;
  
  const handleNext = () => {
    const nextStep = currentStepIndex + 1;
    if (nextStep < steps.length) {
      setCurrentStepIndex(nextStep);
    } else {
      onComplete();
    }
  };
  
  const handleBack = () => {
    const prevStep = currentStepIndex - 1;
    if (prevStep >= 0) {
      setCurrentStepIndex(prevStep);
    }
  };
  
  const handleStepClick = (index: number) => {
    if (index <= currentStepIndex) {
      setCurrentStepIndex(index);
    }
  };
  
  const isLastStep = currentStepIndex === steps.length - 1;
  
  return (
    <div className="space-y-8">
      {/* Step Indicator */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center w-full max-w-5xl mx-auto mb-8">
        {steps.map((step, index) => (
          <div key={step.id} className="flex flex-1 items-center">
            <div 
              className={`flex items-center cursor-pointer ${index <= currentStepIndex ? '' : 'opacity-50'}`}
              onClick={() => handleStepClick(index)}
            >
              <div className="flex items-center justify-center">
                {index < currentStepIndex ? (
                  <CheckCircle2 className="w-8 h-8 text-primary-500" />
                ) : index === currentStepIndex ? (
                  <div className="w-8 h-8 rounded-full bg-primary-500 text-white flex items-center justify-center">
                    {index + 1}
                  </div>
                ) : (
                  <Circle className="w-8 h-8 text-neutral-300" />
                )}
              </div>
              <div className="ml-3 hidden md:block">
                <p className="text-sm font-medium">{step.title}</p>
                {step.description && (
                  <p className="text-xs text-neutral-500">{step.description}</p>
                )}
              </div>
            </div>
            
            {index < steps.length - 1 && (
              <div className="hidden md:block flex-grow mx-4">
                <div className={`h-0.5 ${index < currentStepIndex ? 'bg-primary-500' : 'bg-neutral-200'}`}></div>
              </div>
            )}
          </div>
        ))}
      </div>
      
      {/* Step Content */}
      <Card>
        <CardContent className="pt-6">
          {steps[currentStepIndex].component}
        </CardContent>
      </Card>
      
      {/* Navigation Buttons */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={handleBack}
          disabled={currentStepIndex === 0 || isSubmitting}
        >
          Back
        </Button>
        
        <Button
          onClick={handleNext}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Saving...' : isLastStep ? 'Complete' : 'Next'}
          {!isLastStep && !isSubmitting && <ChevronRight className="ml-2 h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
};

export default FormStepper;
