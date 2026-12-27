## Restore the consent release

Follow [the bundle instructions](docs/Restore.md) for v0.2.1-rc.20. Run `npm run test:local` then `BARROS_PUBLIC=1 npm run build`. Deploy the matching catalog function and headers alongside dist. Recheck the first visit without any saved preference. Rolling back to rc.19 reintroduces automatic first downloads.

## Verified Netlify deployment

Deploy from the tagged project root using the reviewed build, Netlify configuration and applicable functions. Check launch, behavioral endpoints and headers in addition to the file list. Include netlify/functions and the pinned knowledge catalog. Exercise the UCSD function with valid and invalid queries.

## Recover the Surface edition v0.2.1-rc.19

Check out tag `v0.2.1-rc.19` in a separate clone of [the repository](https://github.com/Apotheosys1982/barros-fieldnote). Compare the tracked file hashes with the release inventory before following the installation guide. The release delta bundle needs public parent `9647939851cfebfcbb6fac9b7ac0165e146857a2`. Verify with `git bundle verify` inside a clone containing the parent. Keep previous releases and personal state separate. Public smoke tests used the built-in guide with model acquisition disabled. Live model quality and installed iPhone sessions were outside this release check.
