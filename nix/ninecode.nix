{
  lib,
  stdenvNoCC,
  stdenv,
  callPackage,
  bun,
  nodejs,
  sysctl,
  makeBinaryWrapper,
  models-dev,
  ripgrep,
  wayland,
  installShellFiles,
  versionCheckHook,
  writableTmpDirAsHomeHook,
  node_modules ? callPackage ./node_modules.nix { },
}:
stdenvNoCC.mkDerivation (finalAttrs: {
  pname = "ninecode";
  inherit (node_modules) version src;
  inherit node_modules;

  nativeBuildInputs = [
    bun
    nodejs # for patchShebangs node_modules
    installShellFiles
    makeBinaryWrapper
    models-dev
    writableTmpDirAsHomeHook
  ];

  postPatch = ''
    # NOTE: Relax Bun version check to be a warning instead of an error
    substituteInPlace packages/script/src/index.ts \
      --replace-fail 'throw new Error(`This script requires bun@''${expectedBunVersionRange}' \
                     'console.warn(`Warning: This script requires bun@''${expectedBunVersionRange}'
  '';

  configurePhase = ''
    runHook preConfigure

    cp -R ${finalAttrs.node_modules}/. .
    patchShebangs node_modules
    patchShebangs packages/*/node_modules

    runHook postConfigure
  '';

  env.MODELS_DEV_API_JSON = "${models-dev}/dist/_api.json";
  env.NINECODE_DISABLE_MODELS_FETCH = true;
  env.NINECODE_VERSION = finalAttrs.version;
  env.NINECODE_CHANNEL = "prod";
  env.NODE_OPTIONS = "--max-old-space-size=4096";

  buildPhase = ''
    runHook preBuild

    cd ./packages/cli
    # Headless CLI build until a dedicated Nix derivation builds packages/desktop/apps/web.
    bun --bun ./script/build.ts --single --skip-install --skip-ripgrep --skip-web-ui

    runHook postBuild
  '';

  installPhase = ''
    runHook preInstall

    install -Dm755 dist/cli-*/bin/ninecode $out/bin/ninecode

    # OpenTUI dlopens Wayland for clipboard images.
    wrapProgram $out/bin/ninecode \
      --prefix PATH : ${
        lib.makeBinPath (
          [
            ripgrep
          ]
          # bun runs sysctl to detect if running on rosetta2
          ++ lib.optional stdenvNoCC.hostPlatform.isDarwin sysctl
        )
      } ${lib.optionalString stdenvNoCC.hostPlatform.isLinux ''
        --prefix LD_LIBRARY_PATH : ${lib.makeLibraryPath [ wayland stdenv.cc.cc ]}
      ''}

    ln -s ninecode $out/bin/ninecode2

    runHook postInstall
  '';

  postInstall = lib.optionalString (stdenvNoCC.buildPlatform.canExecute stdenvNoCC.hostPlatform) ''
    # v2 dropped the `completion` subcommand; --completions is the global flag.
    # --completions also accepts sh, which emits the same script as bash.
    # staged to files, substitute below rejects anything that is not a regular file
    $out/bin/ninecode --completions bash > ninecode.bash
    $out/bin/ninecode --completions zsh > _ninecode
    $out/bin/ninecode --completions fish > ninecode.fish

    installShellCompletion --cmd ninecode \
      --bash ninecode.bash \
      --fish ninecode.fish \
      --zsh _ninecode

    # NINECODE_CLI_NAME is a build-time define, so the ninecode2 copies are
    # renamed rather than regenerated. --replace-fail is a global literal
    # substitution, so any lowercase ninecode that later appears in a
    # description or help text ships as ninecode2 in the ninecode2 copy.
    substitute ninecode.bash ninecode2.bash --replace-fail ninecode ninecode2
    substitute _ninecode _ninecode2 --replace-fail ninecode ninecode2
    substitute ninecode.fish ninecode2.fish --replace-fail ninecode ninecode2

    installShellCompletion --cmd ninecode2 \
      --bash ninecode2.bash \
      --fish ninecode2.fish \
      --zsh _ninecode2
  '';

  nativeInstallCheckInputs = [
    versionCheckHook
    writableTmpDirAsHomeHook
  ];
  doInstallCheck = true;
  versionCheckKeepEnvironment = [ "HOME" "NINECODE_DISABLE_MODELS_FETCH" ];
  versionCheckProgramArg = "--version";

  passthru = {
    env = finalAttrs.env;
  };

  meta = {
    description = "The open source coding agent";
    homepage = "https://ninecode.ai";
    license = lib.licenses.mit;
    mainProgram = "ninecode";
    inherit (node_modules.meta) platforms;
  };
})
