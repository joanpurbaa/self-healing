/**
 * Login Test with Self-Healing
 * 
 * This test demonstrates how the self-healing mechanism works:
 * 
 * SCENARIO:
 * 1. Original app has button with id="loginBtn"
 * 2. Developer changes it to id="loginbtn" (lowercase)
 * 3. Without healing: Test fails ❌
 * 4. With healing: Test continues with fallback locator ✓
 * 
 * TO TEST HEALING:
 * - Edit login.html and change id="loginBtn" to id="loginbtn"
 * - Run this test and observe the healing message
 */

const { test, expect } = require('@playwright/test');
const { clickWithHealing, fillWithHealing } = require('../helpers/selfHealing');
const selectors = require('../config/selectors');
const path = require('path');

test.describe('Login Page - Self-Healing Demo', () => {
  
  test('should login successfully even with changed locators', async ({ page }) => {
    // Navigate to the login page
    const loginPagePath = 'file://' + path.join(__dirname, '..', 'login.html');
    await page.goto(loginPagePath);
    
    console.log('\n🧪 Starting Login Test with Self-Healing...\n');
    
    // Step 1: Fill username with healing
    await fillWithHealing(
      page, 
      selectors.login.usernameInput, 
      'testuser'
    );
    
    // Step 2: Fill password with healing
    await fillWithHealing(
      page, 
      selectors.login.passwordInput, 
      'password123'
    );
    
    // Step 3: Click login button with healing
    // This is where healing will likely be triggered if you changed the ID
    const result = await clickWithHealing(
      page, 
      selectors.login.loginButton
    );
    
    // Optional: Track healing events
    if (result.healed) {
      console.log(`📊 Healing Report:`);
      console.log(`   - Healed: YES`);
      console.log(`   - Working Locator: ${result.locatorUsed}`);
      console.log(`   - Failed Locator: ${result.originalLocator}`);
    }
    
    // Step 4: Verify login success
    await expect(page.locator('#successMessage')).toBeVisible({ timeout: 5000 });
    
    console.log('\n✅ Test Passed: Login completed successfully\n');
  });
  
  test('should demonstrate healing failure when all locators are wrong', async ({ page }) => {
    const loginPagePath = 'file://' + path.join(__dirname, '..', 'login.html');
    await page.goto(loginPagePath);
    
    // Create a config with intentionally wrong locators
    const wrongConfig = {
      primary: '#nonExistentButton',
      fallbacks: ['#alsoDoesNotExist', '#neitherDoesThis'],
      elementName: 'Fake Button'
    };
    
    // This should throw an error with a clear message
    try {
      await clickWithHealing(page, wrongConfig);
      throw new Error('Should have failed but did not');
    } catch (error) {
      console.log('\n✓ Expected failure occurred:');
      console.log(error.message);
      expect(error.message).toContain('SELF-HEALING FAILED');
    }
  });
  
});

/**
 * INSTRUCTIONS TO DEMONSTRATE HEALING:
 * 
 * 1. Run test with original login.html:
 *    npm test
 *    → Should pass with primary locator
 * 
 * 2. Edit login.html, change line ~41:
 *    FROM: id="loginBtn"
 *    TO:   id="loginbtn"
 * 
 * 3. Run test again:
 *    npm test
 *    → Should pass with fallback locator
 *    → Should show healing message in console
 * 
 * 4. Observe the detailed healing log explaining what happened
 */