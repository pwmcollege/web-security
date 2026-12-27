<!DOCTYPE html>
<html lang="en"
      class="scheme-light bg-white font-sans text-ink antialiased selection:bg-ink selection:text-white">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Upload and read site pages." />
        <title><?= e($pageTitle) ?></title>
        <link rel="icon" href="data:," />
        <link rel="stylesheet" href="<?= e($assetBase) ?>fonts/geist.css" />
        <script src="<?= e($assetBase) ?>tailwind/tailwind.min.js"></script>
        <style type="text/tailwindcss"><?php readfile(__DIR__ . '/theme.css'); ?></style>
        <script src="<?= e($assetBase) ?>lucide/lucide.min.js" defer></script>
        <script src="<?= e($assetBase) ?>motion/motion.min.js" defer></script>
        <script src="./static/app.js" type="module"></script>
    </head>
    <?php $isEmpty = !$pages && !$pageNotFound; ?>
    <body class="@container flex min-h-dvh flex-col">
        <a class="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-2 focus:z-20 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-white"
           href="#main">Skip to content</a>

        <header class="mx-auto mt-4 flex min-h-11 w-full <?= $isEmpty ? 'max-w-2xl px-6 @max-md:px-4' : 'max-w-5xl px-8 @max-3xl:max-w-xl @max-3xl:px-3 @max-md:px-2' ?> flex-none items-center justify-between gap-3">
            <a class="wordmark hover:text-ink/75 motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out"
               href="./"><span>Pages<span class="brand-dot ms-0.5 inline-block size-1 rounded-full bg-muted/50"
                                          aria-hidden="true"></span></span></a>

            <?php if (!$isEmpty): ?>
                <button id="upload-trigger"
                        type="button"
                        aria-label="Upload page"
                        class="group/upload inline-flex min-h-11 flex-none items-center justify-center rounded-full text-sm font-medium text-ink @max-md:-me-1 @max-md:size-11 @md:gap-2 @md:border @md:border-transparent @md:bg-field @md:px-4 @md:contrast-more:border-current @md:forced-colors:border @md:hover:bg-edge motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out"
                        aria-haspopup="dialog"
                        aria-controls="upload-dialog">
                    <span class="grid place-items-center @max-md:size-9 @max-md:rounded-full @max-md:bg-field @max-md:forced-colors:border @max-md:group-hover/upload:bg-edge motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out">
                        <i class="icon size-4" data-lucide="upload" aria-hidden="true"></i>
                    </span>
                    <span class="@max-md:sr-only">Upload</span>
                </button>
            <?php endif; ?>
        </header>

        <main id="main"
              class="group/workspace mx-auto flex w-full <?= $isEmpty ? 'max-w-2xl px-6 pb-8 @max-md:px-4' : 'mt-6 mb-10 max-w-5xl px-8 @max-3xl:mt-4 @max-3xl:max-w-xl @max-3xl:px-3 @max-md:px-2' ?> flex-1 flex-col outline-none"
              tabindex="-1"
              <?php if ($isReading): ?>data-reading<?php endif; ?>>
            <?php if ($isEmpty): ?>
                <section class="my-auto w-full py-8" aria-labelledby="upload-title">
                    <form id="upload-form" novalidate>
                        <input id="upload-input"
                               name="file"
                               type="file"
                               accept=".txt,.md,.css,.json,.csv,.png,.jpg,.jpeg,.webp"
                               hidden />

                        <div id="drop-zone"
                             class="rounded-3xl border border-dashed border-muted/75 px-8 py-12 data-dragging:border-solid data-dragging:border-ink data-dragging:bg-field @max-md:px-4 @max-md:py-8 motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out">
                            <div id="drop-empty" class="grid justify-items-center gap-5 text-center">
                                <div class="grid gap-2">
                                    <h1 id="upload-title"
                                        class="text-xl/tight font-semibold tracking-tight text-ink">Drop a page here</h1>
                                    <p id="upload-rules" class="text-sm/normal text-balance text-muted">TXT, MD, CSS, JSON, CSV, PNG, JPG, JPEG, or WEBP, up to 2&nbsp;MB</p>
                                </div>

                                <button id="choose-file"
                                        type="button"
                                        aria-describedby="upload-rules"
                                        class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-transparent bg-ink px-4 py-2 text-sm/normal font-medium text-white contrast-more:border-current forced-colors:border-current hover:bg-ink/85 motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out">
                                    <i class="icon size-4 shrink-0" data-lucide="upload" aria-hidden="true"></i>
                                    <span>Choose file</span>
                                </button>
                            </div>

                            <div id="drop-selected" class="grid gap-8" hidden>
                                <div class="grid min-w-0 gap-1">
                                    <p id="selected-filename"
                                       class="truncate text-xl/tight font-semibold tracking-tight text-ink"
                                       dir="auto"></p>
                                    <p id="selected-filesize" class="text-sm/normal text-muted tabular-nums"></p>
                                </div>

                                <div class="flex flex-wrap items-center gap-2">
                                    <button id="change-file"
                                            type="button"
                                            class="-ms-1.5 min-h-11 rounded-lg px-1.5 py-0.5 text-sm font-medium text-muted hover:text-ink focus-visible:outline-offset-0 motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out">Change file</button>
                                    <button id="clear-file"
                                            type="button"
                                            class="min-h-11 rounded-lg px-1.5 py-0.5 text-sm font-medium text-danger outline-danger hover:text-danger/75 focus-visible:outline-offset-0 motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out">Remove file</button>
                                    <button id="upload-submit"
                                            type="submit"
                                            class="ms-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-transparent bg-ink px-4 py-2 text-sm/normal font-medium text-white contrast-more:border-current forced-colors:border-current hover:bg-ink/85 @max-md:ms-0 @max-md:w-full motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out">
                                        <span id="upload-submit-label">Upload</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <p id="upload-error"
                           role="alert"
                           class="mt-3 rounded-2xl bg-danger-surface px-3.5 py-2.5 text-sm/normal wrap-anywhere text-danger"
                           hidden></p>
                    </form>
                </section>
            <?php else: ?>
                <h1 class="sr-only">Pages</h1>

                <p id="workspace-error"
                   role="alert"
                   class="mb-4 rounded-2xl bg-danger-surface px-3.5 py-2.5 text-sm/normal wrap-anywhere text-danger"
                   hidden></p>

                <div class="grid flex-1 grid-cols-1 @3xl:grid-cols-3">
                    <section class="flex min-w-0 flex-col @3xl:col-span-1 @3xl:pe-6 @max-3xl:group-data-reading/workspace:hidden"
                             aria-label="Pages list">
                        <ul id="page-list"
                            class="-mx-3.5 list-none @max-3xl:-mx-2.5 @max-md:-mx-1.5">
                            <?php foreach ($pages as $item): ?>
                                <li class="border-rule not-last:border-b hover:border-transparent has-[+li:hover]:border-transparent @3xl:has-[>a[aria-current=true]]:border-transparent @3xl:has-[+li>a[aria-current=true]]:border-transparent motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out">
                                    <a href="./?page=<?= rawurlencode($item['name']) ?>"
                                       <?php if ($selectedPage !== null && $item['name'] === $selectedPage['name']): ?>aria-current="true"<?php endif; ?>
                                       class="flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-3 text-start hover:bg-field/55 focus-visible:-outline-offset-2 @3xl:aria-[current=true]:bg-field @max-3xl:px-2.5 @max-md:px-1.5 motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out">
                                        <span class="min-w-0 truncate text-sm/normal font-semibold text-ink"
                                              dir="auto"><?= e($item['name']) ?></span>
                                        <span class="shrink-0 text-xs/normal text-muted tabular-nums"><?= e(formatBytes($item['size'])) ?></span>
                                    </a>
                                </li>
                            <?php endforeach; ?>
                        </ul>
                    </section>

                    <section class="min-w-0 @3xl:col-span-2 @3xl:border-s @3xl:border-rule @3xl:ps-10 @max-3xl:hidden @max-3xl:group-data-reading/workspace:block"
                             aria-label="Page content">
                        <a class="-ms-1.5 mb-3 hidden min-h-11 items-center gap-1 rounded-lg px-1.5 py-0.5 text-sm font-medium text-muted hover:text-ink motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out @max-3xl:inline-flex"
                           href="./">
                            <i class="icon size-4" data-lucide="chevron-left" aria-hidden="true"></i>
                            <span>Pages</span>
                        </a>

                        <?php if ($pageNotFound): ?>
                            <div class="flex max-w-prose items-start gap-3">
                                <i class="icon mt-0.5 size-5 text-danger" data-lucide="circle-alert" aria-hidden="true"></i>
                                <div>
                                    <h2 class="text-base/5 font-semibold text-ink" tabindex="-1">Page not found</h2>
                                    <p class="mt-1.5 text-sm/normal text-muted">Choose a page from the list or upload a new one.</p>
                                </div>
                            </div>
                        <?php elseif ($selectedPage !== null): ?>
                            <div class="mb-5 flex flex-wrap items-start justify-between gap-3">
                                <div class="min-w-0 flex-1">
                                    <h2 class="truncate text-2xl leading-tight font-bold tracking-tight text-ink"
                                        dir="auto"
                                        tabindex="-1"><?= e($selectedPage['name']) ?></h2>
                                    <p class="mt-1 text-sm/normal text-muted tabular-nums"><?= e(formatBytes($selectedPage['size'])) ?></p>
                                </div>

                                <div class="flex shrink-0 items-center gap-4">
                                    <a href="./api/pages/<?= e(rawurlencode($selectedPage['name'])) ?>/download"
                                       download="<?= e($selectedPage['name']) ?>"
                                       class="-mx-1.5 inline-flex min-h-7 items-center rounded-lg px-1.5 py-0.5 text-sm font-medium text-muted hover:text-ink focus-visible:outline-offset-0 motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out">Download</a>
                                    <button type="button"
                                            data-delete-page="<?= e($selectedPage['name']) ?>"
                                            class="-mx-1.5 inline-flex min-h-7 items-center rounded-lg px-1.5 py-0.5 text-sm font-medium text-danger outline-danger hover:text-danger/75 disabled:hover:text-danger motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out">Delete</button>
                                </div>
                            </div>

                            <?php if ($selectedPage['isImage']): ?>
                                <div class="rounded-2xl border border-edge p-1.5">
                                    <img class="max-h-96 w-auto rounded-xl"
                                         src="./api/pages/<?= e(rawurlencode($selectedPage['name'])) ?>/raw"
                                         alt="<?= e($selectedPage['name']) ?>" />
                                </div>
                            <?php else: ?>
                                <pre class="max-w-full overflow-x-auto rounded-2xl border border-edge p-4 text-sm/6 wrap-anywhere whitespace-pre-wrap text-ink/85"
                                     tabindex="0"
                                     aria-label="Content of <?= e($selectedPage['name']) ?>"><?= e($selectedContent) ?></pre>
                            <?php endif; ?>
                        <?php endif; ?>
                    </section>
                </div>
            <?php endif; ?>
        </main>

        <?php if (!$isEmpty): ?>
            <dialog id="upload-dialog"
                    aria-labelledby="upload-dialog-title"
                    class="fixed inset-0 m-auto max-w-md overflow-y-auto rounded-3xl border border-edge bg-white p-2 text-ink shadow-floating backdrop:bg-ink/30">
                <form id="upload-form" class="p-4 @max-3xs:p-2" novalidate>
                    <div class="mb-4 flex items-center justify-between gap-2">
                        <h2 id="upload-dialog-title"
                            class="text-lg/tight font-bold tracking-tight text-ink">Upload page</h2>
                        <button id="upload-close"
                                type="button"
                                aria-label="Close"
                                class="group/close -me-2 grid size-11 flex-none place-items-center rounded-full text-muted hover:text-ink outline-ink motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out">
                            <span class="grid size-9 place-items-center rounded-full forced-colors:border group-hover/close:bg-field motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out">
                                <i class="icon size-5" data-lucide="x" aria-hidden="true"></i>
                            </span>
                        </button>
                    </div>

                    <input id="upload-input"
                           name="file"
                           type="file"
                           accept=".txt,.md,.css,.json,.csv,.png,.jpg,.jpeg,.webp"
                           hidden />

                    <div id="drop-zone"
                         class="rounded-3xl border border-dashed border-muted/75 px-6 py-8 text-center data-dragging:border-solid data-dragging:border-ink data-dragging:bg-field/55 @max-3xs:px-3 @max-3xs:py-6 motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out">
                        <div id="drop-empty" class="grid justify-items-center gap-3">
                            <i class="icon size-7 text-muted" data-lucide="upload" aria-hidden="true"></i>
                            <div class="space-y-1">
                                <p class="text-sm/normal font-medium text-ink">Drop a file here or choose from your device</p>
                                <p id="upload-rules" class="text-xs/normal text-balance text-muted">TXT, MD, CSS, JSON, CSV, PNG, JPG, JPEG, or WEBP, up to 2&nbsp;MB</p>
                            </div>
                            <button id="choose-file"
                                    type="button"
                                    aria-describedby="upload-rules"
                                    class="mt-1 inline-flex min-h-11 items-center justify-center rounded-full border border-transparent bg-field px-4 text-sm font-medium text-ink contrast-more:border-current forced-colors:border hover:bg-edge motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out">Choose file</button>
                        </div>

                        <div id="drop-selected" class="grid justify-items-center gap-2" hidden>
                            <i class="icon size-6 text-muted" data-lucide="file" aria-hidden="true"></i>
                            <p id="selected-filename"
                               class="max-w-full truncate text-sm/normal font-medium text-ink"
                               dir="auto"></p>
                            <p id="selected-filesize" class="text-xs/normal text-muted tabular-nums"></p>
                            <div class="mt-1 flex flex-wrap items-center justify-center gap-4">
                                <button id="change-file"
                                        type="button"
                                        class="-mx-1.5 min-h-7 rounded-lg px-1.5 py-0.5 text-sm font-medium text-muted hover:text-ink motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out">Change file</button>
                                <button id="clear-file"
                                        type="button"
                                        class="-mx-1.5 min-h-7 rounded-lg px-1.5 py-0.5 text-sm font-medium text-danger outline-danger hover:text-danger/75 motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out">Remove</button>
                            </div>
                        </div>
                    </div>

                    <p id="upload-error"
                       role="alert"
                       class="mt-3 rounded-2xl bg-danger-surface px-3.5 py-2.5 text-sm/normal wrap-anywhere text-danger"
                       hidden></p>

                    <div class="mt-5 flex flex-wrap items-center justify-end gap-2">
                        <button id="upload-cancel"
                                type="button"
                                class="inline-flex min-h-11 items-center justify-center rounded-full border border-transparent bg-field px-4 text-sm font-medium text-ink contrast-more:border-current forced-colors:border hover:bg-edge motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out">Cancel</button>
                        <button id="upload-submit"
                                type="submit"
                                class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-transparent bg-ink px-4 text-sm font-medium text-white contrast-more:border-current forced-colors:border hover:bg-ink/85 motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out">
                            <span id="upload-submit-label">Upload</span>
                        </button>
                    </div>
                </form>
            </dialog>
        <?php endif; ?>
    </body>
</html>
