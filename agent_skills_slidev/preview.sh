#!/bin/bash
cd "$(dirname "$0")"
npx vite preview --outDir spa --port 8080
