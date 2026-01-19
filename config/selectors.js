/**
 * Centralized Selector Configuration
 * 
 * This file defines all UI element locators with self-healing strategies.
 * Each element has a primary locator and multiple fallback options.
 * 
 * FALLBACK STRATEGY ORDER:
 * 1. ID selector (fastest, most specific)
 * 2. Data-testid attribute (stable, test-specific)
 * 3. CSS class (less stable, but common)
 * 4. Text content (slowest, but resilient)
 */

const selectors = {
  login: {
    usernameInput: {
      primary: '#username',
      fallbacks: [
        '[data-testid="username-input"]',
        'input[name="username"]',
        'input[placeholder*="Username"]'
      ],
      elementName: 'Username Input'
    },
    
    passwordInput: {
      primary: '#password',
      fallbacks: [
        '[data-testid="password-input"]',
        'input[name="password"]',
        'input[type="password"]'
      ],
      elementName: 'Password Input'
    },
    
    loginButton: {
      // Primary locator (what your test expects)
      primary: '#loginBtn',
      
      // Fallback locators (tried in order if primary fails)
      fallbacks: [
        '#loginbtn',                        // Common case: capitalization change
        '[data-testid="login-button"]',     // Stable test attribute
        'button.btn-primary',               // CSS class
        'button[type="submit"]',            // Generic button type
        'text=Login'                        // Playwright text selector
      ],
      
      elementName: 'Login Button',
      timeout: 5000
    },
    
    successMessage: {
      primary: '#successMessage',
      fallbacks: [
        '[data-testid="success-message"]',
        '.success',
        'text=Login Successful'
      ],
      elementName: 'Success Message'
    }
  }
};

module.exports = selectors;