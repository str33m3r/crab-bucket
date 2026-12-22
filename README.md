# Crab Bucket v0.33.44

The playtest branch stages milestones. Push the reviewed commit to publish-playtest or tag it playtest-v0.33.44 to publish to Cloudflare Pages. Set the repository Actions secret CLOUDFLARE_API_TOKEN with Pages Edit for the hosting account. Never commit credentials.

Run node tools/build.cjs --preview on Windows with Node 24 and PowerShell, then node assemble44.cjs to refresh the account-enabled site in cloud43/pages. The hosted project requires the existing DB binding and GOOGLE_CLIENT_ID. Offline builds support guest play. The deployment workflow tests the packaged account worker before publishing. The field guide and attack bar examples are prebuilt.
