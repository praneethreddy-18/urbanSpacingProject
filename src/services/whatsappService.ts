import { WhatsAppConfig } from '@/types';

export function buildContextualWhatsAppMessage(
  config: WhatsAppConfig,
  params: {
    contextType: 'general' | 'service' | 'project' | 'consultation';
    contextName?: string;
  }
): string {
  const { contextType, contextName } = params;

  if (contextType === 'consultation') {
    return config.consultationMessage;
  }

  if (contextType === 'service' && contextName) {
    if (config.serviceTemplates[contextName]) {
      return config.serviceTemplates[contextName];
    }
    return `Hello, I am interested in your ${contextName} service. Could you share more details and consultation availability?`;
  }

  if (contextType === 'project' && contextName) {
    if (config.projectSpecificTemplates[contextName]) {
      return config.projectSpecificTemplates[contextName];
    }
    return config.projectTemplatePattern.replace('{{projectName}}', contextName);
  }

  return config.defaultGreeting;
}

export function buildWhatsAppClickToChatUrl(businessNumber: string, message: string): string {
  const cleanDigits = businessNumber.replace(/[^\d]/g, '');
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${cleanDigits}?text=${encoded}`;
}
