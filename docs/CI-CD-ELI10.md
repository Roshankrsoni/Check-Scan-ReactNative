# CI/CD with GitHub Actions — ELI10

**ELI10 = Explain Like I'm 10.**
Simple words. Small steps. Real examples from your own app, **Check-Scan-ReactNative**.

> This is not theory only.
> This is the exact pipeline we built for your app on 11 Dec 2026.
> It already ran. It already failed two times. We fixed it. Then it went green.

---

## 1. The one big idea

Imagine you have a robot helper.

Every time you push code to GitHub, the robot wakes up and says:

> "Let me check your work. Let me build your app. If something is broken, I will tell you fast."

That robot is **GitHub Actions**.

**CI/CD** is the robot's job plan:

| Short name | Full name | Simple meaning |
|---|---|---|
| **CI** | Continuous Integration | "Check the code every time it changes." |
| **CD** | Continuous Delivery | "Make a ready-to-use build when we say so." |
| **CD** (other meaning) | Continuous Deployment | "Send the build to users automatically." |

In your project:

- **CI** checks your code. It does **not** make an APK.
- **CD** makes your Android **APK**.
- You do **not** have automatic deployment to Play Store or App Store yet. That is a later step.

### The school example

Think of school homework:

- You write homework = you write code.
- You submit it = you push to GitHub.
- The teacher checks it = **CI**.
- The teacher prints a clean final copy = **CD makes the APK**.
- The school gives the copy to everyone = **deployment** to Play Store.

CI is the teacher checking.
CD is the printer making the final copy.

---

## 2. Why do we need this robot?

Without CI/CD, you must remember to do everything yourself:

- Did I run TypeScript check?
- Does the app still bundle?
- Can Android still build?
- Did I use the same package versions as last time?

Humans forget. Humans get tired. Humans say, "It works on my laptop."

The robot does not forget.
The robot starts from a **clean, empty computer** every time.

That is the superpower:

> If it works on the robot's clean computer, it is not just "working on my laptop."

Your first CI run proved this. It found a real problem your laptop did not show. We will come to that story later.

---

## 3. The 7 magic words

Learn these 7 words. Then GitHub Actions becomes easy.

### 3.1 Workflow

A **workflow** is one full plan for the robot.

It is a file inside your repo:

```text
.github/workflows/ci.yml
.github/workflows/cd-android.yml
```

You have two workflows:

1. `ci.yml` — the checker
2. `cd-android.yml` — the APK maker

### 3.2 Trigger

A **trigger** is the doorbell. It tells the robot when to wake up.

Examples:

- "Wake up when code is pushed to `main`."
- "Wake up when a pull request opens."
- "Wake up when I press the Run button."
- "Wake up when I push a version tag like `v1.0.0`."

In YAML, triggers live under the word `on:`.

### 3.3 Runner

A **runner** is the borrowed computer.

GitHub gives you a fresh computer, the robot works on it, and then GitHub deletes it.

Examples:

- `ubuntu-latest` — a Linux computer. Good for Android builds.
- `macos-latest` — a Mac computer. Needed for iOS builds.
- `windows-latest` — a Windows computer.

Your CI and CD both use `ubuntu-latest`.

Important: the runner is **empty** at the start.
No `node_modules`. No old files. No "it worked yesterday" magic.

### 3.4 Job

A **job** is one big task on one runner.

Your CI has one job: **"Typecheck and bundle"**.
Your CD has one job: **"Build Android APK"**.

One workflow can have many jobs.
Jobs can run side by side, like many workers at the same time.

### 3.5 Step

A **step** is one small action inside a job.

Steps run **one by one, in order**.
If step 3 fails, steps 4 and 5 usually do not run.

Example steps:

1. Download the code.
2. Install Node.js.
3. Install packages.
4. Check TypeScript.
5. Bundle the app.

Order matters. This is a big lesson. Remember it.

### 3.6 Action

An **action** is a ready-made Lego block made by someone else.

You do not write everything from zero. You reuse blocks:

- `actions/checkout@v4` — downloads your repo code.
- `actions/setup-node@v4` — installs Node.js.
- `actions/setup-java@v5` — installs Java.
- `actions/upload-artifact@v4` — saves a file from the run.

The `@v4` part is the version of that Lego block.

### 3.7 Artifact

An **artifact** is a parcel the robot saves for you.

Your CD saves the APK as an artifact named `CheckScan-android-apk`.
You can download it from the Actions run page.
GitHub deletes it after 14 days in your workflow.

Artifact = "robot, please keep this file for me."

---

## 4. Your pipeline map

This is your full system. Keep this picture in your head.

```text
You push code to main
        |
        v
   CI wakes up  (~45 seconds)
   - install packages
   - TypeScript check
   - bundle check
        |
   green? ---- no ----> red X. Fix the code. Push again.
        |
       yes
        |
        v
   Code is healthy


You press "Run workflow" on CD
        |
        v
   CD wakes up  (~9 minutes)
   - install packages
   - generate android/ folder
   - install Java 17
   - Gradle builds APK
   - save APK as artifact
        |
        v
   Test APK ready to download


You push a tag v1.0.0
        |
        v
   CD wakes up
   - same APK build
   - ALSO publish a GitHub Release
   - attach CheckScan-v1.0.0.apk to the release
        |
        v
   Real release ready for people
```

Three doors. Three results:

| What you do | What runs | What you get |
|---|---|---|
| Push or PR to `main` | CI | Green check or red X |
| Press Run on CD | CD | Test APK artifact |
| Push tag `v1.0.0` | CD | APK + GitHub Release |

---

## 5. YAML: the robot's recipe card

Workflows are written in **YAML**.
YAML is just text with spaces. The spaces are important.

Think of it like a recipe card:

```yaml
name: CI

on:
  push:
    branches: [main]

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Typecheck
        run: npx tsc --noEmit
```

Read it like English:

- `name: CI` — "This plan is called CI."
- `on: push` — "Wake up when code is pushed."
- `branches: [main]` — "Only for the `main` branch."
- `jobs: check:` — "There is a job called check."
- `runs-on: ubuntu-latest` — "Use a Linux computer."
- `steps:` — "Do these things one by one."
- `uses:` — "Use this ready-made Lego block."
- `run:` — "Type this command in the terminal."

Two kinds of steps. That is all:

| Word | Meaning |
|---|---|
| `uses:` | Use someone else's ready-made action |
| `run:` | Run my own command |

### YAML rules for beginners

1. Spaces matter. Do not use tabs.
2. A `-` means "one item in a list."
3. Text after `#` is a comment. The robot ignores it. Humans read it.
4. If YAML is wrong, the workflow will not start at all.

That is why your workflow files have many comments.
Future-you can read them and remember why each line exists.

---

## 6. Your CI, step by step

File: `.github/workflows/ci.yml`

### When does it run?

```yaml
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  workflow_dispatch:
```

Simple meaning:

- Push to `main` → run.
- Pull request to `main` → run.
- `workflow_dispatch` → also show a manual **Run workflow** button.

### Safety lines

```yaml
permissions:
  contents: read
```

"This robot can only read my code. It cannot change my repo."
Give the robot only the keys it needs. No extra keys.

```yaml
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true
```

"If I push two times fast, stop the old run. Only check the newest code."
This saves time and minutes.

### The steps

**Step 1: Checkout code**

```yaml
- uses: actions/checkout@v4
```

The borrowed computer is empty.
This step downloads your repo onto it.
No checkout = no code = nothing to check.

**Step 2: Setup Node.js**

```yaml
- uses: actions/setup-node@v4
  with:
    node-version: 22
    cache: npm
```

Install Node 22. Your Expo SDK 54 needs Node 20 or newer.

`cache: npm` means: "Keep downloaded packages in a backpack for next time."
Next run is faster because it does not download everything again.

**Step 3: Install dependencies**

```yaml
- run: npm ci --legacy-peer-deps
```

This installs packages from `package-lock.json`.

Why `npm ci` and not `npm install`?

- `npm install` can change versions. It can update the lock file.
- `npm ci` installs **exactly** what the lock file says. Same every time.

In CI, we want "same every time." So we use `npm ci`.

Why `--legacy-peer-deps`?
That is Story 1 below. Short answer: some Expo packages ask for `react-dom`, your app does not install it, and plain `npm ci` says no. This flag says: "Install what the lock file has. Do not fight about peer packages."

**Step 4: Typecheck**

```yaml
- run: npx tsc --noEmit
```

TypeScript reads all your code and looks for type mistakes.

Example mistake it catches:

```ts
const age: number = "hello"; // wrong type
```

`--noEmit` means: "Only check. Do not create JS files."

**Step 5: Bundle check**

```yaml
- run: npx expo export --platform android --output-dir dist-ci
```

Metro packs your JavaScript into one bundle, like packing a suitcase.

If an import path is wrong, packing fails here.
If a file is missing, packing fails here.

This is not a full APK build. It is a fast "can this app pack?" test.

### What CI does not do yet

Your repo has no tests and no lint setup yet.
So CI cannot run tests or lint. We did not add fake steps.

Later, when you add Jest and ESLint, CI gets two more steps:

```yaml
- run: npm test
- run: npm run lint
```

Good CI grows with the project.

### Your real CI result

- Run: https://github.com/Roshankrsoni/Check-Scan-ReactNative/actions/runs/48842442514
- Result: **green**
- Time: about **42 seconds**

---

## 7. Your CD, step by step

File: `.github/workflows/cd-android.yml`

### When does it run?

```yaml
on:
  push:
    tags:
      - "v*"
  workflow_dispatch:
```

Simple meaning:

- Push a tag like `v1.0.0` → build and publish a release.
- Press Run manually → build a test APK only.
- Normal code push → CD does **not** run.

Why? Building an APK takes about 9 minutes.
We do not want that on every small push.
Releases are special. They should be a decision, not an accident.

### The steps

**Step 1 and 2: Checkout + Node**

Same as CI. Download code. Install Node 22.

**Step 3: Install dependencies**

Same command: `npm ci --legacy-peer-deps`.

**Step 4: Generate the Android project**

```yaml
- run: npx expo prebuild --platform android --clean
```

Your repo has no `android/` folder. This is normal for Expo.
Expo keeps the native folder hidden and generates it when needed.

`prebuild` reads `app.json` and creates the full `android/` project.
This is where your package name is used: `com.roshankrsoni.checkscan`.

Think of it like this:

- `app.json` = the house plan.
- `prebuild` = workers build the house frame from the plan.

**Step 5: Setup Java 17**

```yaml
- uses: actions/setup-java@v5
  with:
    distribution: temurin
    java-version: 17
    cache: gradle
```

Android builds are Java/Kotlin builds. React Native 0.81 needs Java 17.

`cache: gradle` = keep Gradle downloads in the backpack for next time.

**Order matters here.** This step must come **after** prebuild.
That is Story 2 below.

**Step 6: Build the APK**

```yaml
- run: ./gradlew assembleRelease --no-daemon
  working-directory: android
```

Gradle is the Android builder. It compiles everything into an APK.

- `assembleRelease` = make a release APK.
- `assembleDebug` would make a debug APK.
- `bundleRelease` would make an `.aab` file for Play Store.

This is the slow step. In your test run it took **8 minutes 34 seconds**.
Slow here is normal. It does not mean "stuck."

**Step 7: Rename the APK**

The robot renames `app-release.apk` to a clear name:

- Tag run → `CheckScan-v1.0.0.apk`
- Manual run → `CheckScan-<commit>.apk`

Clear names help humans. Robots do not care. Humans do.

**Step 8: Upload artifact**

```yaml
- uses: actions/upload-artifact@v4
  with:
    name: CheckScan-android-apk
    path: release/*.apk
    retention-days: 14
```

"Robot, save this APK parcel for me for 14 days."

**Step 9: Publish GitHub Release (tag only)**

```yaml
- if: startsWith(github.ref, 'refs/tags/v')
  run: gh release create ...
```

This step has an `if`. It only runs for version tags.
Manual run? This step is skipped. That is by design.

- Artifact = for testing. It expires.
- Release = for people. It stays.

### Your real CD result

- Run: https://github.com/Roshankrsoni/Check-Scan-ReactNative/actions/runs/48843070858
- Result: **green**
- Time: **9 minutes 17 seconds**
- APK size: about **38.2 MB**

### Two honest warnings about this APK

1. It is signed with a **debug key**. It installs on your phone for testing. Play Store will reject it.
2. It has **no Gemini key inside** yet, because the secret is not added. Scanning will not work in that test build.

Both are fine for learning. Both must be fixed before a real public release.

---

## 8. The two failure stories (best lessons)

Failures teach faster than success.
You got two real failures on day one. Both are common. Both are now fixed.

### Story 1: "Missing: react-dom from lock file"

**What happened:**
First CI run went red at **Install dependencies**.
Typecheck and bundle never ran.

The log said:

```text
npm error Missing: react-dom@19.3.1 from lock file
```

**Simple meaning:**
Some Expo packages say: "I can work with `react-dom` if you install it."
This is called a **peer dependency**. It is like saying:

> "I need a friend package next to me."

Your app does not install `react-dom`, because your app is for mobile, not web.
Your lock file was made while ignoring peer packages.
On your laptop, `node_modules` already existed, so you never saw the problem.
On the robot's clean computer, plain `npm ci` checked strictly and said no.

**The fix:**

```yaml
run: npm ci --legacy-peer-deps
```

"Install exactly what the lock file has. Do not auto-fix peer packages."

**The lesson:**

> CI starts from zero. Zero finds problems your laptop hides.
> That is not CI being difficult. That is CI doing its job.

### Story 2: Java setup before Gradle files existed

**What happened:**
First CD test run went red in 13 seconds at **Setup Java 17**.
The log said, in simple words:

> "I looked for Gradle files in this repo. I found none."

**Simple meaning:**
We asked for `cache: gradle`.
To make the cache key, the action first searches the repo for Gradle files.
But your repo has no `android/` folder at the start.
Gradle files only appear **after** `expo prebuild` runs.
Java setup was placed **before** prebuild. Too early.

**The fix:**
Move Setup Java to **after** prebuild.

```text
install packages
      |
      v
expo prebuild      <- android/ folder is born here
      |
      v
setup Java 17      <- now Gradle files exist
      |
      v
gradle build APK
```

**The lesson:**

> Steps are a chain. Each step can only use what earlier steps made.
> Order is not decoration. Order is logic.

### Interview-ready line

If an interviewer asks about CI/CD problems you solved, say:

> "Our first CI run failed because the lock file was generated ignoring peer dependencies, so `npm ci` refused on a clean runner. We fixed it with `--legacy-peer-deps` and documented why. Our first CD run failed because the Gradle cache lookup ran before Expo prebuild generated the native project, so we reordered the steps. Both taught me that CI starts from zero and step order is a dependency chain."

That is a real answer. It shows real work.

---

## 9. Secrets: the locked box

Some values must never live in code:

- API keys
- Passwords
- Signing certificates

GitHub gives you a locked box called **Secrets**.

Path: **Repo → Settings → Secrets and variables → Actions → New repository secret**

Your workflow reads a secret like this:

```yaml
env:
  EXPO_PUBLIC_GEMINI_API_KEY: ${{ secrets.EXPO_PUBLIC_GEMINI_API_KEY }}
```

Rules of the locked box:

1. You can add a secret. You can replace it. You can never see it again.
2. GitHub hides secret values in logs.
3. Never paste a secret in chat, code, or a `.env` file you commit.

### Secret vs Variable (easy mix-up)

That settings page has two tabs. They look the same. They are not.

| | Secret | Variable |
|---|---|---|
| For | Keys and passwords | Normal config, like app name |
| Hidden in logs? | Yes | No |
| Read in YAML as | `secrets.NAME` | `vars.NAME` |

Your Gemini key must be a **Secret**, because the workflow reads `secrets.EXPO_PUBLIC_GEMINI_API_KEY`.
A Variable with the same name will not work.

### Your pending secret

Your repo had a committed `.env` file.
So the old Gemini key must be treated as public.
The safe path is:

1. Delete the old key in Google AI Studio.
2. Create a new key.
3. Add the new key as the `EXPO_PUBLIC_GEMINI_API_KEY` secret.
4. Only then tag `v1.0.0` for a real release.

One more warning: names starting with `EXPO_PUBLIC_` are copied **inside** the app bundle.
Anyone with the APK can read that key.
So also restrict the key in Google Cloud to only the Gemini API.

---

## 10. Tags and releases

A **tag** is a sticker on one commit. It says: "This exact code is version 1.0.0."

```bash
git tag v1.0.0
git push origin v1.0.0
```

That push wakes up CD.
CD builds the APK and publishes a **GitHub Release** with the APK attached.

Rules to remember:

- A manual test run can be repeated freely. Nothing permanent happens.
- A tag is a public promise. Do not reuse `v1.0.0` for different code.
- If a release is broken, fix forward: `v1.0.1`. Do not move the old sticker.

Version numbers, simply:

- `v1.0.0` → first release
- `v1.0.1` → small bug fix
- `v1.1.0` → new feature, still compatible
- `v2.0.0` → big change

---

## 11. Android APK vs iOS IPA

| | Android | iOS |
|---|---|---|
| File | `.apk` (or `.aab` for Play Store) | `.ipa` |
| Runner | Ubuntu (Linux) | macOS only |
| Builder | Gradle | Xcode (`xcodebuild`) |
| Native deps tool | Gradle | CocoaPods (`pod install`) |
| Test build without account? | Yes, debug signing works | Simulator only, unsigned |
| Real device build needs | Your own keystore for Play Store | Paid Apple Developer account ($99/year) |

Yes, GitHub Actions can build iOS too.
But an installable IPA needs Apple signing: a distribution certificate and a provisioning profile, both stored as secrets.

Free first step for iOS: an **unsigned simulator build** in CI.
It proves iOS code compiles. It does not give an installable IPA.

Later options for real IPA:

1. **GitHub Actions + your certificates** — full control, more setup.
2. **EAS Build** (Expo cloud) — Expo manages certificates for you. GitHub Actions just triggers it. Less pain.

---

## 12. How to read a red run

When a run fails, do not panic. Read it like a story.

1. Open the **Actions** tab.
2. Click the red run.
3. Find the **first red step**. Later steps are often just "skipped."
4. Open that step's log.
5. Read the **last error lines**. The real reason is usually near the end.
6. Ask: "What did this step need? Did an earlier step make it?"

Common red reasons:

| Log says | Simple meaning | Usual fix |
|---|---|---|
| `Missing: X from lock file` | Lock file and `package.json` disagree | Run `npm install` locally and commit the lock file, or use `--legacy-peer-deps` if peers are the issue |
| `No file matched to [**/*.gradle*]` | Gradle cache ran before native project existed | Move Java setup after prebuild |
| `tsc` error with file and line | TypeScript found a type mistake | Fix the code at that file and line |
| `Unable to resolve module` | Import path is wrong or package missing | Fix the import or install the package |
| `Process completed with exit code 1` | "Something failed." Not the reason itself | Read the lines above it |

**Warning vs error:**

- **Warning** (yellow) = information. The run can still pass. Example: "Node 20 is deprecated" for an action's own runtime.
- **Error** (red) = blocker. The step failed. The job stops.

Learn to tell them apart. It saves a lot of fear.

---

## 13. Glossary in simple words

| Word | Simple meaning |
|---|---|
| **Repo** | Your project folder on GitHub |
| **Commit** | One saved change, with a message |
| **Push** | Send your commits to GitHub |
| **Branch** | A line of work. `main` is the main line |
| **Pull Request (PR)** | "Please merge my branch into `main`" |
| **Workflow** | The robot's full plan (one YAML file) |
| **Trigger** | The doorbell that wakes the robot |
| **Runner** | The borrowed clean computer |
| **Job** | One big task on one runner |
| **Step** | One small action inside a job |
| **Action** | A ready-made Lego block step |
| **Cache** | A backpack of downloads kept for next time |
| **Artifact** | A saved parcel from the run, like your APK |
| **Secret** | A locked-box value, like an API key |
| **Variable** | Normal config value, not hidden |
| **Tag** | A version sticker, like `v1.0.0` |
| **Release** | A public download page for a version |
| **Lock file** | The exact package version list (`package-lock.json`) |
| **Peer dependency** | "I need a friend package next to me" |
| **Prebuild** | Expo generates `android/` or `ios/` from `app.json` |
| **Gradle** | The Android builder |
| **CocoaPods** | The iOS native dependency tool |
| **Bundle** | All your JS packed into one file by Metro |
| **Green / Red** | Passed / failed |
| **Log** | The robot's diary of what it did |

---

## 14. Practice exercises

Do these one by one. Small steps. Real learning.

### Exercise 1: Break CI on purpose

1. Make a branch.
2. Add a TypeScript mistake, like `const x: number = "hi";`
3. Push and open a PR.
4. Watch CI go red at **Typecheck**.
5. Fix it. Watch CI go green.

Lesson: red is not shame. Red is information before merge.

### Exercise 2: Run CD manually

1. Go to **Actions → CD - Android APK → Run workflow**.
2. Watch each step light up.
3. Download the artifact when it finishes.

Lesson: manual runs are safe practice. No tag, no release.

### Exercise 3: Read a log like a detective

Open your first failed CI run and first failed CD run.
Find the first red step. Find the real error line.
Say the reason in one simple sentence.

Lesson: the last lines of the first red step hold the truth.

### Exercise 4: Add a CI badge

Add this to your README:

```markdown
![CI](https://github.com/Roshankrsoni/Check-Scan-ReactNative/actions/workflows/ci.yml/badge.svg)
```

Now your repo home page shows green or red for everyone.
Lesson: make health visible.

### Exercise 5: Add tests and lint later

When the project is ready:

1. Add ESLint. Add a `lint` script.
2. Add Jest. Add one small test. Add a `test` script.
3. Add both as CI steps.

Lesson: CI is only as strong as the checks you give it.

---

## 15. Release checklist

Before any real `v*` tag:

- [ ] CI is green on `main`.
- [ ] The needed secrets exist in GitHub Secrets.
- [ ] No real keys are committed in code or `.env`.
- [ ] Version in `app.json` matches the tag you will push.
- [ ] You tested the app on a real device.
- [ ] You know this tag will publish a public Release with an APK.

Then:

```bash
git tag v1.0.0
git push origin v1.0.0
```

Watch the CD run. Download the release APK. Install it. Test scanning.

---

## 16. FAQ

**Is GitHub Actions free for me?**
Your repo is public, so standard runners are free, including macOS.
Private repos get limited free minutes, and macOS minutes cost more.

**Does CI change my code?**
No. Your CI only reads code and checks it. `permissions: contents: read` enforces that.

**Why did CI pass but the app still has a bug?**
CI checks what you told it to check: types and bundling.
It cannot catch every logic bug. Tests help. Real device testing helps.

**Why is CD slower than CI?**
CI packs JavaScript only (~45 seconds).
CD compiles the full native Android app with Gradle (~9 minutes).

**Can I run the same checks on my laptop?**
Yes. CI commands are normal commands:

```bash
npm ci --legacy-peer-deps
npx tsc --noEmit
npx expo export --platform android
```

If it passes locally and in CI, you have double confidence.

**What is the difference between artifact and release?**
Artifact is a temporary parcel from a run. It expires.
Release is a permanent public download page tied to a tag.

**Should every push build an APK?**
No. Check fast on every push (CI). Build slow only for tests and releases (CD).

---

## 17. Your story so far

```text
11 Dec 2026
- CI and CD workflows committed to main
- CI run 1: RED   (react-dom peer dependency)
- Fix: npm ci --legacy-peer-deps
- CI run 2: GREEN (42 seconds)
- CD test 1: RED  (Java cache before prebuild)
- Fix: move Java setup after prebuild
- CD test 2: GREEN (9m 17s, 38.2 MB APK artifact)

Pending, when you are ready:
- Rotate Gemini key, add it as a GitHub Secret
- Tag v1.0.0 for the first real release
```

You did not just read about CI/CD.
You built it, broke it, fixed it, and watched it go green.
That is how engineers actually learn it.

---

## 18. One-page revision

```text
CI  = check every change        (fast, every push/PR)
CD  = build ready file          (slow, manual or tag)

Workflow = robot plan (YAML file)
Trigger  = doorbell (on:)
Runner   = borrowed clean computer
Job      = big task
Step     = small action, in order
Action   = ready-made Lego block (uses:)
Command  = my own terminal line (run:)
Cache    = backpack for next run
Artifact = saved parcel (APK)
Secret   = locked box (API keys)
Tag      = version sticker (v1.0.0)

Golden rules:
1. CI starts from zero. Zero finds hidden problems.
2. Step order is a dependency chain.
3. npm ci = exact lock file, same every time.
4. Secrets never live in code.
5. Red is information. Read the first red step.
6. Check fast often. Build slow rarely.
```

Keep this file. Revise from it before interviews.
When you add tests, lint, iOS, or Play Store deployment, add a new section here in the same simple style.
