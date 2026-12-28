# Yashwanth Thota · Portfolio

V20 source project with Vite, HTML section templates, CSS and vanilla JavaScript. Use Node.js 22.12+ (tested on Node 24) and npm.

## Start on Windows

Extract the ZIP. Open the folder containing package.json in VS Code. Open a terminal there and run

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the Local URL printed by Vite. Keep that terminal running. Use Ctrl+C to stop it. You only need to reinstall after changing the dependencies or moving to a fresh machine.

## First edit

Open src/sections/hero.html. Change the heading inside the h1, save and check the browser. Undo and save to restore the original copy.

- index.html controls page order, metadata and the footer. Vite replaces the section comments with markup through vite.config.js. Opening the template directly skips that step.
- src/sections contains the visible content. Each of the three projects has its own template.
- src/styles/base.css contains colors, fonts and shared rules. Look in responsive.css for layout overrides. Styles import in the order listed in src/main.js.
- src/scripts contains the demos and animations. For example, tracker.js contains the dashboard sample data and role changes. hello.js draws the closing animation.
- public contains the résumé and portrait. Keep filenames unchanged when replacing them or update the corresponding links.
- src/sections/contact.html sets the visible email, mailto link and FormSubmit action. Keep the addresses consistent.

## Check and build

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

The test builds and checks key sections, links and assets. Preview serves dist locally. Only upload the contents of dist to a static host at the domain root. Never edit generated files in dist. Commit the source and package-lock.json to version control. The résumé and email will be public if deployed.

The contact form sends real submissions on localhost and the hosted site. To use Web3Forms, set `VITE_WEB3FORMS_ACCESS_KEY` to the verified form’s public access key in `.env.local` and the hosting build environment. Restart Vite or rebuild after changing it. Without the key, the form uses FormSubmit, which requires email activation. The fonts use Google Fonts with local fallbacks.
