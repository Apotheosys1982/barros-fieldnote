# Distribution notes

This project grants no general distribution license for BARROS code or artwork. The bundled CognitionForge runtime is separately governed by its [proprietary terms](vendor/CognitionForge-LICENSE.txt). Its inclusion grants no independent right to use the runtime. [Contact John P. Barros III](https://github.com/Apotheosys1982/barros-cognitionforge/issues/new) for permission. Preserve static/Notice.txt, static/Apache-2.0.txt and the font license files copied by build.mjs. ShieldCN sources are listed in docs/badges/sources.txt.

Fieldnote uses [WebLLM](https://github.com/mlc-ai/web-llm) and the [MLC conversion](https://huggingface.co/mlc-ai/Qwen3-1.7B-q4f16_1-MLC) of [Qwen3 1.7B](https://huggingface.co/Qwen/Qwen3-1.7B). The upstream model lists Apache 2.0. No weights are included. Review the exact distribution and conversion before mirroring assets. Supported browsers fetch the assets automatically unless paused. The application exposes cancellation, removal and a separate choice to remember conversations.

The [phone model](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF) comes directly from the Qwen repository. Keep the Apache notice and the license files for llama.cpp, wllama and @noble/hashes in the deployed shell. Do not bundle the GGUF in a source export.
