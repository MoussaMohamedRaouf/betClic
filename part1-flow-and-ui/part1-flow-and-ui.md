# Betclic – QA

## Part 1: Flow map & UI/UX observations

---

# 1. Environment

| Device                  | OS            | App Version       |
|-------------------------|---------------|-------------------|
| Pixel 9 PRO (simulator) | Android 17    | Betclic 9.14.1    |
| iPhone 16 Pro MAX       | iOS 26.4.1    | Betclic 9.14.2    |

- **Scope:** account registration/onboarding flow (from app launch to creating an account - you can stop before verification/deposit)
- **Limitations:** Avoided sharing personal information

---

# 2. Flow Map (Happy Path)

```
App Launch
→ Cookie Consent
→ Tracking Permission (system-level/iOS Only)
→ Start Registration
→ Gender Selection
→ First Name
→ Last Name
→ Date of Birth
→ Place of Birth (Country + City)
→ ID Document (Skipped)
→ Username
→ Password
→ Email
→ Phone Number
→ Address
→ Address Verification (Skipped)
→ Final Step (Age + T&C + Marketing + Referral Code)
```

---

# 3. Main Happy Path Description

### Step 1 – App Launch

User install and opens the Betclic mobile application and lands on the first screen.

### Step 2 – Cookie Consent

A cookie consent modal is displayed with three options:

- Configure
- Accept all
- Continue without accepting

The user selects **Accept all** and proceeds.

### Step 2bis – iOS Tracking Permission (iOS Only)

An iOS App Tracking Transparency (ATT) system popup appears.  
This is an OS-level permission request, not part of Betclic’s App it proposes two options:
- Allow tracking
- Ask the app not to track

Regardless of the selection, the registration flow should be the same.
The user selects **Allow tracking** and proceeds.

### Step 3 – Start Registration

User starts account creation process.

### Step 4 – Gender Selection

User selects a gender status (e.g., Madame).

### Step 5 – First Name

User enters his first name.

### Step 6 – Last Name

User enters his last name.

### Step 7 – Date of Birth

User enters a valid birthdate:

- dd/mm/yyyy
- between 01/01/1911 and 16/04/2008 (actual date -18y)

### Step 8 – Place of Birth

User selects:
- Country of birth
- City of birth

### Step 9 – ID Document

User is prompted to upload an identity document.  
This step was skipped as instructed.

### Step 10 – Username

User chooses an available username:
- Not existent username 
- No special chars 
- No spaces allowed

### Step 11 – Password

User enters a password meeting validation rules:

- At least 1 lowercase 
- At least 1 uppercase 
- At least 1 number
- Between 8 and 20 chars

### Step 12 – Email

User enters a valid email address.
Regex used here is : 
- At least 2 chars
- @
- At least 1 char
- dot
- At least 2 chars

### Step 13 – Phone Number

User enters a valid mobile phone number.
For android users he may select international dialing code.

### Step 14 – Address

User enters a street address.  
Autocomplete suggestions appear (chose one item from it).  

### Step 15 – Address Verification

User is prompted to:

- Upload proof of address  
  OR
- Receive a postal verification code

This step is skipped as instructed.

### Step 16 – Final Compliance & Referral Screen

User must:

- Certify being over 18 years old
- Accept Terms & Conditions

Optional:

- Accept Terms and Conditions / Privacy Policy (required)
- Accept cyberbullying of athletes (required)
- Accept/deny receiving communications from Betclic (optional)
- Adding a referral (optional)
- Adding a promo code (optional)

The account creation button becomes enabled.

---

# 4. Alternative Branches 

## Alternative Branch 1 – Invalid Password (Security & Validation Path)

**What was tested:** Password validation rules and real-time feedback.

### Steps to reproduce
1. Start the registration flow and navigate to the password step.
2. Enter passwords that do not meet one or more of the required criteria:
    - At least 1 lowercase letter
    - At least 1 uppercase letter
    - At least 1 number
    - Between 8 and 20 characters

### Actual behavior
- A validation checklist is displayed below the password field.
- Each rule updates in real time as the user types:
    - Valid → green check
    - Invalid → grey/red
- The **“Étape suivante”** (Next step) button stays disabled until all rules are satisfied.
- It is not possible to proceed with an invalid password.

### Expected behavior
- Users should be blocked from proceeding until all validation rules are met.
- Feedback should clearly indicate which requirements are missing.
- The CTA should only be enabled once all criteria are satisfied.

---

### Validation rules covered
- At least 1 lowercase letter
- At least 1 uppercase letter
- At least 1 number
- Between 8 and 20 characters

---

### Boundary Test Results

| Test case | Expected | iOS Result | Android Result | Status |
|----------|--------|-----------|---------------|--------|
| Only lowercase (`abcdefgh`) | Block | Blocked — missing rules highlighted | Same as iOS | ✅ |
| Only uppercase (`ABCDEFGH`) | Block | Blocked | Same as iOS | ✅ |
| Only numbers (`12345678`) | Block | Blocked | Same as iOS | ✅ |
| 7 characters | Block | Blocked | Same as iOS | ✅ |
| 8 valid characters (`Abcdef1!`) | Allow | Allowed | Same as iOS | ✅ |
| 20 valid characters | Allow | Allowed | Same as iOS | ✅ |
| 21 characters | Block | Blocked | Same as iOS | ✅ |
| Special characters only | Block | Blocked | Same as iOS | ✅ |
| Valid password (`Test1234`) | Allow | Allowed | Same as iOS | ✅ |
| Empty field | Block | Blocked | Same as iOS | ✅ |
| Password = username | Block | Blocked with specific error | Same as iOS | ✅ |

> **Note:** When the password matches the username, the validation checklist disappears and is replaced by a single error message:  
> *“Ton mot de passe doit être différent de ton pseudo”*.  
> This removes visibility on the other validation rules, which creates an inconsistency in the feedback.

---

### ⚠️ Security Observation — Password persisted after app kill (High)

During testing, I noticed that if the app is closed mid-registration, all entered data — including the password — is restored when reopening the app.

- The password field is pre-filled.
- It can be revealed using the visibility toggle (eye icon).

**Why this matters:**
Even if the account is not created yet, this exposes the user’s password pattern to anyone with access to the device. This increases the risk of compromising other accounts if users reuse passwords.

**Recommendation:**
Sensitive fields like passwords should be cleared on app termination or session timeout, while non-sensitive data can still be preserved for convenience.

---

### UX Observation — Missing password confirmation

There is no password confirmation field in the flow.

On mobile, typing errors are common (small keyboard, autocorrect, etc.). If a user mistypes their password, they will only realize it during login and will have to go through a reset flow.

**Recommendation:**
Add a confirmation field or provide stronger safeguards (e.g., clearer visibility options).

---

### QA Perspective

Overall, the validation logic is solid and properly enforced — no bypass was observed.

That said, there are a couple of improvement opportunities:
- Keep the validation checklist visible even when other errors occur (e.g., password = username)
- Consider stronger password policies (e.g., special characters, breached password detection)

Real-time feedback is well implemented and improves usability, but consistency in feedback is key to avoid confusion.

### Evidence (Screenshots):

| iOS                                                                                   | Android                                                                                       |
|---------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------|
| <img src="part1/images/ios/password.png" alt="Password validation – iOS" width="200"> | <img src="part1/images/android/password.png" alt="Password validation – Android" width="200"> |


## Alternative Branch 2 – Under 18 Date of Birth (Compliance Critical Path)

**What was tested:** Date of birth validation and legal age enforcement.

### Steps to reproduce
1. Start the registration flow.
2. Enter valid first name and last name.
3. On the Date of Birth screen, input a DOB that makes the user under 18 (e.g. `13/02/2008`).

### Actual behavior
- The date field is highlighted in red.
- A blocking error message is displayed indicating that the user must be 18 to bet.
- An additional compliance warning is shown, mentioning risks of using false or third-party information (account closure, blocked funds).
- The **“Étape suivante”** button remains disabled.

### Expected behavior
- Users under 18 must be strictly blocked from continuing.
- Messaging should be clear, compliant, and unambiguous.
- Blocking behavior should be consistent across devices and environments (including edge cases like time zones).

---

### Boundary Testing

| Test case | Expected | iOS Result | Android Result | Status |
|----------|--------|-----------|---------------|--------|
| Under 18 (e.g. 13/02/2008) | Block | Blocked with error + warning | Same as iOS | ✅ |
| Exactly 18 today | Allow | Allowed | Same as iOS | ✅ |
| 18 minus 1 day | Block | Blocked | Same as iOS | ✅ |
| Senior age (70–120) | Allow | Allowed | Same as iOS | ✅ |
| Invalid format | Block | Prevented via numeric input | Same as iOS | ✅ |
| Valid leap year (29/02) | Allow | Accepted | Same as iOS | ✅ |
| Invalid leap year (29/02) | Block | Blocked | Same as iOS | ✅ |

---

### Observations

- Input is well constrained (numeric keyboard), reducing invalid entries.
- Error messaging is clear and aligned with regulatory expectations.
- No inconsistencies observed between iOS and Android.

---

### QA Perspective

Age validation is a **compliance-critical control** in a regulated gambling environment, and the implementation here is solid.

- Boundary conditions (especially 18 vs 18-1 day) are handled correctly.
- No off-by-one issues were observed.
- Validation appears robust against basic input manipulation.

**Recommendation:**
Ensure backend validation strictly mirrors frontend logic, as this is a high-risk area from a compliance standpoint. Any discrepancy could lead to regulatory exposure.

---

### Evidence (Screenshots):

| iOS                                                                                   | Android                                                                                       |
|---------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------|
| <img src="part1/images/ios/birthday.png" alt="Birthday validation – iOS" width="200"> | <img src="part1/images/android/birthday.png" alt="Birthday validation – Android" width="200"> |



## Alternative Branch 3 – Mandatory Compliance Toggle Not Activated

**What was tested:** Behavior of the final registration step when mandatory consent is not given.

### Steps to reproduce
1. Complete the registration flow up to the final step  
   (“Dernière étape avant de rejoindre la communauté Betclic”).
2. Leave the mandatory consent toggle OFF:
    - “Je certifie avoir plus de 18 ans. J'ai lu et j'accepte les Conditions Générales et la Politique Vie Privée et Cookies.”
3. Tap on **“Rejoindre la communauté”**.

### Actual behavior
- The CTA button remains disabled (faded) when the mandatory toggle is not activated.
- The user cannot submit the form.
- The marketing consent toggle is optional and does not impact the CTA state.
- The referral/promo code field is also optional.

### Expected behavior
- Submission must be blocked until mandatory consent is given.
- Optional consents (e.g. marketing) should not affect progression.
- It should be clearly visible which fields or toggles are required.

---

### Test Results

| Test case | Expected | iOS Result | Android Result | Status |
|----------|--------|-----------|---------------|--------|
| Mandatory toggle OFF | Block | CTA disabled | Same as iOS | ✅ |
| Mandatory ON, marketing OFF | Allow | CTA enabled | Same as iOS | ✅ |
| Mandatory ON, marketing ON | Allow | CTA enabled | Same as iOS | ✅ |
| Mandatory OFF, marketing ON | Block | CTA disabled | Same as iOS | ✅ |
| Tap T&C link | Opens document | Opens in-app webview | Same as iOS | ✅ |
| Tap Privacy link | Opens document | Opens in-app webview | Same as iOS | ✅ |

---

### Observations

- Functional behavior is correct: the user is properly blocked until consent is given.
- Optional elements (marketing, referral code) behave as expected and do not interfere with progression.

---

### UX Considerations

- There is no clear visual distinction between mandatory and optional toggles.
- Both toggles look identical (no label, asterisk, or visual cue).

**Impact:**
Users may not immediately understand why the CTA is disabled, which can create confusion or friction at the final step.

---

### Compliance Consideration

The following are grouped into a single toggle:
- Age confirmation (18+)
- Acceptance of Terms & Conditions
- Acceptance of Privacy & Cookie Policy

From a regulatory perspective, some jurisdictions require these to be:
- Explicit and separate consents
- Independently recorded

Bundling them together could be a potential compliance risk depending on local regulations.

---

### QA Perspective

This is a compliance-critical step, and the blocking logic is correctly implemented.

However:
- UX clarity could be improved to reduce user friction.
- Consent structure may need to be revisited depending on regulatory requirements.

Overall, functionally solid, but with some potential UX and compliance improvements.

---

### Evidence (Screenshots):

| iOS                                                                                   | Android                                                                                                           |
|---------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------|
| <img src="part1/images/ios/compliance_toggles.png" alt="Birthday validation – iOS" width="200"> | <img src="part1/images/android/compliance_toggles.png" alt="Compliance toggles validation – Android" width="200"> |

# 5. Edge Cases Worth Testing

## Edge Case 1 – Duplicate Account Detection (Username / Email / Phone)

**Why it matters:**  
In a regulated gambling environment, preventing duplicate accounts is critical. Multi-accounting can enable bonus abuse, fraud, and bypassing responsible gaming controls (e.g. self-exclusion). Detection should be early, clear, and consistent.

---

### Test Scenarios

| Test case | Expected | iOS Result | Android Result | Status |
|----------|--------|-----------|---------------|--------|
| Username already taken | Block with clear inline error | Blocked at username step with clear message | Same as iOS | ✅ |
| Email already registered | Block early with clear error | ❌ No inline validation — generic error only at final step | ❌ Same as iOS | ⚠️ |
| Phone already registered | Block early with clear error | ❌ No inline validation — generic error at final step | ❌ Same as iOS | ⚠️ |

---

### ⚠️ Issue – Email duplicate detected too late

When using an already registered email:
- The user can complete the entire registration flow
- The error only appears at the final step
- An email is sent suggesting they log in instead

**Impact:**
- Frustrating user experience after completing a long form
- Increased drop-off risk
- Avoidable friction

**Recommendation:**
- Detect duplicates earlier (on field blur or in real time)
- Provide clear, actionable inline feedback

---

### ⚠️ Issue – Phone number conflict creates a blocking scenario

When using an already registered phone number:
- The same generic error appears at submission
- A notification email is sent, but only to the entered email address

**Critical edge case:**
If a user mistakenly enters someone else’s phone number:
- The real phone owner may later be unable to register
- They receive no notification
- There is no clear recovery path

**Impact:**
- Legitimate users may be silently blocked
- No visibility or guidance for affected users
- High risk in a regulated environment

---

### QA Perspective

Duplicate detection exists but is inconsistent:
- Username validation is handled early and clearly
- Email and phone validation happen too late

From a QA and product standpoint:
- Validation should happen as early as possible
- Errors should always be specific and actionable
- Critical identifiers (email, phone) should never fail silently or at the last step

---

## Edge Case 2 – Special Characters in Name Fields

**Why it matters:**  
Names in real-world scenarios (especially in France) often include hyphens, apostrophes, accents, and spaces. The system must support these without errors, especially since users are explicitly asked to match their official ID.

> **Note:** The first name field includes guidance (“Enter your information as shown on your ID”), but the last name field does not — this inconsistency is noted.

---

### Test Scenarios

| Test case | Expected | iOS Result | Android Result | Status |
|----------|--------|-----------|---------------|--------|
| Hyphenated name (`Jean-Pierre`) | Accept | Accepted | Same as iOS | ✅ |
| Hyphens only (`---`) | Block | Blocked | Same as iOS | ✅ |
| Apostrophe (`O'Brien`) | Accept | Accepted | Same as iOS | ✅ |
| Accented characters (`Éloïse`) | Accept | Accepted | Same as iOS | ✅ |
| Spaces (`De La Fontaine`) | Accept | Accepted | Same as iOS | ✅ |
| Only spaces | Block | Blocked | Same as iOS | ✅ |
| Numbers (`John123`) | Block | Blocked | Same as iOS | ✅ |
| Emojis (`John 😀`) | Block | Blocked | Same as iOS | ✅ |

---

### ⚠️ Issue – Misleading error message priority

When entering an invalid character as the first input (e.g. number or emoji):
- The error shown is a **length validation error**
- The character validation error is not displayed immediately

**Impact:**
- Misleading feedback
- Users may try to fix the wrong issue
- Adds unnecessary friction

**Recommendation:**
- Prioritize character validation over length validation
- Always surface the most relevant error first

---

### QA Perspective

Validation is generally well implemented:
- Supports realistic name formats (hyphens, accents, spaces)
- Correctly blocks invalid input (numbers, emojis, empty values)

Main improvement area:
- Error prioritization should be more intuitive and aligned with user intent

---

## Recommended Edge Cases for Further Testing

These scenarios were not covered during this session but are important for deeper validation:

| Edge case | Why it matters |
|----------|--------------|
| Network interruption mid-registration | Ensures user progress is not lost and errors are handled gracefully |
| App backgrounded for long period | Validates session handling and data persistence |
| Copy-paste into fields | Checks if validation can be bypassed |
| Concurrent registrations | Detects race conditions on email/phone uniqueness |
| Timezone edge cases (age check) | Prevents incorrect age validation across regions |
| Autofill behavior | Ensures OS autofill does not bypass validation |
| Accessibility (VoiceOver / TalkBack) | Validates usability for screen reader users |
| Tablet layout | Checks responsiveness on larger screens |
| Dark/light mode switch | Ensures UI consistency across themes |
| VPN / geo-restrictions | Validates compliance with licensing constraints |
| Stress navigation (rapid interactions) | Detects crashes, duplicate submissions, or broken states |

---

# 6. UI/UX Observations

## Issue 1 — Password Persisted After App Kill

**Severity: High**

### Steps to reproduce
1. Start registration and reach the password step
2. Enter a password
3. Force close the app
4. Reopen the app and return to the password step
5. Tap the visibility toggle (eye icon)

### Expected behavior
The password field should be cleared after the app is closed. Sensitive data should not persist across sessions.

### Actual behavior
- The password remains pre-filled after reopening the app
- It can be revealed in clear text using the visibility toggle
- Other form data is also retained

### Impact
**Security risk** — anyone with access to the device can view the password. Even if the account isn’t created yet, this exposes password patterns and increases the risk of compromising other accounts.

**Recommendation:**
- Clear sensitive fields (password) on app termination or session timeout
- Optionally retain non-sensitive fields (name, email) for convenience

### Screenshot

| iOS                                                                          | Android                                                                  |
| ---------------------------------------------------------------------------- |--------------------------------------------------------------------------|
| <video src="images/passwordRemaining.MP4" width="300" controls></video> | <video src="images/passwordRemaining.webm" width="300" controls></video> |

**Impact:** Security — a third party with physical access to the device can view the user's password in clear text, potentially compromising other accounts using similar password patterns. Non-sensitive form fields (name, email) may be retained for convenience, but passwords should always be cleared.

---

## Issue 2 — Duplicate Email/Phone Detected Only at Final Step

**Severity: High**

### Steps to reproduce
1. Start a new registration
2. Enter an already registered email or phone number
3. Complete the full flow
4. Submit at the final step

### Expected behavior
Duplicate data should be detected early (inline or on field blur), with a clear and actionable message (e.g. “Email already in use — log in instead”).

### Actual behavior
- No validation during input
- User completes the entire flow (~15 steps)
- A generic error appears only at final submission
- Email notification is sent, but:
    - Error message is not specific
    - Phone conflict is not clearly explained

### Impact
**UX + Compliance risk**
- High frustration after completing a long flow
- Increased drop-off
- Poor guidance for recovery

**Critical edge case:**
If a user enters someone else’s phone number by mistake:
- The real owner may later be unable to register
- They receive no notification
- No recovery path exists

---

## Issue 3 — No Email Typo Detection / No Verification

**Severity: Medium–High**

### Steps to reproduce
1. Enter an email with a common typo (e.g. `gmil.com`, `hotmal.com`)
2. Continue registration

### Expected behavior
- Detect common domain typos and suggest corrections
- OR enforce email verification during onboarding

### Actual behavior
- No typo detection
- No verification email sent during registration
- Account can be created with an invalid email

### Impact
**UX + Compliance risk**
- User may lose access to password recovery
- May miss important communications (including responsible gaming notifications)

**Recommendation:**
- Add typo detection (low effort, high impact)
- Introduce email verification step

---

## Issue 4 — Empty CTA Button When Navigating Back (iOS)

**Severity: Medium**

### Steps to reproduce
1. Progress through several steps
2. Navigate back to a previous step
3. Observe CTA button

### Expected behavior
CTA should display its label (“Étape suivante”) and remain enabled.

### Actual behavior
- Button is enabled but label is missing
- Appears as a blank clickable button

*(Android: not reproducible — works correctly)*

### Impact
**UX issue (iOS-specific)**
- Breaks user trust
- Creates confusion about the action
- Feels like a visual/UI bug

**Note:** Likely a rendering/state issue when navigating backward.

---

## Issue 6 — Date Input Editing Behavior Inconsistency (iOS vs Android)

**Severity: Medium**

### Steps to reproduce
1. Start the registration flow
2. Navigate to the Date of Birth field (DD/MM/YYYY format)
3. Tap into the field
4. Try to edit a specific part of the date (day, month, or year):
    - On iOS: place cursor and start typing
    - On Android: double tap to select and edit

---

### Expected behavior
- Users should be able to edit a specific segment (DD, MM, YYYY) easily and predictably
- Input behavior should be consistent across platforms
- Editing one part of the date should not unintentionally modify another part

---

### Actual behavior

**iOS:**
- Selection behavior is correct (segments are properly targeted)
- However, when the user starts typing, the input **overwrites the year (YYYY)** regardless of the selected segment
- This creates unexpected behavior and loss of control during editing

**Android:**
- Selection includes separators ("/"), which is not ideal
- However, editing behavior is correct — only the intended part is modified

---

### Impact
**UX consistency + input reliability issue**

- iOS: high confusion due to unexpected value modification (user edits one part, another changes)
- Android: less critical, but selection imprecision adds friction
- Cross-platform inconsistency reduces overall product quality perception

**Why it matters:**
Date of birth is a critical, compliance-related field. Any friction or unexpected behavior increases the risk of incorrect input and user frustration.

---

### QA Perspective

- iOS issue is more critical (unexpected overwrite behavior)
- Android issue is minor (selection UX)
- Input handling logic is inconsistent across platforms → should be standardized

**Recommendation:**
- Ensure segment-based editing logic is consistent across iOS and Android
- Prevent unintended overwriting of other date segments
- Improve selection behavior on Android to exclude separators

### Screenshot

| iOS                                                                          | Android                                                                  |
|------------------------------------------------------------------------------|--------------------------------------------------------------------------|
| <video src="images/dateInputModification.MP4" width="300" controls></video>  | <video src="images/dateInputModification.webm" width="300" controls></video> |

---

## Other Observations (Not Fully Detailed)

- No password confirmation field → risk of typo (Medium)
- Compliance toggle bundles multiple consents → potential regulatory concern (Medium)
- Password checklist disappears when matching username → inconsistent feedback (Low–Medium)
- No visual distinction between required vs optional toggles (Low)
- Name validation error priority is misleading (Low)
- First name has ID guidance, last name does not (Low)
- Progress bar animation differs between iOS and Android (Low)

---

# 7. Overall QA Recommendations

## 1. Explain regulatory requirements upfront

Users are asked to provide sensitive personal data (DOB, place of birth, ID, address) without clear context.

From a user perspective, this can feel intrusive and lead to abandonment.

**Recommendation:**
- Clearly explain *why* this data is required at the start of the flow
- Add a transparent introduction step covering:
    - Age verification (18+)
    - Identity checks (fraud / AML)
    - Address verification

This helps build trust and aligns with expectations in a regulated environment.

---

## 2. Simplify the onboarding flow

The current registration flow is quite long (15+ steps), and not all steps appear strictly necessary from a regulatory or UX perspective.

Some inputs could be grouped to reduce friction:
- First name + last name on one screen
- Country + city of birth on one screen

A shorter flow would:
- Improve completion rate
- Reduce drop-off
- Create a smoother user experience

Steps that are not mandatory for account creation (e.g. ID upload, address verification) are already deferred — this approach could be extended further where possible.

---

## 3. Strengthen authentication and data validation

The current flow lacks basic verification mechanisms:
- No email confirmation
- No SMS verification

This creates several risks:
- Users entering incorrect email (no recovery possible)
- Incorrect phone numbers blocking other users
- Use of fake or disposable credentials

**Recommendation:**
- Add email verification (link or OTP)
- Add SMS verification for phone numbers

This would significantly improve:
- Data integrity
- Account security
- Compliance robustness

---

## 4. Add contextual guidance throughout the flow

Each step should briefly explain the purpose of the requested information.

Examples:
- Date of birth → “Required to verify you are at least 18 years old”
- ID document → “Required for identity verification (regulatory requirement)”
- Address → “Used to confirm your residency”

This pattern is already used in the first name step, but inconsistently applied.

**Recommendation:**
- Standardize helper text across all steps
- Ensure consistency between first name and last name fields

---

## 5. Reassess the gender step

The gender question is currently the first step in the flow, yet it does not appear to impact the user experience or downstream logic.

Observations:
- Only two options are available (Madame / Monsieur)
- No grammatical adaptation is applied later in the flow
- The purpose of collecting this data is unclear

**Recommendations:**
- Clarify the purpose (regulatory, analytics, personalization)
- Move the question later in the flow if not critical
- If used, ensure proper grammatical agreement in French
- Consider adding inclusive options (e.g. “Prefer not to say”)

---

## 6. Introduce alternative registration options

The current flow relies entirely on manual input.

Adding social login options (Apple, Google, Facebook) would:
- Reduce friction
- Speed up onboarding
- Provide pre-validated user data (email, identity signals)

This is standard in modern mobile apps and would likely improve conversion rates.

---

