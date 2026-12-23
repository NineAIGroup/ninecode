#!/usr/bin/env bash
# render-homebrew.sh <sign-macos dir> <build-archives dir> <tap dir>: writes Formula ninecode-v2.rb with the
# hashes of the signed macOS and the Linux archives.
. "$(dirname "$0")/lib.sh"

macos=$1 archives=$2 tap=$3
sum() { sha256 "$1" | cut -c1-64; }
base="https://ninecode.ai/files/bin/$NINECODE_VERSION"
cat > "$tap/ninecode-v2.rb" <<FORMULA
# typed: false
# frozen_string_literal: true

class NinecodeV2 < Formula
  desc "NineCode V2 - the AI coding agent for the terminal"
  homepage "https://github.com/anomalyco/ninecode"
  version "$NINECODE_VERSION"
  license "MIT"

  depends_on "ripgrep"
  conflicts_with "ninecode", because: "both install an ninecode binary"

  on_macos do
    if Hardware::CPU.arm?
      url "$base/ninecode-darwin-arm64.zip"
      sha256 "$(sum "$macos/ninecode-darwin-arm64.zip")"
    else
      url "$base/ninecode-darwin-x64-baseline.zip"
      sha256 "$(sum "$macos/ninecode-darwin-x64-baseline.zip")"
    end
  end

  on_linux do
    if Hardware::CPU.arm?
      url "$base/ninecode-linux-arm64.tar.gz"
      sha256 "$(sum "$archives/ninecode-linux-arm64.tar.gz")"
    else
      url "$base/ninecode-linux-x64-baseline.tar.gz"
      sha256 "$(sum "$archives/ninecode-linux-x64-baseline.tar.gz")"
    end
  end

  def install
    bin.install "ninecode"
  end
end
FORMULA
cat "$tap/ninecode-v2.rb"
