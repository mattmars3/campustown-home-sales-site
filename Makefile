.PHONY: help serve

PORT ?= 8000

help:
	@echo "make serve       Start the local website at http://localhost:$(PORT)"
	@echo "make serve PORT=8080  Use a different port"

serve:
	python3 -m http.server $(PORT)
