/**
 * Self-Healing Helper for Playwright
 * 
 * This function attempts to interact with UI elements even when locators change.
 * It tries multiple selector strategies in order of preference.
 */

/**
 * Click with self-healing capability
 * 
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {Object} config - Configuration object
 * @param {string} config.primary - Primary locator to try first
 * @param {string[]} config.fallbacks - Array of fallback locators
 * @param {string} config.elementName - Human-readable name for logging
 * @param {number} config.timeout - Timeout in milliseconds (default: 5000)
 * 
 * @example
 * await clickWithHealing(page, {
 *   primary: '#loginBtn',
 *   fallbacks: ['#loginbtn', '[data-testid="login-button"]'],
 *   elementName: 'Login Button'
 * });
 */
async function clickWithHealing(page, config) {
  const {
    primary,
    fallbacks = [],
    elementName = 'Element',
    timeout = 5000
  } = config;

  // Try primary locator first
  try {
    await page.click(primary, { timeout });
    console.log(`✓ ${elementName}: Clicked using primary locator: ${primary}`);
    return { healed: false, locatorUsed: primary };
  } catch (primaryError) {
    console.warn(`✗ ${elementName}: Primary locator failed: ${primary}`);
    console.warn(`  Reason: ${primaryError.message}`);
  }

  // Try each fallback locator
  for (let i = 0; i < fallbacks.length; i++) {
    const fallbackLocator = fallbacks[i];
    
    try {
      await page.click(fallbackLocator, { timeout });
      
      // HEALING DETECTED - Log detailed information
      console.log('\n' + '='.repeat(70));
      console.log('🔧 SELF-HEALING TRIGGERED');
      console.log('='.repeat(70));
      console.log(`Element: ${elementName}`);
      console.log(`Primary Locator (FAILED): ${primary}`);
      console.log(`Fallback Locator (SUCCESS): ${fallbackLocator}`);
      console.log(`Fallback Index: ${i + 1} of ${fallbacks.length}`);
      console.log('\n⚠️  LIKELY CAUSE: UI locator changed in the application');
      console.log('💡 RECOMMENDATION: Update primary locator in config to:');
      console.log(`   "${fallbackLocator}"`);
      console.log('='.repeat(70) + '\n');
      
      return { healed: true, locatorUsed: fallbackLocator, originalLocator: primary };
    } catch (fallbackError) {
      console.warn(`✗ ${elementName}: Fallback ${i + 1} failed: ${fallbackLocator}`);
    }
  }

  // All locators failed
  const errorMsg = `
❌ SELF-HEALING FAILED: Could not locate "${elementName}"

Attempted locators:
  Primary: ${primary}
  Fallbacks: ${fallbacks.join(', ')}

All ${fallbacks.length + 1} locator strategies failed.
This may indicate a significant UI change or the element is not visible/present.
  `.trim();
  
  throw new Error(errorMsg);
}

/**
 * Fill input with self-healing capability
 */
async function fillWithHealing(page, config, value) {
  const {
    primary,
    fallbacks = [],
    elementName = 'Input Field',
    timeout = 5000
  } = config;

  // Try primary locator
  try {
    await page.fill(primary, value, { timeout });
    console.log(`✓ ${elementName}: Filled using primary locator: ${primary}`);
    return { healed: false, locatorUsed: primary };
  } catch (primaryError) {
    console.warn(`✗ ${elementName}: Primary locator failed: ${primary}`);
  }

  // Try fallbacks
  for (let i = 0; i < fallbacks.length; i++) {
    const fallbackLocator = fallbacks[i];
    
    try {
      await page.fill(fallbackLocator, value, { timeout });
      
      console.log('\n🔧 SELF-HEALING: Used fallback for ' + elementName);
      console.log(`   Fallback: ${fallbackLocator} (worked)`);
      console.log(`   Primary: ${primary} (failed)\n`);
      
      return { healed: true, locatorUsed: fallbackLocator, originalLocator: primary };
    } catch (fallbackError) {
      console.warn(`✗ ${elementName}: Fallback ${i + 1} failed: ${fallbackLocator}`);
    }
  }

  throw new Error(`Could not fill "${elementName}" - all locators failed`);
}

module.exports = {
  clickWithHealing,
  fillWithHealing
};