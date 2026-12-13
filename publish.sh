#!/usr/bin/env bash
# 喵站 · 一键同步发布：源仓库 + 网站托管 + 线上核对
#   用法：bash publish.sh            默认流程（先看《发布同步指南.md》）
#         bash publish.sh --help     选项说明
#   说明：本机到 github.com 的 git https 会 TLS 断连，脚本走 GitHub Data API 发布。
set -u
cd "$(dirname "$0")"
exec node dev/tools/sync-publish.js "$@"
