.PHONY: tree comfile help clean

# -------------------------
# clean project tree view
# -------------------------
tree:
	@tree -I "frames|node_modules|vendor|dist|build|out|target|.next|.nuxt|.cache|.git|coverage|.idea|.vscode"

# -------------------------
# hardcoded markdown combiner (stable version)
# -------------------------
comfile:
	@bash -c '\
		set -e; \
		\
		output="all.txt"; \
		> "$$output"; \
		\
		files=( \
			"./docs/copilot-solar-galaxy.md" \
			"./docs/needs1.md" \
			"./docs/project_2_full_timeline_engine_source.md" \
			"./docs/gemini.md" \
			"./v1/README.md" \
			"./animations/rainbowSorting/llm/1.md" \
			"./gited/solar-galaxy/readme.md" \
			"./gited/solar-galaxy/docs/1prompt.md" \
			"./gited/solar-galaxy/ignore4now/structure.md" \
			"./gited/timeline-engine/docs/needs1.md" \
			"./gited/timeline-engine/docs/needs1TalkWithChatGPT.md" \
			"./gited/timeline-engine/docs/readme.md" \
		); \
		\
		echo "開始合併檔案到 $$output ..."; \
		echo "-----------------------------------"; \
		\
		for f in "$${files[@]}"; do \
			if [ -f "$$f" ]; then \
				echo "已加入: $$f"; \
				echo "$$f" >> "$$output"; \
				echo "<PRE.CF>" >> "$$output"; \
				cat "$$f" >> "$$output"; \
				echo "</PRE.CF>" >> "$$output"; \
				echo "" >> "$$output"; \
				echo "---" >> "$$output"; \
				echo "" >> "$$output"; \
			else \
				echo "⚠️ 找不到檔案: $$f"; \
			fi; \
		done; \
		\
		echo "-----------------------------------"; \
		echo "完成！輸出：$$(realpath $$output)"; \
	'

# -------------------------
# quick cleanup (optional)
# -------------------------
clean:
	@rm -f all.txt

# -------------------------
# help
# -------------------------
help:
	@echo "Available commands:"
	@echo "  make tree     - show clean directory structure"
	@echo "  make comfile  - combine selected markdown files"
	@echo "  make clean    - remove output file"

