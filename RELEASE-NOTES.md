## What’s new in Fieldnote v0.2.1-rc.20

Choose **Continue with study guide** to use Fieldnote without downloading a model. On supported devices, **Download local AI** shows the size before you decide. You can also opt in later from the study guide settings.

A complete saved model starts automatically in cache-only mode. Fieldnote checks the saved files before inference. If storage is missing or incomplete, downloading requires a fresh choice. Opening the page, reconnecting or having previously enabled AI does not authorize a download.

The desktop download is about 987 MB and the phone download about 753 MB, plus setup files. The study guide no longer preloads AI workers or WebAssembly on first visit. If an older installed copy still shows the previous screen, reopen it online after the app updates. Keep site data to preserve the model.

## What’s new in Fieldnote v0.2.1-rc.19

Start with a conversation, ask about course requirements and keep the guide open while changing the theme. Saved academic context stays under your control.

[**Open the live workspace**](https://barros-fieldnote.netlify.app/open.html) · [Desktop capture](https://github.com/Apotheosys1982/barros-fieldnote/blob/v0.2.1-rc.19/docs/surface/desktop.webp) · [Mobile capture](https://github.com/Apotheosys1982/barros-fieldnote/blob/v0.2.1-rc.19/docs/surface/mobile.webp)

### Verification

Local browser layout and deterministic guide checks. Fresh desktop and mobile browser sessions exercised theme keyboard toggle and return, chat privacy response without inference. All 43 published application files matched the staged build.

Public smoke tests used the built-in guide with model acquisition disabled. Live model quality and installed iPhone sessions were outside this release check.

### Production follow-up

The initial static upload omitted the existing catalog function. Publishing from the project with its function restored course lookup. All 43 application files remained byte-identical. Fresh desktop and mobile checks passed. CSE 110 returned 200 and the invalid 000 request returned 400. Deployment `6b304984129eb6d46d05cc2a` supersedes the initial delivery. The tag is unchanged.
