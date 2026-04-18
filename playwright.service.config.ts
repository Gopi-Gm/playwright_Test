import { defineConfig } from '@playwright/test';
import config from './playwright.config';
import { createAzurePlaywrightConfig, ServiceOS } from '@azure/playwright';
import { DefaultAzureCredential } from '@azure/identity';

/**
 * Azure QAOps Execution Configuration
 * 
 * This configuration extends our base playwright.config.ts and securely overrides 
 * settings to route actual browser execution out to the Azure Cloud (Microsoft Playwright Testing).
 * 
 * It requires PLAYWRIGHT_SERVICE_URL to be present in the environment variables (injected by GitHub Actions).
 */

export default defineConfig(
  // Inherit standard timeouts, projects, and directory logic from the base config
  config,
  
  // Merge in Azure-specific configurations
  createAzurePlaywrightConfig(config, {
    exposeNetwork: '<loopback>',
    connectTimeout: 3 * 60 * 1000,
    os: ServiceOS.LINUX, // Change to ServiceOS.WINDOWS if required
    credential: new DefaultAzureCredential(),
  }),
  
  // You can override specific reporters here to directly upload to Azure Blob Storage if preferred
  {
    reporter: [
      ['list'],
      ['html', { outputFile: 'test-results/results.json' }]
    ]
  }
);
