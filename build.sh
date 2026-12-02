#!/bin/sh
# 처음부터 전부 다시 만든다: 이야기 변환 → 게임 조립 → dist/ 에 결과 파일
set -e
cd "$(dirname "$0")/src"
python3 parse_story.py
python3 build_love.py
mkdir -p ../dist
cp game_love.html ../dist/gaia_training_customer01.html
echo "빌드 완료: dist/gaia_training_customer01.html"
