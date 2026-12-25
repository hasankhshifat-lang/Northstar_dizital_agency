# TCP FID Android app

A Trusted Web Activity: opens https://tcp.mysamplewebsites.com full screen with the phone's Chrome. Site changes need no new APK.
Download: https://tcp.mysamplewebsites.com/app.apk (R2 bucket `fid-tracker-media`, `app/tcp-fid-tracker.apk`).

- Build: `ANDROID_HOME=... KEYSTORE=/path/tcp-fid.jks KEYSTORE_PASS=... gradle assembleRelease` (raise `versionCode` first).
- The signing key is not in git. An update must be signed with the same key, or phones must uninstall first. Backup: the same private R2 bucket, `private/android-signing/` (not served by the site).
- `/.well-known/assetlinks.json` (src/index.ts) holds the package name and the key's fingerprint; a new key needs a new fingerprint there.
