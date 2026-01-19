# 🔧 Self-Healing Playwright Automation

> **Automated test scripts that adapt when UI locators change**

Proyek ini mendemonstrasikan teknik **self-healing** dalam automated testing menggunakan Playwright. Ketika locator UI berubah (misalnya developer mengubah ID element), test akan otomatis mencoba locator alternatif tanpa gagal.

---

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Project Structure](#project-structure)
- [Running Tests](#running-tests)
- [Understanding Self-Healing](#understanding-self-healing)
- [Demo Scenarios](#demo-scenarios)
- [Troubleshooting](#troubleshooting)

---

## ✅ Prerequisites

Pastikan sudah terinstall:

- **Node.js** (v16 atau lebih baru) - [Download di sini](https://nodejs.org/)
- **npm** (biasanya sudah include dengan Node.js)
- **Git** (opsional, untuk clone repository)

Cek versi dengan command:
```bash
node --version
npm --version
```

---

## 🚀 Installation

### Step 1: Clone atau Download Repository

**Opsi A: Clone dengan Git**
```bash
git clone <repository-url>
cd self-healing-playwright
```

**Opsi B: Download ZIP**
1. Download repository sebagai ZIP
2. Extract ke folder
3. Buka terminal di folder tersebut

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Install Playwright Browser

```bash
npx playwright install chromium
```

**Catatan:** Command ini akan download Chromium browser (~100MB). Hanya perlu dilakukan sekali.

### Step 4: Verifikasi Installation

```bash
npx playwright test --list
```

**Expected Output:**
```
Listing tests:
  login.spec.js:24:3 › Login Page - Self-Healing Demo › should login successfully even with changed locators
  login.spec.js:66:3 › Login Page - Self-Healing Demo › should demonstrate healing failure when all locators are wrong
Total: 2 tests in 1 file
```

---

## 📁 Project Structure

```
self-healing-playwright/
│
├── package.json                 # Dependencies & scripts
├── playwright.config.js         # Playwright configuration
├── login.html                   # Demo web application
│
├── helpers/
│   └── selfHealing.js          # Core self-healing functions
│
├── config/
│   └── selectors.js            # Centralized selector configuration
│
└── tests/
    └── login.spec.js           # Test examples
```

---

## 🧪 Running Tests

### Run All Tests (Headless Mode)

```bash
npm test
```

Test akan jalan di background tanpa membuka browser.

### Run Tests dengan Browser Visible

```bash
npm run test:headed
```

Browser akan terbuka dan Anda bisa lihat test berjalan secara visual.

### Run Tests dengan UI Mode (Recommended untuk Debugging)

```bash
npm run test:ui
```

Membuka Playwright UI untuk debugging interaktif.

### Run Specific Test

```bash
npx playwright test login.spec.js
```

### Run dengan Debug Mode

```bash
npx playwright test --debug
```

---

## 🔍 Understanding Self-Healing

### Masalah yang Diselesaikan

**Scenario tanpa Self-Healing:**
```javascript
// Test tradisional
await page.click('#loginBtn');

// Developer mengubah HTML:
// BEFORE: <button id="loginBtn">Login</button>
// AFTER:  <button id="loginbtn">Login</button>

// Result: ❌ TEST GAGAL
```

**Scenario dengan Self-Healing:**
```javascript
// Test dengan self-healing
await clickWithHealing(page, {
  primary: '#loginBtn',
  fallbacks: ['#loginbtn', '[data-testid="login-button"]'],
  elementName: 'Login Button'
});

// Developer mengubah HTML yang sama
// Result: ✅ TEST TETAP JALAN menggunakan fallback locator
```

### Cara Kerja

1. **Mencoba Primary Locator** → Kalau berhasil, selesai ✅
2. **Primary Gagal?** → Coba fallback pertama
3. **Fallback Pertama Gagal?** → Coba fallback kedua
4. **Dan seterusnya...**
5. **Semua Gagal?** → Throw error dengan pesan jelas ❌

### Log Output

Ketika self-healing terjadi, Anda akan lihat log seperti ini:

```
======================================================================
🔧 SELF-HEALING TRIGGERED
======================================================================
Element: Login Button
Primary Locator (FAILED): #loginBtn
Fallback Locator (SUCCESS): #loginbtn
Fallback Index: 1 of 5

⚠️  LIKELY CAUSE: UI locator changed in the application
💡 RECOMMENDATION: Update primary locator in config to:
   "#loginbtn"
======================================================================
```

---

## 🎯 Demo Scenarios

### Scenario 1: Test Normal (Tanpa Perubahan UI)

**Expected Result:** Test PASS dengan primary locator

```bash
npm test
```

**Output:**
```
✓ Username Input: Filled using primary locator: #username
✓ Password Input: Filled using primary locator: #password
✓ Login Button: Clicked using primary locator: #loginBtn
✅ Test Passed: Login completed successfully
```

---

### Scenario 2: Test Self-Healing (Dengan Perubahan UI)

#### Step 2.1: Edit `login.html`

Ubah **line ~35** (username input):

```html
<!-- BEFORE -->
<input type="text" id="username" name="username" placeholder="Username" data-testid="username-input">

<!-- AFTER (ubah id jadi huruf besar) -->
<input type="text" id="Username" name="username" placeholder="Username" data-testid="username-input">
```

#### Step 2.2: Run Test

```bash
npm test
```

#### Step 2.3: Lihat Self-Healing Beraksi! 🔧

**Output:**
```
✗ Username Input: Primary locator failed: #username
  Reason: Timeout 5000ms exceeded.

🔧 SELF-HEALING: Used fallback for Username Input
   Fallback: [data-testid="username-input"] (worked)
   Primary: #username (failed)

✅ Test Passed: Login completed successfully
```

**Explanation:**
- Primary locator `#username` gagal (karena ID sekarang `Username`)
- Self-healing otomatis coba fallback `[data-testid="username-input"]`
- Fallback berhasil! ✅
- Test tetap PASS meskipun ada perubahan UI

---

### Scenario 3: Contoh Lain - Login Button

#### Step 3.1: Edit `login.html`

Ubah **line ~41** (login button):

```html
<!-- BEFORE -->
<button type="submit" id="loginBtn" class="btn-primary" data-testid="login-button">

<!-- AFTER (ubah id jadi lowercase) -->
<button type="submit" id="loginbtn" class="btn-primary" data-testid="login-button">
```

#### Step 3.2: Run Test

```bash
npm test
```

#### Step 3.3: Output

```
✗ Login Button: Primary locator failed: #loginBtn

======================================================================
🔧 SELF-HEALING TRIGGERED
======================================================================
Element: Login Button
Primary Locator (FAILED): #loginBtn
Fallback Locator (SUCCESS): #loginbtn
Fallback Index: 1 of 5

⚠️  LIKELY CAUSE: UI locator changed in the application
💡 RECOMMENDATION: Update primary locator in config to:
   "#loginbtn"
======================================================================

✅ Test Passed: Login completed successfully
```

---

## 🛠️ Troubleshooting

### Problem: "No tests found"

**Cause:** Test file tidak terdeteksi

**Solution:**
```bash
# Cek struktur folder
ls tests/login.spec.js

# Cek konfigurasi
cat playwright.config.js | grep testDir

# List semua test
npx playwright test --list
```

---

### Problem: "Cannot find module './helpers/selfHealing'"

**Cause:** File helper tidak ada atau path salah

**Solution:**
```bash
# Cek file ada
ls helpers/selfHealing.js

# Pastikan struktur folder benar
ls -R
```

---

### Problem: Test timeout

**Cause:** Element tidak ditemukan dalam waktu yang ditentukan

**Solution:**
1. Buka browser untuk lihat apa yang terjadi:
   ```bash
   npm run test:headed
   ```

2. Atau increase timeout di `playwright.config.js`:
   ```javascript
   timeout: 60000  // 60 detik
   ```

---

### Problem: Browser tidak terbuka saat test

**Cause:** Test jalan dalam headless mode

**Solution:**
```bash
# Gunakan headed mode
npm run test:headed

# Atau debug mode
npx playwright test --debug
```

---

## 📊 Test Results

Setelah test selesai, Anda akan lihat summary:

```
Running 2 tests using 1 worker

  ✓  1 login.spec.js:24:3 › Login Page - Self-Healing Demo › should login successfully even with changed locators (2.2s)
  ✓  2 login.spec.js:66:3 › Login Page - Self-Healing Demo › should demonstrate healing failure when all locators are wrong (15.4s)

  2 passed (20.8s)
```

**Penjelasan:**
- ✅ **Test 1:** Login berhasil (dengan atau tanpa self-healing)
- ✅ **Test 2:** Error handling bekerja dengan baik (expected failure)

---

## 🎓 Untuk Tim Developer

### Menambah Selector Baru

Edit `config/selectors.js`:

```javascript
loginButton: {
  primary: '#myButton',              // Locator utama
  fallbacks: [
    '#mybutton',                     // Fallback 1: case sensitivity
    '[data-testid="my-button"]',     // Fallback 2: test attribute
    'button.primary',                // Fallback 3: CSS class
    'text=Submit'                    // Fallback 4: text content
  ],
  elementName: 'My Button',
  timeout: 5000
}
```

### Best Practices untuk Fallback Order

1. **ID selector** (`#id`) - Paling cepat, paling spesifik
2. **Data-testid** (`[data-testid="..."]`) - Stabil, khusus untuk testing
3. **CSS class** (`.class`) - Lebih general
4. **Element + attribute** (`button[type="submit"]`) - Fallback umum
5. **Text content** (`text=Login`) - Paling lambat tapi paling resilient

---

## 📝 Additional Commands

```bash
# Generate HTML report
npx playwright show-report

# Run specific test file
npx playwright test login.spec.js

# Run tests matching pattern
npx playwright test --grep "login"

# Run in specific browser
npx playwright test --project=chromium

# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

---

## 🤝 Contributing

Untuk kompetisi atau development lebih lanjut:

1. Fork repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📞 Support

Jika ada masalah atau pertanyaan:

1. Check [Troubleshooting](#troubleshooting) section
2. Lihat Playwright documentation: https://playwright.dev
3. Contact team lead

---

## 📄 License

This project is for educational and competition purposes.

---

**Happy Testing! 🚀**
