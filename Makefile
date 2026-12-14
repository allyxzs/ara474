# Makefile do ARA 474 Conversor Universal — TypeScript no Node 22+,
# type stripping nativo: sem build, sem dependências.

.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara474 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara474 demo

grafico:
	./bin/ara474 grafico > assets/grafico.svg

serve:
	./bin/ara474 serve

assets:
	python3 tools/gerar_assets.py

check: test
	./bin/ara474 grafico > /tmp/ara474-grafico-check.svg
	diff assets/grafico.svg /tmp/ara474-grafico-check.svg
	./bin/ara474 demo > /dev/null

clean:
	rm -rf node_modules dist
