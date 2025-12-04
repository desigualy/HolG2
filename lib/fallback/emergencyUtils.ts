interface EmergencyPlan {
  title: string;
  instructions: string;
  actions: {
    label: string;
    handler: () => void;
    resolvesEmergency?: boolean;
  }[];
}

export const applyEmergencyReroute = (
  emergencyType: string,
  location?: string
): EmergencyPlan => {
  const basePlan: EmergencyPlan = {
    title: 'General Assistance',
    instructions: 'Please remain calm. Help is available. Follow these steps: 1. Move to a safe location. 2. Contact local authorities if immediate danger exists. 3. Use our emergency contact system to notify us. 4. Follow instructions from local officials.',
    actions: [
      {
        label: 'Contact Emergency Services',
        handler: () => window.open('tel:112'),
        resolvesEmergency: false
      },
      {
        label: 'Notify HolidayGo',
        handler: () => {}, // Would trigger notification to support
        resolvesEmergency: true
      }
    ]
  };

  const plans: Record<string, EmergencyPlan> = {
    medical: {
      title: 'Medical Emergency',
      instructions: 'Medical assistance protocol: 1. Call local emergency number. 2. Describe symptoms clearly. 3. Contact your travel insurance provider. 4. Keep all medical documentation. 5. Contact embassy if hospitalized.',
      actions: [
        {
          label: 'Call Emergency Medical',
          handler: () => window.open('tel:112'),
          resolvesEmergency: false
        },
        {
          label: 'Contact Travel Insurance',
          handler: () => {}, // Would open insurance contact
          resolvesEmergency: false
        }
      ]
    },
    natural_disaster: {
      title: 'Natural Disaster',
      instructions: 'During natural disasters: 1. Follow local authority instructions. 2. Move to higher ground if flooding. 3. Stay indoors if severe weather. 4. Conserve phone battery. 5. Check official updates regularly.',
      actions: [
        {
          label: 'View Evacuation Routes',
          handler: () => {}, // Would open map with routes
          resolvesEmergency: false
        },
        {
          label: 'Confirm Safety',
          handler: () => {}, // Would notify contacts
          resolvesEmergency: true
        }
      ]
    },
    lost_passport: {
      title: 'Lost Travel Documents',
      instructions: 'Document recovery steps: 1. File police report immediately. 2. Contact nearest embassy/consulate. 3. Apply for emergency travel document. 4. Keep copy of police report. 5. Contact airline about identification alternatives.',
      actions: [
        {
          label: 'Locate Nearest Embassy',
          handler: () => {}, // Would open embassy locator
          resolvesEmergency: false
        },
        {
          label: 'Begin Replacement Process',
          handler: () => {}, // Would start document recovery flow
          resolvesEmergency: true
        }
      ]
    }
  };

  return plans[emergencyType] || basePlan;
};