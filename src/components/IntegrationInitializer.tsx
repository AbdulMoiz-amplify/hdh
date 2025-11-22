import { useEffect } from 'react';
import { useIntegration } from '../lib/integration-engine';
import { toast } from 'sonner@2.0.3';

/**
 * IntegrationInitializer
 * Initializes the integration engine when app loads
 * Ensures all modules are connected properly
 */
export function IntegrationInitializer() {
  const initialize = useIntegration(state => state.initialize);
  const isInitialized = useIntegration(state => state.isInitialized);
  
  useEffect(() => {
    if (!isInitialized) {
      initialize();
      
      // Show welcome message
      setTimeout(() => {
        toast.success('✨ Integration Engine Active!', {
          description: 'All 8 phases are now fully connected',
          duration: 3000
        });
      }, 1000);
    }
  }, [isInitialized, initialize]);
  
  return null; // This component doesn't render anything
}
