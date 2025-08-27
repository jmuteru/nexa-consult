.PHONY: setup server client test e2e e2e-install

setup:
	# install  server deps and  client deps
	cd server && python -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt
	cd client && pnpm install

server:
	# run fastapi server on :8000
	cd server && . .venv/bin/activate && uvicorn main:app --reload --host 0.0.0.0 --port 8000

client:
	# run react/next.js dev server on :3000
	cd client && pnpm dev

test:
	# run unit tests 
	cd client && pnpm test

e2e-install:
	# install playwright browsers (once)
	cd client && pnpm exec playwright install

e2e:
	# run playwright tests
	cd client && pnpm e2e

