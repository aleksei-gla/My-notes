import axios from 'axios';
import { config } from '@/config';
import { Logger } from './logger';

export interface ABNLookupResult {
  abn: string;
  companyName: string;
  status: string;
  address?: {
    state: string;
    postcode: string;
  };
}

export class ABNLookupService {
  /**
   * Placeholder ABN lookup service
   * In production, integrate with Australian Business Register API
   */
  async lookupABN(abn: string): Promise<ABNLookupResult | null> {
    try {
      // Remove spaces and hyphens
      const cleanABN = abn.replace(/[\s-]/g, '');

      // Validate ABN format (11 digits)
      if (!/^\d{11}$/.test(cleanABN)) {
        throw new Error('Invalid ABN format');
      }

      // Placeholder implementation
      // In production, make actual API call to ABR
      Logger.info(`ABN lookup requested for: ${cleanABN}`);

      // Mock response for development
      if (process.env.NODE_ENV === 'development') {
        return {
          abn: cleanABN,
          companyName: 'Sample Company Pty Ltd',
          status: 'Active',
          address: {
            state: 'NSW',
            postcode: '2000',
          },
        };
      }

      // Production implementation would look like:
      // const response = await axios.get(config.abnLookup.apiUrl, {
      //   params: {
      //     abn: cleanABN,
      //     guid: config.abnLookup.apiKey,
      //   },
      // });
      // return this.parseABRResponse(response.data);

      return null;
    } catch (error) {
      Logger.error('ABN lookup failed', error);
      return null;
    }
  }

  private parseABRResponse(xmlData: string): ABNLookupResult | null {
    // Parse XML response from ABR API
    // This is a placeholder - implement actual XML parsing
    return null;
  }

  validateABN(abn: string): boolean {
    const cleanABN = abn.replace(/[\s-]/g, '');
    if (!/^\d{11}$/.test(cleanABN)) {
      return false;
    }

    // ABN checksum validation
    const weights = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
    let sum = 0;

    for (let i = 0; i < 11; i++) {
      sum += parseInt(cleanABN[i]) * weights[i];
    }

    return sum % 89 === 0;
  }
}

export const abnLookupService = new ABNLookupService();
